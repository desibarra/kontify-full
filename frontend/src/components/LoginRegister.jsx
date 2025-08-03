import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function LoginRegister() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useUser();

  // Detectar si es login o registro
  const isLogin = location.pathname === "/login";
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirección después del login
  const from = location.state?.from?.pathname || "/dashboard";

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validación básica
    if (!formData.email || !formData.password) {
      setError("Por favor completa todos los campos");
      setLoading(false);
      return;
    }

    try {
      await login(formData.email, formData.password);
      navigate(from, { replace: true });
    } catch (err) {
      const message = err.response?.data?.message 
        || err.message 
        || "Credenciales inválidas o error de conexión";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#f5f5f5",
      fontFamily: "system-ui, -apple-system, sans-serif",
      padding: "20px"
    },
    card: {
      backgroundColor: "white",
      borderRadius: "16px",
      padding: "40px",
      width: "100%",
      maxWidth: "420px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    },
    title: {
      fontSize: "32px",
      fontWeight: "bold",
      textAlign: "center",
      color: "#2c3e50",
      marginBottom: "8px",
    },
    subtitle: {
      fontSize: "16px",
      textAlign: "center",
      color: "#7f8c8d",
      marginBottom: "32px",
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
    },
    inputGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    label: {
      fontSize: "14px",
      fontWeight: "500",
      color: "#2c3e50",
    },
    input: {
      padding: "12px 16px",
      border: "2px solid #e1e8ed",
      borderRadius: "8px",
      fontSize: "16px",
      outline: "none",
      transition: "border-color 0.3s ease",
    },
    inputFocus: {
      borderColor: "#3498db"
    },
    button: {
      backgroundColor: "#3498db",
      color: "white",
      border: "none",
      borderRadius: "8px",
      padding: "16px",
      fontSize: "16px",
      fontWeight: "bold",
      cursor: "pointer",
      transition: "background-color 0.3s ease",
    },
    buttonDisabled: {
      backgroundColor: "#bdc3c7",
      cursor: "not-allowed"
    },
    switchText: {
      textAlign: "center",
      marginTop: "20px",
      fontSize: "14px",
      color: "#7f8c8d",
    },
    switchLink: {
      color: "#3498db",
      textDecoration: "none",
      fontWeight: "500",
      cursor: "pointer"
    },
    errorMessage: {
      backgroundColor: "#f8d7da",
      color: "#721c24",
      padding: "12px",
      borderRadius: "8px",
      fontSize: "14px",
      marginBottom: "16px",
    },
    infoLink: {
      display: "block",
      textAlign: "center",
      marginTop: "20px",
      fontSize: "14px",
      color: "#3498db",
      textDecoration: "none",
      fontWeight: "500"
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Kontify</h1>
        <p style={styles.subtitle}>
          {isLogin ? "Inicia sesión en tu cuenta" : "Crea tu cuenta nueva"}
        </p>

        {error && <div style={styles.errorMessage}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              style={formData.email ? { ...styles.input, ...styles.inputFocus } : styles.input}
              placeholder="tu@email.com"
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Contraseña</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              style={formData.password ? { ...styles.input, ...styles.inputFocus } : styles.input}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {})
            }}
          >
            {loading
              ? "⏳ Procesando..."
              : isLogin
                ? "Iniciar Sesión"
                : "Crear Cuenta"}
          </button>
        </form>

        <div style={styles.switchText}>
          {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
          <span
            style={styles.switchLink}
            onClick={() => navigate(isLogin ? "/register" : "/login")}
          >
            {isLogin ? "Regístrate" : "Inicia Sesión"}
          </span>
        </div>

        {/* Enlace al chat externo (CORREGIDO: sin espacios) */}
        <a
          href="https://kontify.mentoresestrategicos.com"
          target="_blank"
          rel="noopener noreferrer"
          style={styles.infoLink}
        >
          ¿Eres un experto? Habla con el asistente
        </a>
      </div>
    </div>
  );
}