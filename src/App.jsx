import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { DataProvider } from './context/DataContext.jsx'
import { NotificationProvider } from './context/NotificationContext.jsx'
import { CalendarProvider } from './context/CalendarContext.jsx'
import { useAuth } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import Settings from './pages/Settings.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Dokumente from './pages/Dokumente.jsx'
import GuideEditor from './pages/GuideEditor.jsx'
import GuideDetail from './pages/GuideDetail.jsx'
import DepartmentPage from './pages/DepartmentPage.jsx'
import Users from './pages/Users.jsx'
import Calendar from './pages/Calendar.jsx'

const Login = () => (
  <LoginPage />
)

function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result?.ok) {
      navigate('/dashboard');
    } else {
      setError('Login fehlgeschlagen');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-lg shadow p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Login</h1>
        {error && (
          <p className="text-sm text-red-600 mb-4">{error}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">E-Mail</label>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Passwort</label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white rounded-lg py-2 font-medium hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? 'Bitte warten...' : 'Einloggen'}
          </button>
        </form>
      </div>
    </div>
  );
}

function RequireAuth({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <NotificationProvider>
          <CalendarProvider>
            <Router
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/*" element={
              <RequireAuth>
                <Layout>
                  <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/dokumente" element={<Dokumente />} />
                    <Route path="/calendar" element={<Calendar />} />
                    <Route path="/guide-editor" element={<RequireAdmin><GuideEditor /></RequireAdmin>} />
                    <Route path="/guide/:id" element={<GuideDetail />} />
                    <Route path="/users" element={<RequireAdmin><Users /></RequireAdmin>} />
                    <Route path="/settings" element={<RequireAdmin><Settings /></RequireAdmin>} />
                    <Route path="/privatkredit" element={<DepartmentPage department="Privatkredit" />} />
                    <Route path="/privatkredit/sigma" element={<DepartmentPage department="Privatkredit" subDepartment="SIGMA" />} />
                    <Route path="/immobilien" element={<DepartmentPage department="Immobilienfinanzierung" />} />
                    <Route path="/unternehmenskredit" element={<DepartmentPage department="Unternehmenskredit" />} />
                    <Route path="/p2p" element={<DepartmentPage department="P2P" />} />
                    <Route path="/assistenz" element={<DepartmentPage department="Assistenz" />} />
                    <Route path="/" element={<Dashboard />} />
                  </Routes>
                </Layout>
              </RequireAuth>
            } />
          </Routes>
        </Router>
          </CalendarProvider>
        </NotificationProvider>
      </DataProvider>
    </AuthProvider>
  )
}

export default App

