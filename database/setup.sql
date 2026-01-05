-- ============================================
-- Hegner-Müller Intranet - MySQL Datenbank Setup
-- ============================================
-- 
-- Dieses Skript erstellt die Datenbank und Tabellen
-- Ausführen als MySQL Administrator
--
-- Verwendung:
--   mysql -u root -p < setup.sql
-- ============================================

-- Datenbank erstellen (Name nach Bedarf anpassen)
CREATE DATABASE IF NOT EXISTS hegner_intranet
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Datenbank verwenden
USE hegner_intranet;

-- ============================================
-- TABELLEN
-- ============================================

-- Benutzer-Tabelle
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'mitarbeiter',
  department VARCHAR(100),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_users_email (email),
  INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Anleitungen/SOPs Tabelle
CREATE TABLE IF NOT EXISTS guides (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  priority VARCHAR(50) NOT NULL DEFAULT 'Mittel',
  status VARCHAR(50) NOT NULL DEFAULT 'Entwurf',
  tags JSON NOT NULL,
  department VARCHAR(100) NOT NULL,
  step_details JSON NOT NULL,
  steps INT NOT NULL DEFAULT 0,
  files INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_guides_category (category),
  INDEX idx_guides_department (department),
  INDEX idx_guides_status (status),
  FULLTEXT INDEX idx_guides_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dokumente Tabelle
CREATE TABLE IF NOT EXISTS documents (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(500) NOT NULL,
  size VARCHAR(50) NOT NULL,
  department VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  upload_date DATE NOT NULL,
  mime_type VARCHAR(255) NOT NULL,
  data LONGBLOB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_documents_department (department),
  INDEX idx_documents_category (category),
  INDEX idx_documents_upload_date (upload_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- BENUTZER FÜR APPLIKATION ERSTELLEN
-- ============================================
-- Passen Sie Benutzername und Passwort an!

-- CREATE USER 'hegner_app'@'localhost' IDENTIFIED BY 'SICHERES_PASSWORT_HIER';
-- CREATE USER 'hegner_app'@'%' IDENTIFIED BY 'SICHERES_PASSWORT_HIER';

-- Berechtigungen vergeben
-- GRANT SELECT, INSERT, UPDATE, DELETE ON hegner_intranet.* TO 'hegner_app'@'localhost';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON hegner_intranet.* TO 'hegner_app'@'%';

-- FLUSH PRIVILEGES;

-- ============================================
-- FERTIG
-- ============================================
SELECT 'Datenbank-Setup abgeschlossen!' AS Status;
SELECT TABLE_NAME, TABLE_ROWS FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'hegner_intranet';
