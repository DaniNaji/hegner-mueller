import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('auth_token');
    } catch (_err) {
      return null;
    }
  });

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadMe = async () => {
      if (!token) {
        if (!cancelled) setIsLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            authorization: `Bearer ${token}`
          }
        });

        if (!res.ok) {
          try {
            localStorage.removeItem('auth_token');
          } catch (_err) {
          }
          if (!cancelled) {
            setToken(null);
            setUser(null);
            setIsLoading(false);
          }
          return;
        }

        const data = await res.json();
        if (!cancelled) {
          setUser(data?.user || null);
          setIsLoading(false);
        }
      } catch (_err) {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadMe();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // --- 2. Login Funktion ---
  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      if (!res.ok) {
        return { ok: false };
      }

      const data = await res.json();
      const nextToken = data?.token;
      const nextUser = data?.user;

      if (typeof nextToken === 'string' && nextToken) {
        try {
          localStorage.setItem('auth_token', nextToken);
        } catch (_err) {
        }
        setToken(nextToken);
      }

      setUser(nextUser || null);
      return { ok: true };
    } catch (_err) {
      return { ok: false };
    }
  };

  const logout = async () => {
    console.log("Logout Simulation");
    try {
      localStorage.removeItem('auth_token');
    } catch (_err) {
    }
    setToken(null);
    setUser(null);
    // Optional: Hier könnte man window.location.href = '/login' setzen
  };

  const value = {
    token,
    user,
    isAdmin: user?.role === 'admin',
    login,
    logout,
    isAuthenticated: !!user,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

