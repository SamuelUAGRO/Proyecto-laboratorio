// Backend básico con Node.js y Express para registrar usuarios en MySQL
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Configura tu conexión a MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // Cambia si tu usuario es diferente
  password: '16100', // Pon tu contraseña de MySQL
  database: 'laboratorio_quimico'
});

db.connect((err) => {
  if (err) {
    console.error('Error de conexión a MySQL:', err);
    return;
  }
  console.log('Conectado a MySQL');
});

// Endpoint para registrar usuario
app.post('/register', (req, res) => {
  const { fullname, email, role, phone, password, recovery, user } = req.body;
  if (!fullname || !email || !role || !phone || !password || !recovery || !user) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }
  const sql = 'INSERT INTO usuario (nombre, correo, rol, telefono, password, palabra_recuperacion, usuario) VALUES (?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [fullname, email, role, phone, password, recovery, user], (err, result) => {
    if (err) {
      console.error('Error al insertar usuario:', err);
      return res.status(500).json({ error: 'Error al registrar usuario' });
    }
    res.json({ success: true, message: 'Usuario registrado correctamente' });
  });
});

// Endpoint para login
app.post('/login', (req, res) => {
  const { user, password } = req.body;
  if (!user || !password) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }
  const sql = 'SELECT * FROM usuario WHERE usuario = ? AND password = ?';
  db.query(sql, [user, password], (err, results) => {
    if (err) {
      console.error('Error al buscar usuario:', err);
      return res.status(500).json({ error: 'Error en el servidor' });
    }
    if (results.length === 0) {
      return res.json({ success: false, error: 'Usuario o contraseña incorrectos' });
    }
    res.json({ success: true, message: 'Login exitoso', user: results[0] });
  });
});

// Endpoint para recuperar contraseña
app.post('/recover', (req, res) => {
  const { email, recovery } = req.body;
  if (!email || !recovery) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }
  const sql = 'SELECT password FROM usuario WHERE correo = ? AND palabra_recuperacion = ?';
  db.query(sql, [email, recovery], (err, results) => {
    if (err) {
      console.error('Error al buscar usuario:', err);
      return res.status(500).json({ error: 'Error en el servidor' });
    }
    if (results.length === 0) {
      return res.json({ success: false, error: 'Datos incorrectos o usuario no encontrado.' });
    }
    res.json({ success: true, password: results[0].password });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor backend escuchando en http://localhost:${PORT}`);
});
