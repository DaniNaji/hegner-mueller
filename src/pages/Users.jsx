import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';

export default function Users() {
  const { token } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'mitarbeiter',
    department: 'Allgemein'
  });

  const authHeaders = token
    ? { authorization: `Bearer ${token}` }
    : {};

  const loadUsers = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/users', { headers: authHeaders });
      if (!res.ok) {
        setError('Konnte Benutzer nicht laden');
        setUsers([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setUsers(Array.isArray(data?.users) ? data.users : []);
    } catch (_err) {
      setError('Konnte Benutzer nicht laden');
      setUsers([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, [token]);

  const createUser = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.error === 'EMAIL_EXISTS') {
          setError('E-Mail existiert bereits');
        } else {
          setError('Benutzer konnte nicht erstellt werden');
        }
        setLoading(false);
        return;
      }

      const data = await res.json();
      const created = data?.user;
      if (created) {
        setUsers(prev => [...prev, created]);
        setForm({
          full_name: '',
          email: '',
          password: '',
          role: 'mitarbeiter',
          department: 'Allgemein'
        });
      }
    } catch (_err) {
      setError('Benutzer konnte nicht erstellt werden');
    }

    setLoading(false);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mitarbeiterverwaltung</h1>
        <p className="text-gray-600">Benutzer erstellen und Rollen verwalten</p>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <div className="border border-gray-200 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Neuen Benutzer anlegen</h2>
        <form onSubmit={createUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm(prev => ({ ...prev, full_name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">E-Mail</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Passwort</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Rolle</label>
            <select
              value={form.role}
              onChange={(e) => setForm(prev => ({ ...prev, role: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="mitarbeiter">Mitarbeiter</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Abteilung</label>
            <input
              value={form.department}
              onChange={(e) => setForm(prev => ({ ...prev, department: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="flex items-end">
            <Button type="submit" disabled={loading} className="w-full">
              Benutzer erstellen
            </Button>
          </div>
        </form>
      </div>

      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Benutzer</h2>
          <Button variant="outline" onClick={loadUsers} disabled={loading}>
            Aktualisieren
          </Button>
        </div>

        {loading ? (
          <p className="text-gray-600">Lädt...</p>
        ) : users.length === 0 ? (
          <p className="text-gray-600">Keine Benutzer</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">E-Mail</th>
                  <th className="py-2 pr-4">Rolle</th>
                  <th className="py-2 pr-4">Abteilung</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-t border-gray-200">
                    <td className="py-2 pr-4 text-gray-900">{u.full_name}</td>
                    <td className="py-2 pr-4 text-gray-700">{u.email}</td>
                    <td className="py-2 pr-4 text-gray-700">{u.role}</td>
                    <td className="py-2 pr-4 text-gray-700">{u.department || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
