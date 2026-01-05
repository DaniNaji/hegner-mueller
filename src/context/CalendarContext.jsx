import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CalendarContext = createContext();

export function useCalendar() {
  const context = useContext(CalendarContext);
  if (!context) {
    console.warn('useCalendar must be used within CalendarProvider');
    return {
      events: [],
      loading: false,
      loadEvents: () => {},
      createEvent: () => {},
      updateEvent: () => {},
      deleteEvent: () => {},
      refreshEvents: () => {}
    };
  }
  return context;
}

export function CalendarProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  const withAuth = (headers = {}) => {
    if (!token) return headers;
    return {
      ...headers,
      authorization: `Bearer ${token}`
    };
  };

  // Lade Events (optional mit Datumsbereich)
  const loadEvents = useCallback(async (startDate, endDate) => {
    if (!token) {
      setEvents([]);
      return;
    }

    setLoading(true);
    try {
      let url = '/api/calendar/events';
      if (startDate && endDate) {
        url += `?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`;
      }

      const res = await fetch(url, { headers: withAuth() });
      if (res.ok) {
        const data = await res.json();
        setEvents(Array.isArray(data?.events) ? data.events : []);
      }
    } catch (err) {
      console.error('Fehler beim Laden der Events:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Initiales Laden und Auto-Refresh
  useEffect(() => {
    loadEvents();
    const interval = setInterval(() => loadEvents(), 5 * 60 * 1000); // Alle 5 Minuten
    return () => clearInterval(interval);
  }, [loadEvents]);

  // Event erstellen
  const createEvent = async (eventData) => {
    if (!token) return null;

    try {
      const res = await fetch('/api/calendar/events', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...withAuth()
        },
        body: JSON.stringify(eventData)
      });

      if (res.ok) {
        const data = await res.json();
        const created = data?.event;
        if (created) {
          setEvents(prev => [...prev, created]);
          return created;
        }
      } else {
        const error = await res.json();
        throw new Error(error.error || 'CREATE_FAILED');
      }
    } catch (err) {
      console.error('Fehler beim Erstellen des Events:', err);
      throw err;
    }

    return null;
  };

  // Event aktualisieren
  const updateEvent = async (id, updates) => {
    if (!token) return null;

    try {
      const res = await fetch(`/api/calendar/events/${id}`, {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          ...withAuth()
        },
        body: JSON.stringify(updates)
      });

      if (res.ok) {
        const data = await res.json();
        const updated = data?.event;
        if (updated) {
          setEvents(prev => prev.map(evt => evt.id === id ? updated : evt));
          return updated;
        }
      } else {
        const error = await res.json();
        throw new Error(error.error || 'UPDATE_FAILED');
      }
    } catch (err) {
      console.error('Fehler beim Aktualisieren des Events:', err);
      throw err;
    }

    return null;
  };

  // Event löschen
  const deleteEvent = async (id) => {
    if (!token) return false;

    try {
      const res = await fetch(`/api/calendar/events/${id}`, {
        method: 'DELETE',
        headers: withAuth()
      });

      if (res.ok) {
        setEvents(prev => prev.filter(evt => evt.id !== id));
        return true;
      } else {
        const error = await res.json();
        throw new Error(error.error || 'DELETE_FAILED');
      }
    } catch (err) {
      console.error('Fehler beim Löschen des Events:', err);
      throw err;
    }

    return false;
  };

  // Manuelle Refresh-Funktion
  const refreshEvents = () => loadEvents();

  const value = {
    events,
    loading,
    loadEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    refreshEvents
  };

  return (
    <CalendarContext.Provider value={value}>
      {children}
    </CalendarContext.Provider>
  );
}

