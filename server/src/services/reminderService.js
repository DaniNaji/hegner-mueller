import { query } from '../db/pool.js';
import { createNotification } from '../routes/notifications.js';

// Tracking welche Erinnerungen bereits versendet wurden
const sentReminders = new Set();

export async function checkReminders() {
  try {
    const now = new Date();
    
    // Hole alle Events mit Erinnerung, die in den nächsten 60 Minuten starten
    const upcomingEvents = await query(
      `SELECT 
        CAST(id AS CHAR) AS id,
        title,
        start_date AS startDate,
        reminder_minutes AS reminderMinutes,
        CAST(created_by AS CHAR) AS createdBy,
        department
      FROM calendar_events
      WHERE reminder_minutes IS NOT NULL
        AND start_date > NOW()
        AND start_date <= DATE_ADD(NOW(), INTERVAL 60 MINUTE)
      ORDER BY start_date ASC`
    );

    if (!upcomingEvents.rows || upcomingEvents.rows.length === 0) {
      return;
    }

    for (const event of upcomingEvents.rows) {
      const eventStart = new Date(event.startDate);
      const reminderTime = new Date(eventStart.getTime() - (event.reminderMinutes * 60 * 1000));
      const uniqueKey = `${event.id}-${event.reminderMinutes}`;
      
      // Prüfe ob Erinnerung bereits versendet wurde
      if (sentReminders.has(uniqueKey)) {
        continue;
      }

      // Prüfe ob es Zeit für die Erinnerung ist (mit 2 Minuten Toleranz)
      const timeDiff = reminderTime.getTime() - now.getTime();
      if (timeDiff <= 2 * 60 * 1000 && timeDiff >= -2 * 60 * 1000) {
        // Zeit für Erinnerung!
        const minutesUntil = Math.round((eventStart.getTime() - now.getTime()) / (60 * 1000));
        
        await createNotification({
          type: 'calendar_reminder',
          action: 'reminder',
          title: 'Kalendererinnerung',
          message: `"${event.title}" beginnt in ${minutesUntil} Minuten`,
          entityId: event.id,
          entityName: event.title
        });

        // Markiere Erinnerung als versendet
        sentReminders.add(uniqueKey);
        console.log(`[Reminder] Erinnerung versendet für Event "${event.title}" (ID: ${event.id})`);
      }
    }

    // Cleanup: Entferne alte Einträge aus sentReminders (älter als 24 Stunden)
    // Um Memory-Leak zu vermeiden
    const oneDayAgo = now.getTime() - (24 * 60 * 60 * 1000);
    const keysToDelete = [];
    
    for (const key of sentReminders) {
      // Simplified cleanup - in production würde man hier genauere Tracking-Info speichern
      if (sentReminders.size > 1000) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => sentReminders.delete(key));

  } catch (err) {
    console.error('[Reminder Service] Fehler beim Prüfen der Erinnerungen:', err);
  }
}

// Starte den Reminder-Service
export function startReminderService() {
  console.log('[Reminder Service] Starte Erinnerungs-Service...');
  
  // Prüfe alle 2 Minuten
  const interval = setInterval(checkReminders, 2 * 60 * 1000);
  
  // Erste Prüfung sofort
  checkReminders();

  return () => {
    console.log('[Reminder Service] Stoppe Erinnerungs-Service...');
    clearInterval(interval);
  };
}

