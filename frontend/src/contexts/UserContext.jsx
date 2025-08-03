// frontend/src/contexts/UserContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { config } from "../config";

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // Métodos del contexto
  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await fetch(`${config.API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const { token, user } = data;
        setToken(token);
        setUser(user);
        localStorage.setItem("token", token);
        if (user.email) localStorage.setItem("userEmail", user.email);
        if (user.membership) localStorage.setItem("userMembership", user.membership);
        return { success: true };
      } else {
        return {
          success: false,
          error: data.error || "Credenciales inválidas",
        };
      }
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        error: "Error de conexión. Verifica tu internet e intenta nuevamente.",
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password) => {
    setLoading(true);
    try {
      const response = await fetch(`${config.API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, message: data.message };
      } else {
        return { success: false, error: data.error || "Error de registro" };
      }
    } catch (error) {
      console.error("Register error:", error);
      return {
        success: false,
        error: "Error de conexión. Verifica tu internet e intenta nuevamente.",
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userMembership");
  };

  // Verifica el token al cargar
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      verifyToken(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async (tokenToVerify) => {
    try {
      const response = await fetch(`${config.API_URL}/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenToVerify}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData.user); // Asume que el backend devuelve { user: { ... } }
        setToken(tokenToVerify);
        localStorage.setItem("token", tokenToVerify);
        if (userData.user.email) localStorage.setItem("userEmail", userData.user.email);
        if (userData.user.membership) localStorage.setItem("userMembership", userData.user.membership);
      } else {
        logout();
      }
    } catch (error) {
      console.error("Token verification failed:", error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Refresca la membresía (renombrado como verifyMembership para compatibilidad)
  const verifyMembership = async () => {
    if (!token) return;

    try {
      const response = await fetch(`${config.API_URL}/auth/membership-status`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        const updatedUser = { ...user, membership: data.membership };
        setUser(updatedUser);
        localStorage.setItem("userMembership", data.membership);
      }
    } catch (error) {
      console.error("Error refreshing membership:", error);
    }
  };

  // Valores derivados (actualizados automáticamente por `user`)
  const email = user?.email || '';
  const membership = user?.membership || 'free';
  const hasPremiumAccess = membership === 'premium';

  const value = {
    user,
    email,
    membership,
    token,
    loading,
    hasPremiumAccess,
    login,
    register,
    logout,
    verifyMembership, // Ahora está disponible
    refreshMembership: verifyMembership, // Alias opcional
  };

  return (
    <UserContext.Provider value={value}>
      {!loading && children}
    </UserContext.Provider>
  );
};

export { UserContext };