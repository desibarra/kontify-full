import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

export default function ProtectedRoute({ children, requirePremium = false }) {
  const { user, token, membership, loading } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  // Mostrar carga inicial
  if (loading) {
    return (
      <div style={styles.container}>
        🔄 Cargando acceso...
      </div>
    );
  }

  // Si no hay token o usuario, redirigir al login
  if (!token || !user) {
    navigate('/login', { replace: true, state: { from: location } });
    return null;
  }

  // Si requiere premium y el usuario no lo es, mostrar mensaje
  if (requirePremium && membership !== 'premium') {
    return (
      <div style={styles.container}>
        <h2 style={styles.title}>💎 Acceso Premium Requerido</h2>
        <p style={styles.text}>
          Este contenido está disponible solo para usuarios con membresía premium.
        </p>
        <button
          style={styles.primaryButton}
          onClick={() => navigate('/planes')}
        >
          Actualizar a Premium
        </button>
        <button
          style={styles.logoutButton}
          onClick={() => navigate('/dashboard')}
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  // Permitir acceso
  return children;
}

// === Estilos mejorados ===
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '18px',
    color: '#2c3e50',
    textAlign: 'center',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '10px'
  },
  text: {
    fontSize: '14px',
    color: '#555',
    marginBottom: '20px'
  },
  primaryButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    margin: '10px 0',
    width: '200px'
  },
  logoutButton: {
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontSize: '14px',
    cursor: 'pointer'
  }
};