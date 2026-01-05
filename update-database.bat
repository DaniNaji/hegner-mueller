@echo off
echo ======================================
echo MySQL Datenbank aktualisieren
echo ======================================
echo.
echo Fuege Benachrichtigungs-Tabellen hinzu...
echo.

mysql -u root -p < database\add_notifications.sql

if %ERRORLEVEL% EQU 0 (
  echo.
  echo ======================================
  echo Datenbank erfolgreich aktualisiert!
  echo ======================================
) else (
  echo.
  echo ======================================
  echo FEHLER beim Aktualisieren der Datenbank
  echo ======================================
)

pause

