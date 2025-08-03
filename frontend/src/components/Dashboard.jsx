import React, { useState, useEffect } from "react";
import { useUser } from "../contexts/UserContext";
import { useNavigate } from "react-router-dom";
import { config } from "../config";

export default function Dashboard() {
  const { user, membership, loading, logout } = useUser();
  const [initPoint, setInitPoint] = useState(null);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Verifica que el usuario esté autenticado
  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { replace: true });
    }
  }, [user, loading, navigate]);

  const handleCreatePayment = async () => {
    if (!user) {
      setError("Debes iniciar sesión primero");
      return;
    }

    setLoadingPayment(true);
    setError("");

    try {
      const response = await fetch(`${config.API_URL}/mercadopago/create-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({ planId: "premium" })
      });

      const data = await response.json();

      if (response.ok && data.init_point) {
        setInitPoint(data.init_point);
      } else {
        setError(data.error || "Error al obtener el enlace de pago");
      }
    } catch (err) {
      setError("Error de conexión con el servidor");
      console.error("Error al crear pago:", err);
    } finally {
      setLoadingPayment(false);
    }
  };

  const handleAccessBot = () => {
    if (membership === 'premium') {
      navigate('/bot');
    } else {
      setError('Necesitas una membresía premium para acceder al chatbot');
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>Cargando...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Kontify Dashboard</h1>
        <p>👤 <strong>Email:</strong> {user.email}</p>
        <span
          style={{
            ...styles.badge,
            backgroundColor: membership === "premium" ? "#4CAF50" : "#FF9800",
          }}
        >
          {membership === "premium" ? "Premium Activa" : "Membresía Gratuita"}
        </span>

        {error && <div style={styles.error}>⚠️ {error}</div>}

        {membership === "premium" ? (
          <button onClick={handleAccessBot} style={styles.primary}>
            🤖 Ir al Chatbot
          </button>
        ) : initPoint ? (
          <a
            href={initPoint}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.primary}
          >
            💳 Completar Pago en Mercado Pago
          </a>
        ) : (
          <button
            onClick={handleCreatePayment}
            disabled={loadingPayment}
            style={styles.primary}
          >
            {loadingPayment ? "⏳ Procesando..." : "💰 Obtener Premium"}
          </button>
        )}

        <button onClick={logout} style={styles.logout}>
          🚪 Cerrar sesión
        </button>
      </div>
    </div>
  );
}

// === Estilos completos ===
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: "20px",
  },
  card: {
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "40px",
    width: "100%",
    maxWidth: "500px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  },
  title: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: "20px",
  },
  badge: {
    display: "inline-block",
    padding: "8px 16px",
    borderRadius: "20px",
    color: "white",
    fontWeight: "bold",
    fontSize: "14px",
    margin: "10px 0",
  },
  primary: {
    display: "block",
    width: "100%",
    padding: "14px",
    fontSize: "16px",
    fontWeight: "bold",
    backgroundColor: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    margin: "20px 0 10px 0",
  },
  logout: {
    backgroundColor: "#95a5a6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "14px",
    cursor: "pointer",
    width: "100%",
  },
  error: {
    backgroundColor: "#e74c3c",
    color: "white",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    margin: "10px 0",
  },
};