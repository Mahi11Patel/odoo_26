"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isTransitioning: boolean;
  login: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    // Check local storage on mount
    const savedToken = localStorage.getItem("ecosphere_token");
    const savedUser = localStorage.getItem("ecosphere_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);

    // Global listener for API 401 redirects
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener("unauthorized-api-call", handleUnauthorized);
    return () => window.removeEventListener("unauthorized-api-call", handleUnauthorized);
  }, []);

  const login = async (email: string, password: string, firstName?: string, lastName?: string) => {
    setIsTransitioning(true);
    try {
      const data = await api.login(email, password, firstName, lastName);
      
      if (firstName && lastName) {
        data.user.name = `${firstName} ${lastName}`;
      }
      
      // Save token and user details
      localStorage.setItem("ecosphere_token", data.token);
      localStorage.setItem("ecosphere_user", JSON.stringify(data.user));
      
      // Delay state updates slightly to allow visual transition to start
      setTimeout(() => {
        setToken(data.token);
        setUser(data.user);
        setIsTransitioning(false);
      }, 700);
    } catch (error) {
      setIsTransitioning(false);
      throw error;
    }
  };

  const logout = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      localStorage.removeItem("ecosphere_token");
      localStorage.removeItem("ecosphere_user");
      setToken(null);
      setUser(null);
      setIsTransitioning(false);
    }, 500);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isTransitioning, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
