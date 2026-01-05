import React, { createContext, useContext, useEffect, useState } from 'react';

// --- 1. Simulation der Daten (Hier später deine API/DB Verbindung) ---
const MOCK_USER = {
  id: 'user_123',
  full_name: 'Max Mustermann',
  email: 'max@firma.de',
  role: 'admin', // Ändere dies zu 'mitarbeiter' um die andere Ansicht zu testen
  department: 'Privatkredit'
};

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
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:34',message:'loadMe: no token',data:{},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
        if (!cancelled) setIsLoading(false);
        return;
      }

      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:42',message:'loadMe: fetching /api/auth/me',data:{tokenLength:token?.length,tokenStart:token?.substring(0,20)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'F'})}).catch(()=>{});
      // #endregion

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            authorization: `Bearer ${token}`
          }
        });

        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:53',message:'loadMe: /api/auth/me response',data:{status:res.status,ok:res.ok,url:res.url},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'F,G'})}).catch(()=>{});
        // #endregion

        if (!res.ok) {
          // #region agent log
          const errText = await res.text();
          fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:60',message:'loadMe: /api/auth/me failed - logging out',data:{status:res.status,errorBody:errText},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'F,G,H'})}).catch(()=>{});
          // #endregion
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
        
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:78',message:'loadMe: user loaded successfully',data:{hasUser:!!data?.user,userEmail:data?.user?.email},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
        
        if (!cancelled) {
          setUser(data?.user || null);
          setIsLoading(false);
        }
      } catch (_err) {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:89',message:'loadMe: exception caught',data:{error:_err.message,errorType:_err.constructor.name},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
        if (!cancelled) setIsLoading(false);
      }
    };

    loadMe();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // --- 2. Mock Funktionen ---
  const login = async (email, password) => {
    try {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:79',message:'Login attempt started',data:{email,passwordLength:password?.length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:89',message:'Login fetch completed',data:{status:res.status,ok:res.ok,url:res.url},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A'})}).catch(()=>{});
      // #endregion

      if (!res.ok) {
        // #region agent log
        const errText = await res.text();
        fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:93',message:'Login failed - not ok',data:{status:res.status,errorBody:errText},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,C,E'})}).catch(()=>{});
        // #endregion
        return { ok: false };
      }

      const data = await res.json();
      const nextToken = data?.token;
      const nextUser = data?.user;

      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:103',message:'Login response parsed',data:{hasToken:!!nextToken,hasUser:!!nextUser,userRole:nextUser?.role},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A'})}).catch(()=>{});
      // #endregion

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
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/636875d0-8e6d-415c-b8fa-5ad3e2cf1bce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AuthContext.jsx:118',message:'Login exception caught',data:{error:_err.message,errorType:_err.constructor.name},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,D'})}).catch(()=>{});
      // #endregion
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

