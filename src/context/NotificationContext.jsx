import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useData } from './DataContext';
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
  const [lastReadTime, setLastReadTime] = useState(() => {
    try {
      return localStorage.getItem('notifications_last_read') || new Date(0).toISOString();
    } catch {
      return new Date(0).toISOString();
    }
  });

  const { guides, documents } = useData();
  const { user, token } = useAuth();
  const [users, setUsers] = useState([]);
  
  // Speichere vorherige IDs für Löschungserkennung
  const prevGuideIdsRef = useRef(new Set());
  const prevDocIdsRef = useRef(new Set());
  const prevUserIdsRef = useRef(new Set());

  // Lade Users für Benachrichtigungen
  useEffect(() => {
    if (!token) {
      setUsers([]);
      return;
    }
    
    const loadUsers = async () => {
      try {
        const res = await fetch('/api/users', {
          headers: { authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUsers(Array.isArray(data?.users) ? data.users : []);
        }
      } catch (err) {
        console.error('Fehler beim Laden der Users:', err);
      }
    };
    
    loadUsers();
  }, [token]);

  // Erstelle Benachrichtigungen basierend auf Timestamps
  useEffect(() => {
    if (!user || !guides || !documents) return;

    const newNotifications = [];
    const lastRead = new Date(lastReadTime);
    const currentGuideIds = new Set();
    const currentDocIds = new Set();
    const currentUserIds = new Set();

    // Prüfe auf neue/geänderte Guides
    guides.forEach(guide => {
      const guideId = String(guide.id);
      currentGuideIds.add(guideId);
      
      // Überspringe Benachrichtigungen wenn keine Timestamps vorhanden sind
      const createdAt = guide.created_at ? new Date(guide.created_at) : null;
      const updatedAt = guide.updated_at ? new Date(guide.updated_at) : null;
      
      if (!createdAt) {
        // Guide hat keinen Timestamp - überspringe (alte Guides oder Guides ohne Timestamp)
        return;
      }
      
      if (createdAt && createdAt > lastRead) {
        // Neuer Guide
        newNotifications.push({
          id: `guide-created-${guide.id}`,
          type: 'guide',
          action: 'created',
          title: 'Neuer Guide',
          message: `"${guide.title}" wurde erstellt`,
          guideId: guide.id,
          timestamp: createdAt.toISOString(),
          read: false
        });
      } else if (updatedAt && createdAt && updatedAt > lastRead && createdAt <= lastRead) {
        // Guide wurde aktualisiert
        newNotifications.push({
          id: `guide-updated-${guide.id}`,
          type: 'guide',
          action: 'updated',
          title: 'Guide aktualisiert',
          message: `"${guide.title}" wurde aktualisiert`,
          guideId: guide.id,
          timestamp: updatedAt.toISOString(),
          read: false
        });
      }
    });

    // Lösch-Benachrichtigungen für Guides deaktiviert (verursachen Probleme beim Refresh)
    // prevGuideIdsRef.current.forEach(prevId => {
    //   if (!currentGuideIds.has(prevId)) {
    //     newNotifications.push({
    //       id: `guide-deleted-${prevId}`,
    //       type: 'guide',
    //       action: 'deleted',
    //       title: 'Guide gelöscht',
    //       message: `Ein Guide wurde gelöscht`,
    //       guideId: prevId,
    //       timestamp: new Date().toISOString(),
    //       read: false
    //     });
    //   }
    // });

    // Prüfe auf neue/geänderte Dokumente
    documents.forEach(doc => {
      const docId = String(doc.id);
      currentDocIds.add(docId);
      
      // Überspringe Benachrichtigungen wenn keine Timestamps vorhanden sind
      const createdAt = doc.created_at ? new Date(doc.created_at) : null;
      const updatedAt = doc.updated_at ? new Date(doc.updated_at) : null;
      
      if (!createdAt) {
        // Dokument hat keinen Timestamp - überspringe (alte Dokumente oder Dokumente ohne Timestamp)
        return;
      }
      
      if (createdAt && createdAt > lastRead) {
        // Neues Dokument
        newNotifications.push({
          id: `doc-created-${doc.id}`,
          type: 'document',
          action: 'created',
          title: 'Neues Dokument',
          message: `"${doc.name}" wurde hochgeladen`,
          documentId: doc.id,
          timestamp: createdAt.toISOString(),
          read: false
        });
      } else if (updatedAt && createdAt && updatedAt > lastRead && createdAt <= lastRead) {
        // Dokument wurde aktualisiert
        newNotifications.push({
          id: `doc-updated-${doc.id}`,
          type: 'document',
          action: 'updated',
          title: 'Dokument aktualisiert',
          message: `"${doc.name}" wurde aktualisiert`,
          documentId: doc.id,
          timestamp: updatedAt.toISOString(),
          read: false
        });
      }
    });

    // Lösch-Benachrichtigungen für Dokumente deaktiviert (verursachen Probleme beim Refresh)
    // prevDocIdsRef.current.forEach(prevId => {
    //   if (!currentDocIds.has(prevId)) {
    //     newNotifications.push({
    //       id: `doc-deleted-${prevId}`,
    //       type: 'document',
    //       action: 'deleted',
    //       title: 'Dokument gelöscht',
    //       message: `Ein Dokument wurde gelöscht`,
    //       documentId: prevId,
    //       timestamp: new Date().toISOString(),
    //       read: false
    //     });
    //   }
    // });

    // Prüfe auf neue/geänderte Mitarbeiter
    users.forEach(usr => {
      const userId = String(usr.id);
      currentUserIds.add(userId);
      
      // Überspringe Benachrichtigungen wenn keine Timestamps vorhanden sind
      const createdAt = usr.created_at ? new Date(usr.created_at) : null;
      const updatedAt = usr.updated_at ? new Date(usr.updated_at) : null;
      
      if (!createdAt) {
        // User hat keinen Timestamp - überspringe (alte User oder User ohne Timestamp)
        return;
      }
      
      if (createdAt && createdAt > lastRead) {
        // Neuer Mitarbeiter
        newNotifications.push({
          id: `user-created-${usr.id}`,
          type: 'user',
          action: 'created',
          title: 'Neuer Mitarbeiter',
          message: `"${usr.full_name || usr.email}" wurde hinzugefügt`,
          userId: usr.id,
          timestamp: createdAt.toISOString(),
          read: false
        });
      } else if (updatedAt && createdAt && updatedAt > lastRead && createdAt <= lastRead) {
        // Mitarbeiter wurde aktualisiert
        newNotifications.push({
          id: `user-updated-${usr.id}`,
          type: 'user',
          action: 'updated',
          title: 'Mitarbeiter aktualisiert',
          message: `"${usr.full_name || usr.email}" wurde aktualisiert`,
          userId: usr.id,
          timestamp: updatedAt.toISOString(),
          read: false
        });
      }
    });

    // Lösch-Benachrichtigungen für User deaktiviert (verursachen Probleme beim Refresh)
    // prevUserIdsRef.current.forEach(prevId => {
    //   if (!currentUserIds.has(prevId)) {
    //     newNotifications.push({
    //       id: `user-deleted-${prevId}`,
    //       type: 'user',
    //       action: 'deleted',
    //       title: 'Mitarbeiter gelöscht',
    //       message: `Ein Mitarbeiter wurde gelöscht`,
    //       userId: prevId,
    //       timestamp: new Date().toISOString(),
    //       read: false
    //     });
    //   }
    // });

    // Abteilungs-Benachrichtigungen deaktiviert (benötigen Timestamps)
    // const departments = new Set([...guides.map(g => g.department), ...documents.map(d => d.department)]);
    // const lastReadDepartments = JSON.parse(localStorage.getItem('notifications_last_departments') || '[]');
    // departments.forEach(dept => {
    //   if (dept && !lastReadDepartments.includes(dept)) {
    //     // Prüfe ob es neue Guides/Dokumente in dieser Abteilung gibt
    //     const hasNewGuides = guides.some(g => g.department === dept && g.created_at && new Date(g.created_at) > lastRead);
    //     const hasNewDocs = documents.some(d => d.department === dept && d.created_at && new Date(d.created_at) > lastRead);
    //     
    //     if (hasNewGuides || hasNewDocs) {
    //       newNotifications.push({
    //         id: `dept-updated-${dept}`,
    //         type: 'department',
    //         action: 'updated',
    //         title: 'Abteilung aktualisiert',
    //         message: `Abteilung "${dept}" wurde aktualisiert`,
    //         department: dept,
    //         timestamp: new Date().toISOString(),
    //         read: false
    //       });
    //     }
    //   }
    // });

    // Aktualisiere vorherige IDs
    prevGuideIdsRef.current = currentGuideIds;
    prevDocIdsRef.current = currentDocIds;
    prevUserIdsRef.current = currentUserIds;

    // Sortiere nach Datum (neueste zuerst)
    newNotifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    setNotifications(newNotifications);
  }, [guides, documents, users, lastReadTime, user]);

  // Ungelesene Benachrichtigungen zählen
  const unreadCount = notifications.filter(n => {
    if (n.read) return false;
    const notifTime = new Date(n.timestamp);
    return notifTime > new Date(lastReadTime);
  }).length;

  // Glocke öffnen
  const openNotifications = useCallback(() => {
    setIsOpen(true);
  }, []);

  // Glocke schließen
  const closeNotifications = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Benachrichtigung als gelesen markieren
  const markAsRead = useCallback((notificationId) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  }, []);

  // Alle als gelesen markieren
  const markAllAsRead = useCallback(() => {
    const now = new Date().toISOString();
    setLastReadTime(now);
    try {
      localStorage.setItem('notifications_last_read', now);
      // Speichere alle aktuellen IDs
      if (guides && guides.length > 0) {
        const guideIds = guides.map(g => String(g.id));
        localStorage.setItem('notifications_last_guide_ids', JSON.stringify(guideIds));
      }
      if (documents && documents.length > 0) {
        const docIds = documents.map(d => String(d.id));
        localStorage.setItem('notifications_last_doc_ids', JSON.stringify(docIds));
      }
      if (users && users.length > 0) {
        const userIds = users.map(u => String(u.id));
        localStorage.setItem('notifications_last_user_ids', JSON.stringify(userIds));
      }
      // Speichere alle aktuellen Abteilungen
      const departments = new Set([...guides.map(g => g.department), ...documents.map(d => d.department)]);
      localStorage.setItem('notifications_last_departments', JSON.stringify(Array.from(departments)));
    } catch {}
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, [guides, documents, users]);

  // Initialisiere vorherige IDs beim ersten Laden
  useEffect(() => {
    if (guides && guides.length > 0 && prevGuideIdsRef.current.size === 0) {
      prevGuideIdsRef.current = new Set(guides.map(g => String(g.id)));
    }
    if (documents && documents.length > 0 && prevDocIdsRef.current.size === 0) {
      prevDocIdsRef.current = new Set(documents.map(d => String(d.id)));
    }
    if (users && users.length > 0 && prevUserIdsRef.current.size === 0) {
      prevUserIdsRef.current = new Set(users.map(u => String(u.id)));
    }
  }, [guides, documents, users]);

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
