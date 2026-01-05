-- ============================================
-- Benachrichtigungs-Tabelle hinzufügen
-- ============================================

USE hegner_intranet;

-- Benachrichtigungen Tabelle
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(50) NOT NULL, -- 'document', 'guide', 'user'
  action VARCHAR(50) NOT NULL, -- 'created', 'updated', 'deleted'
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  entity_id VARCHAR(50), -- ID des betroffenen Items (guide_id, doc_id, user_id)
  entity_name VARCHAR(500), -- Name des betroffenen Items
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_notifications_type (type),
  INDEX idx_notifications_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Gelesen-Status für Benutzer
CREATE TABLE IF NOT EXISTS user_notifications_read (
  user_id BIGINT NOT NULL,
  notification_id BIGINT NOT NULL,
  read_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  PRIMARY KEY (user_id, notification_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
  INDEX idx_user_notifications_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT 'Benachrichtigungs-Tabellen erfolgreich erstellt!' AS Status;

