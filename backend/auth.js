const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const { authMiddleware, revokeToken } = require("./middleware/authMiddleware");
const config = require("./config");

const DB_PATH = path.join(__dirname, "db.json");

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch (error) {
    console.error("Error leyendo base de datos:", error);
    return { users: [] };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error escribiendo base de datos:", error);
    throw new Error("Error interno del servidor");
  }
}

// Ruta: Registro
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email y contraseña son requeridos" });
    }

    const db = readDB();
    const existingUser = db.users.find((u) => u.email === email);

    if (existingUser) {
      return res.status(400).json({ error: "El usuario ya existe" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = {
      email,
      password: hashedPassword,
      membership: "free",
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDB(db);

    res.status(201).json({ message: "Usuario creado exitosamente" });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Ruta: Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email y contraseña son requeridos" });
    }

    const db = readDB();
    const user = db.users.find((u) => u.email === email);

    if (!user) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { email: user.email, membership: user.membership },
      config.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      token,
      user: {
        email: user.email,
        membership: user.membership || "free",
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Ruta: Logout
router.post("/logout", authMiddleware, (req, res) => {
  try {
    revokeToken(req.token);
    res.json({ message: "Logout exitoso" });
  } catch (error) {
    console.error("Error en logout:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Verificar token
router.get("/verify", authMiddleware, (req, res) => {
  try {
    const db = readDB();
    const user = db.users.find((u) => u.email === req.user.email);

    if (!user) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    res.json({
      user: {
        email: user.email,
        membership: user.membership || "free"
      }
    });
  } catch (error) {
    console.error("Error verificando token:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// Estado de membresía
router.get("/membership-status", authMiddleware, (req, res) => {
  try {
    const db = readDB();
    const user = db.users.find((u) => u.email === req.user.email);

    if (!user) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    res.json({
      membership: user.membership || "free"
    });
  } catch (error) {
    console.error("Error obteniendo estado de membresía:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

module.exports = router;