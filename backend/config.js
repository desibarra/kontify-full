// backend/config.js
module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET:
    process.env.JWT_SECRET ||
    "tu_jwt_secret_super_seguro_aqui_cambialo_en_produccion",
  MERCADOPAGO_ACCESS_TOKEN:
    process.env.MERCADOPAGO_ACCESS_TOKEN || "TU_ACCESS_TOKEN_AQUI",
  MERCADOPAGO_WEBHOOK_ENDPOINT_SECRET:
    process.env.MERCADOPAGO_WEBHOOK_ENDPOINT_SECRET || "TU_WEBHOOK_SECRET_AQUI",
  FRONTEND_URLS: [
    "https://workspace.desibarra.repl.co",
    "https://kontify-membresias-desibarra.replit.app",
    "https://kontify.mentoresestrategicos.com",
    "http://localhost:5173",
    "http://localhost:3000",
    // Host de preview en Replit si usas *.replit.dev:
    "https://2a35f072-4426-4025-bc10-6d690d3421c0-00-170viwmd29sdv.kirk.replit.dev",
  ],
};
