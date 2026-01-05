-- ============================================
-- Kalender-Tabelle hinzufügen
-- ============================================

USE hegner_intranet;

-- Calendar Events Tabelle
CREATE TABLE IF NOT EXISTS calendar_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_type ENUM('appointment', 'deadline', 'meeting', 'event', 'other') NOT NULL DEFAULT 'event',
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  all_day BOOLEAN NOT NULL DEFAULT FALSE,
  location VARCHAR(255),
  department VARCHAR(100) NOT NULL,
  created_by BIGINT NOT NULL,
  color VARCHAR(20) DEFAULT '#3B82F6',
  reminder_minutes INT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_calendar_department (department),
  INDEX idx_calendar_start_date (start_date),
  INDEX idx_calendar_event_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT 'Kalender-Tabelle erfolgreich erstellt!' AS Status;

