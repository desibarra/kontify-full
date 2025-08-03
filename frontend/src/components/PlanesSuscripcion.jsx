import React, { useState, useContext } from 'react';
import { UserContext } from '../contexts/UserContext';
import { config } from '../config';

export default function PlanesSuscripcion() {
  const { token, membership } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Definición clara de planes
  const plans = [
    {
      id: 'estandar',
      name: 'Estándar',
      price: '$49 MXN/mes',
      features: [
        'Acceso al chatbot',
        'Hasta 10 consultas diarias',
        'Respuestas básicas',
        'Soporte por correo'
      ],
      recommended: false
    },
    {
      id: 'medium',
      name: 'Medium',
      price: '$99 MXN/mes',
      features: [
        'Acceso al chatbot',
        'Hasta 25 consultas diarias',
        'Respuestas detalladas',
        'Soporte prioritario',
        'Guías fiscales mensuales'
      ],
      recommended: true
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '$149 MXN/mes',
      features: [
        'Acceso completo al chatbot',
        'Consultas ilimitadas',
        'Respuestas avanzadas con IA',
        'Soporte 24/7',
        'Análisis fiscal personalizado',
        'Descarga de informes'
      ],
      recommended: false
    }
  ];

  const handleSubscription = async (planId) => {
    if (!token) {
      setError('Debes iniciar sesión para suscribirte');
      return;
    }

    if (membership === planId) {
      setError('Ya estás suscrito a este plan');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${config.API_URL}/mercadopago/create-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ planId })
      });

      const data = await response.json();

      if (response.ok && data.init_point) {
        window.open(data.init_point, '_blank');
      } else {
        setError(data.error || 'Error al procesar la suscripción');
      }
    } catch (err) {
      setError('Error de conexión. Intenta nuevamente.');
      console.error('Subscription error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getButtonText = (planId) => {
    if (loading) return '⏳ Procesando...';
    if (membership === planId) return '✅ Plan Actual';
    if (membership && plans.findIndex(p => p.id === membership) > plans.findIndex(p => p.id === planId)) {
      return '🔄 Cambiar Plan';
    }
    return '💳 Suscribirse Ahora';
  };

  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '40px 20px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    },
    header: {
      textAlign: 'center',
      marginBottom: '50px'
    },
    title: {
      fontSize: '42px',
      fontWeight: 'bold',
      color: '#2c3e50',
      marginBottom: '16px'
    },
    subtitle: {
      fontSize: '18px',
      color: '#7f8c8d',
      lineHeight: '1.6',
      maxWidth: '700px',
      margin: '0 auto'
    },
    plansGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      gap: '30px',
      marginBottom: '60px'
    },
    planCard: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '40px 30px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
      border: '2px solid #ecf0f1',
      transition: 'all 0.3s ease',
      position: 'relative',
      textAlign: 'center'
    },
    recommendedCard: {
      borderColor: '#3498db',
      transform: 'scale(1.05)',
      boxShadow: '0 15px 40px rgba(52, 152, 219, 0.2)'
    },
    recommendedBadge: {
      position: 'absolute',
      top: '-12px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: '#3498db',
      color: 'white',
      padding: '8px 24px',
      borderRadius: '20px',
      fontSize: '14px',
      fontWeight: 'bold',
      boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
    },
    planName: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#2c3e50',
      marginBottom: '12px'
    },
    planPrice: {
      fontSize: '36px',
      fontWeight: 'bold',
      color: '#3498db',
      marginBottom: '30px'
    },
    features: {
      listStyle: 'none',
      padding: 0,
      marginBottom: '40px'
    },
    feature: {
      padding: '10px 0',
      fontSize: '16px',
      color: '#2c3e50',
      borderBottom: '1px solid #ecf0f1'
    },
    subscribeButton: {
      width: '100%',
      padding: '16px',
      fontSize: '18px',
      fontWeight: 'bold',
      color: 'white',
      backgroundColor: '#3498db',
      border: 'none',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    currentPlan: {
      backgroundColor: '#27ae60',
      cursor: 'not-allowed'
    },
    errorMessage: {
      backgroundColor: '#e74c3c',
      color: 'white',
      padding: '16px',
      borderRadius: '8px',
      marginBottom: '20px',
      textAlign: 'center'
    },
    info: {
      backgroundColor: '#f8f9fa',
      padding: '30px',
      borderRadius: '12px',
      textAlign: 'center',
      color: '#6c757d',
      maxWidth: '800px',
      margin: '0 auto',
      border: '1px solid #dee2e6'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🚀 Planes de Suscripción</h1>
        <p style={styles.subtitle}>
          Elige el plan ideal para tus necesidades fiscales. Todos incluyen acceso al asistente inteligente Kontify.
        </p>
      </div>

      {error && (
        <div style={styles.errorMessage}>
          ⚠️ {error}
        </div>
      )}

      <div style={styles.plansGrid}>
        {plans.map((plan) => (
          <div 
            key={plan.id} 
            style={{
              ...styles.planCard,
              ...(plan.recommended ? styles.recommendedCard : {})
            }}
          >
            {plan.recommended && (
              <div style={styles.recommendedBadge}>
                ⭐ Más Popular
              </div>
            )}
            
            <h3 style={styles.planName}>{plan.name}</h3>
            <div style={styles.planPrice}>{plan.price}</div>
            
            <ul style={styles.features}>
              {plan.features.map((feature, index) => (
                <li key={index} style={styles.feature}>
                  {feature}
                </li>
              ))}
            </ul>
            
            <button
              onClick={() => handleSubscription(plan.id)}
              disabled={loading || membership === plan.id}
              style={{
                ...styles.subscribeButton,
                ...(membership === plan.id ? styles.currentPlan : {}),
                opacity: loading ? 0.7 : 1
              }}
              onMouseEnter={(e) => {
                if (membership !== plan.id && !loading) {
                  e.target.style.backgroundColor = '#2980b9';
                }
              }}
              onMouseLeave={(e) => {
                if (membership !== plan.id && !loading) {
                  e.target.style.backgroundColor = '#3498db';
                }
              }}
            >
              {getButtonText(plan.id)}
            </button>
          </div>
        ))}
      </div>

      <div style={styles.info}>
        <h3>💡 Información Importante</h3>
        <p>
          • La suscripción se renueva automáticamente cada mes<br/>
          • Puedes cancelar o cambiar de plan en cualquier momento<br/>
          • El acceso se activa inmediatamente tras el pago<br/>
          • Soporte 24/7 disponible para usuarios Medium y Premium
        </p>
      </div>
    </div>
  );
}
