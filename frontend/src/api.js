// api.js
import { config } from './config.js';

const API_BASE_URL = config.API_URL;

/**
 * Crea un pago en Mercado Pago
 * @param {string} planId - ID del plan (ej: 'premium', 'medium')
 * @param {string} token - JWT del usuario autenticado
 * @returns {Promise<{init_point: string, error?: string}>}
 */
export async function createPayment(planId, token) {
  if (!planId) {
    throw new Error("planId es requerido");
  }

  try {
    const response = await fetch(`${API_BASE_URL}/mercadopago/create-payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ planId })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error ${response.status}`);
    }

    const data = await response.json();
    return data; // Debe devolver { init_point: 'https://...' }

  } catch (error) {
    console.error("Error al crear el pago:", error);
    throw error;
  }
}