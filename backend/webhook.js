// backend/webhook.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const config = require("./config");
const router = express.Router();

const DB_PATH = path.join(__dirname, "db.json");

// Leer y guardar DB
function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch (error) {
    console.error("Error leyendo db.json:", error);
    throw new Error("Error interno del servidor");
  }
}

function saveDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error guardando db.json:", error);
    throw new Error("Error interno del servidor");
  }
}

/**
 * Webhook de Mercado Pago
 *
 * Este endpoint maneja:
 * - Handshake (verificación de suscripción)
 * - Eventos de pago (payment)
 */
router.post(
  "/webhook-mercadopago",
  express.raw({ type: "application/json" }), // ← Necesario para recibir el cuerpo sin parsear
  (req, res) => {
    const signature = req.headers["x-signature"];
    const topic = req.headers["x-topic"] || req.query.topic;
    const rawBody = req.body; // Necesario para verificar firma

    // 1. Handshake: Verificación de suscripción
    if (topic === "application_bearer" || req.headers["x-hook-secret"]) {
      const secret = req.headers["x-hook-secret"];
      return res.set("x-hook-secret", secret).status(200).send();
    }

    // 2. Validar que sea un evento de pago
    if (topic !== "payment") {
      console.log(`Evento ignorado: ${topic}`);
      return res.status(200).send("OK");
    }

    // 3. Parsear el cuerpo
    let data;
    try {
      data = JSON.parse(rawBody);
    } catch (err) {
      console.error("Error parsing webhook body:", err);
      return res.status(400).send("Invalid JSON");
    }

    const paymentId = data.data?.id;
    if (!paymentId) {
      console.warn("No se recibió ID de pago");
      return res.status(400).send("Missing payment ID");
    }

    console.log(`Webhook recibido - Payment ID: ${paymentId}, Topic: ${topic}`);

    // 4. (Opcional) Verificar firma del webhook
    // const expectedSignature = crypto
    //   .createHmac("sha256", config.WEBHOOK_SECRET)
    //   .update(rawBody)
    //   .digest("hex");
    //
    // if (signature !== expectedSignature) {
    //   console.warn("Firma inválida");
    //   return res.status(401).send("Invalid signature");
    // }

    // 5. Procesar el pago
    processPayment(paymentId)
      .then(() => {
        res.status(200).send("OK");
      })
      .catch((err) => {
        console.error("Error procesando pago:", err);
        res.status(500).send("Error processing payment");
      });
  },
);

/**
 * Función para procesar el pago (simulada aquí)
 * En producción, deberías hacer GET a /v1/payments/:id
 */
async function processPayment(paymentId) {
  // Simulamos una consulta al API de MP (aquí iría el SDK)
  // Por ahora, simulamos que el pago fue aprobado y traemos el email
  // En producción: const payment = await mercadopago.payment.get(paymentId);

  // Simulación de datos (esto vendría de la API)
  const mockPaymentResponse = {
    id: paymentId,
    status: "approved",
    payer: {
      email: "usuario1@correo.com", // Este debería venir de la API
    },
  };

  const status = mockPaymentResponse.status;
  const email = mockPaymentResponse.payer.email;

  if (!email) {
    console.warn(`Pago ${paymentId}: No se encontró email del pagador`);
    return;
  }

  const db = readDB();
  const user = db.users.find((u) => u.email === email);

  if (!user) {
    console.warn(`Usuario no encontrado: ${email}`);
    return;
  }

  if (status === "approved" && user.membership !== "premium") {
    user.membership = "premium";
    user.premiumSince = new Date().toISOString();
    saveDB(db);
    console.log(`✅ Membresía actualizada a premium para ${email}`);
  } else {
    console.log(`Estado de pago para ${email}: ${status}. No se actualizó.`);
  }
}

module.exports = router;
