import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    console.warn('useNotifications must be used within NotificationProvider');
    return {
      notifications: [],
      unreadCount: 0,
      isOpen: false,
      openNotifications: () => {},
      closeNotifications: () => {},
      markAsRead: () => {},
      markAllAsRead: () => {}
    };
  }
  return context;
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const { token } = useAuth();

  // Lade Benachrichtigungen aus der Datenbank
  const loadNotifications = useCallback(async () => {
    if (!token) {
      setNotifications([]);
      return;
    }

    try {
      const res = await fetch('/api/notifications', {
        headers: { authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setNotifications(Array.isArray(data?.notifications) ? data.notifications : []);
      }
    } catch (err) {
      console.error('Fehler beim Laden der Benachrichtigungen:', err);
    }
  }, [token]);

  // Lade Benachrichtigungen beim Start und alle 30 Sekunden
  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000); // Alle 30 Sekunden
    return () => clearInterval(interval);
  }, [loadNotifications]);

  // Ungelesene Benachrichtigungen zählen
  const unreadCount = notifications.filter(n => !n.read).length;

  // Glocke öffnen
  const openNotifications = useCallback(() => {
    setIsOpen(true);
  }, []);

  // Glocke schließen
  const closeNotifications = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Benachrichtigung als gelesen markieren
  const markAsRead = useCallback(async (notificationId) => {
    if (!token) return;

    try {
      const res = await fetch(`/api/notifications/mark-read/${notificationId}`, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setNotifications(prev => 
          prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
        );
      }
    } catch (err) {
      console.error('Fehler beim Markieren der Benachrichtigung:', err);
    }
  }, [token]);

  // Alle als gelesen markieren
  const markAllAsRead = useCallback(async () => {
    if (!token) return;

    try {
      const res = await fetch('/api/notifications/mark-all-read', {
        method: 'POST',
        headers: { authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }
    } catch (err) {
      console.error('Fehler beim Markieren aller Benachrichtigungen:', err);
    }
  }, [token]);

  const value = {
    notifications,
    unreadCount,
    isOpen,
    openNotifications,
    closeNotifications,
    markAsRead,
    markAllAsRead
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
