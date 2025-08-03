// backend/mercadopago.js
const express = require("express");
const router = express.Router();
const { MercadoPagoConfig, Preference } = require("mercadopago");
const { authMiddleware } = require("./middleware/authMiddleware"); // ✅ desestructurado
const config = require("./config");

// Configurar MercadoPago con la nueva API
const client = new MercadoPagoConfig({
  accessToken: config.MERCADOPAGO_ACCESS_TOKEN,
});

/**
 * Ruta: Crear preferencia de pago
 * Requiere autenticación
 */
router.post("/create-payment", authMiddleware, async (req, res) => {
  try {
    const preference = new Preference(client);

    const body = {
      items: [
        {
          title: "Membresía Pro Kontify",
          unit_price: 100,
          quantity: 1,
          currency_id: "MXN",
        },
      ],
      back_urls: {
        success: `${config.FRONTEND_URLS[0]}/dashboard`,
        failure: `${config.FRONTEND_URLS[0]}/dashboard`,
        pending: `${config.FRONTEND_URLS[0]}/dashboard`,
      },
      auto_return: "approved",
      notification_url: `${req.protocol}://${req.get("host")}/api/webhook-mercadopago`,
      external_reference: req.user.email,
      statement_descriptor: "KONTIFY",
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(
        Date.now() + 24 * 60 * 60 * 1000,
      ).toISOString(), // 24 horas
    };

    const response = await preference.create({ body });

    res.json({
      init_point: response.init_point,
      id: response.id,
    });
  } catch (error) {
    console.error("Error al crear preferencia de pago:", error);
    res.status(500).json({
      error: "Error al crear preferencia de pago",
      details: error.message,
    });
  }
});

module.exports = router;
