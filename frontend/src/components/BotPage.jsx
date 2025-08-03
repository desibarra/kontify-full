import React, { useRef, useEffect, useState } from 'react';
import { useUser } from '../contexts/UserContext';
import { useNavigate } from 'react-router-dom';

export default function BotPage() {
  const { user, membership, loading, logout } = useUser();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [messageCount, setMessageCount] = useState(0);
  const [limitReached, setLimitReached] = useState(false);
  const messagesEndRef = useRef(null);

  // Límites por membresía
  const limits = {
    estandar: 10,
    medium: 25,
    premium: 50,
  };

  const maxMessages = limits[membership] || 10;

  // Cargar historial o contador (simulado)
  useEffect(() => {
    if (!loading && user) {
      // Aquí podrías cargar el contador desde el backend
      const today = new Date().toDateString();
      const stored = localStorage.getItem(`messageCount_${today}`);
      const count = stored ? parseInt(stored, 10) : 0;
      setMessageCount(count);
      if (count >= maxMessages) setLimitReached(true);
    }
  }, [user, loading, membership, maxMessages]);

  // Scroll automático
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || limitReached) return;

    const newCount = messageCount + 1;
    setMessageCount(newCount);

    if (newCount >= maxMessages) {
      setLimitReached(true);
      // Guardar en localStorage
      localStorage.setItem(`messageCount_${new Date().toDateString()}`, maxMessages);
    } else {
      localStorage.setItem(`messageCount_${new Date().toDateString()}`, newCount);
    }

    setMessages(prev => [
      ...prev,
      { type: 'user', content: inputMessage, timestamp: new Date() }
    ]);

    // Simular respuesta del bot (aquí puedes conectar con tu API real)
    setTimeout(() => {
      let response = "Gracias por tu consulta. ";

      // Diferenciar por plan
      if (membership === 'premium') {
        response += "Esta es una respuesta detallada con análisis fiscal avanzado, recomendaciones personalizadas y referencias legales actualizadas.";
      } else if (membership === 'medium') {
        response += "Te brindo una respuesta completa con las principales opciones y recomendaciones.";
      } else {
        response += "Te respondo con la información básica necesaria para tu caso.";
      }

      setMessages(prev => [
        ...prev,
        { type: 'bot', content: response, timestamp: new Date() }
      ]);
    }, 1200);

    setInputMessage('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (loading) {
    return <div style={styles.loading}>Cargando...</div>;
  }

  if (!user) {
    navigate('/login', { replace: true });
    return null;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <button style={styles.backButton} onClick={() => navigate('/dashboard')}>
            ← Volver
          </button>
          <h1 style={styles.title}>
            🤖 Kontify ({membership.charAt(0).toUpperCase() + membership.slice(1)})
          </h1>
          <button style={styles.logoutButton} onClick={logout}>
            Cerrar sesión
          </button>
        </div>
      </div>

      <div style={styles.chatArea}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.message,
              ...(msg.type === 'user' ? styles.userMessage : styles.botMessage),
            }}
          >
            <div
              style={{
                ...styles.bubble,
                ...(msg.type === 'user' ? styles.userBubble : styles.botBubble),
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {limitReached && (
          <div style={styles.limitNotice}>
            🕒 Has alcanzado el límite de mensajes para hoy ({maxMessages}). 
            {membership !== 'premium' && (
              <> <a href="/planes" style={{ color: '#007bff' }}>Actualiza tu plan</a> para más consultas.</>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div style={styles.inputContainer}>
        <textarea
          style={styles.textarea}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={`Escribe tu consulta... (${membership === 'estandar' ? '10 mensajes/día' : membership === 'medium' ? '25 mensajes/día' : '50 mensajes/día'})`}
          disabled={limitReached}
          rows="1"
        />
        <button
          style={{
            ...styles.sendButton,
            opacity: limitReached || !inputMessage.trim() ? 0.5 : 1,
          }}
          onClick={handleSendMessage}
          disabled={limitReached || !inputMessage.trim()}
        >
          Enviar
        </button>
      </div>
    </div>
  );
}