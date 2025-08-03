// backend/index.js
const express = require("express");
const cors = require("cors");
const config = require("./config");
const errorHandler = require("./middleware/errorHandler");
const app = express();

// Configurar CORS
app.use(
  cors({
    origin: config.FRONTEND_URLS,
    credentials: true,
  }),
);

// Middleware para JSON
app.use(express.json({ limit: "10mb" }));

// ⚠️ Middleware especial para webhooks de Mercado Pago (raw body)
app.use("/api/webhook-mercadopago", express.raw({ type: "application/json" }));

// Rate limiting básico
const requestCounts = new Map();
app.use((req, res, next) => {
  // No aplicar rate limit a webhooks
  if (req.path.startsWith("/api/webhook")) {
    return next();
  }

  const ip = req.ip || req.connection.remoteAddress;
  const count = requestCounts.get(ip) || 0;

  if (count > 100) {
    return res.status(429).json({ error: "Demasiadas solicitudes" });
  }

  requestCounts.set(ip, count + 1);
  setTimeout(() => requestCounts.delete(ip), 60000);
  next();
});

// Importar rutas modulares
const authRoutes = require("./auth");
const mercadopagoRoutes = require("./mercadopago");
const webhookRoutes = require("./webhook"); // Ya tiene sus rutas internas

// Montar rutas bajo /api
app.use("/api/auth", authRoutes);
app.use("/api", authRoutes); // También montar auth routes bajo /api para el endpoint /register
app.use("/api/mercadopago", mercadopagoRoutes);
app.use("/api", webhookRoutes); // ← Aquí está bien: /api/webhook-mercadopago

// Endpoint raíz
app.get("/", (req, res) => {
  res.json({
    message: "API Kontify funcionando 🚀",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Middleware de manejo de errores (al final)
app.use(errorHandler);

// Manejo de rutas no encontradas
app.use("*", (req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Iniciar servidor
const PORT = process.env.PORT || config.PORT;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Backend escuchando en puerto ${PORT}`);
  console.log(`🔗 URL pública: https://kontify-membresias-desibarra.replit.app`);
  console.log(`📦 Entorno: ${process.env.NODE_ENV || "development"}`);
});
