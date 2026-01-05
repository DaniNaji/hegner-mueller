-- ============================================
-- Hegner-Müller Intranet - MySQL Benutzer Setup
-- ============================================
-- 
-- Dieses Skript erstellt einen Applikations-Benutzer
-- Ausführen als MySQL Administrator
--
-- Verwendung:
--   mysql -u root -p < create_user.sql
-- ============================================

-- Benutzer erstellen (Passwort anpassen!)
-- WICHTIG: Ersetzen Sie 'IHR_SICHERES_PASSWORT' mit einem starken Passwort!
CREATE USER IF NOT EXISTS 'hegner_app'@'%' IDENTIFIED BY 'IHR_SICHERES_PASSWORT';

-- Berechtigungen vergeben
GRANT SELECT, INSERT, UPDATE, DELETE ON hegner_intranet.* TO 'hegner_app'@'%';

-- Berechtigungen aktivieren
FLUSH PRIVILEGES;

-- Benutzer anzeigen (zur Verifizierung)
SELECT User, Host FROM mysql.user WHERE User = 'hegner_app';

