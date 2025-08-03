// backend/middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const config = require("../config");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "../db.json");

// Cache para tokens revocados (en producción usar Redis)
const revokedTokens = new Set();

const readDB = () => {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch (error) {
    console.error("Error leyendo base de datos:", error);
    return { users: [] };
  }
};

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Token no proporcionado" });
    }

    const token = authHeader.split(" ")[1];

    // Verificar si el token está revocado
    if (revokedTokens.has(token)) {
      return res.status(401).json({ error: "Token revocado" });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);

    // Verificar que el usuario aún exista en la base de datos
    const db = readDB();
    const user = db.users.find((u) => u.email === decoded.email);

    if (!user) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    // Verificar la fecha de emisión del token (opcional: invalidar tokens antiguos)
    const tokenAge = Date.now() - decoded.iat * 1000;
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 días

    if (tokenAge > maxAge) {
      return res.status(401).json({ error: "Token demasiado antiguo" });
    }

    req.user = { ...decoded, membership: user.membership };
    req.token = token;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expirado" });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Token inválido" });
    }
    return res.status(401).json({ error: "Error de autenticación" });
  }
};

// Middleware para verificar membresía premium
const requirePremium = (req, res, next) => {
  if (req.user.membership !== "premium") {
    return res.status(403).json({
      error: "Se requiere membresía premium para acceder a este recurso",
    });
  }
  next();
};

// Función para revocar un token
const revokeToken = (token) => {
  revokedTokens.add(token);
  // En producción, guardar en Redis o base de datos
};

// Exportar como objeto (pero usa desestructuración al importar)
module.exports = {
  authMiddleware,
  requirePremium,
  revokeToken,
};
