const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// NUESTRA "BASE DE DATOS" TEMPORAL
let db_usuarios = [];

// Endpoint para ver todos los usuarios (GET)
app.get('/api/usuarios/lista', (req, res) => {
    res.json({
        total: db_usuarios.length,
        usuarios: db_usuarios
    });
});

// Endpoint para crear un usuario (POST)
app.post('/api/usuarios/registro', (req, res) => {
    const { nombre, correo, clave1, clave2 } = req.body;

    // Validaciones
    if (!nombre || !correo || !clave1 || !clave2) {
        return res.status(400).json({ error: "Faltan campos obligatorios." });
    }

    if (clave1 !== clave2) {
        return res.status(400).json({ error: "Las claves no coinciden." });
    }

    // Crear el objeto del nuevo usuario
    const nuevoUsuario = {
        id: db_usuarios.length + 1, // Generamos un ID simple
        nombre,
        correo,
        clave1,
        fecha_registro: new Date()
    };

    // GUARDAR EN LA "BASE DE DATOS"
    db_usuarios.push(nuevoUsuario);

    console.log("Base de datos actualizada:", db_usuarios);

    res.status(201).json({
        mensaje: "Usuario guardado en memoria",
        usuario: nuevoUsuario
    });
});

// Endpoint para eliminar un usuario por ID (DELETE)
app.delete('/api/usuarios/eliminar/:id', (req, res) => {
    const idParaEliminar = parseInt(req.params.id); 

    // Buscamos si el usuario existe
    const usuarioExiste = db_usuarios.some(u => u.id === idParaEliminar);

    if (!usuarioExiste) {
        return res.status(404).json({ error: "Usuario no encontrado." });
    }

    // Filtramos el arreglo para dejar solo a los que NO coincidan con el ID
    db_usuarios = db_usuarios.filter(u => u.id !== idParaEliminar);

    res.json({
        mensaje: `Usuario con ID ${idParaEliminar} eliminado correctamente.`
    });
});

// Endpoint para actualizar un usuario (PUT)
app.put('/api/usuarios/actualiza/:id', (req, res) => {
    const idParaEditar = parseInt(req.params.id);
    const { nombre, correo } = req.body; 

    // Buscamos el índice del usuario en nuestro arreglo
    const indice = db_usuarios.findIndex(u => u.id === idParaEditar);

    if (indice === -1) {
        return res.status(404).json({ error: "Usuario no encontrado." });
    }

    // Actualizamos solo los campos que vengan en la petición
    if (nombre) db_usuarios[indice].nombre = nombre;
    if (correo) db_usuarios[indice].correo = correo;

    console.log(`Usuario ${idParaEditar} actualizado:`, db_usuarios[indice]);

    res.json({
        mensaje: "Usuario actualizado correctamente",
        usuario: db_usuarios[indice]
    });
});

// Endpoint para iniciar sesión (LOGIN)
app.post('/api/login', (req, res) => {
    const { correo, clave } = req.body;

    // Buscamos al usuario por correo
    const usuario = db_usuarios.find(u => u.correo === correo);

    if (!usuario) {
        return res.status(404).json({ error: "El usuario no existe." });
    }

    // Verificamos si la clave es correcta
    if (usuario.clave1 !== clave) {
        return res.status(401).json({ error: "Contraseña incorrecta." });
    }

    res.json({
        mensaje: `¡Bienvenido de nuevo, ${usuario.nombre}!`,
        usuario: { nombre: usuario.nombre, correo: usuario.correo }
    });
});

// === ENCENDIDO DEL SERVIDOR ===
// app.listen SIEMPRE DEBE SER LO ÚLTIMO EN TU ARCHIVO
app.listen(PORT, () => {
    console.log(`🚀 Servidor único activo y escuchando en http://localhost:${PORT}`);
});