# MySQL Passwort zurücksetzen - Anleitung

## Wo füge ich die Befehle ein?

Sie haben **3 Möglichkeiten**, die MySQL-Befehle auszuführen:

### Option 1: MySQL Command Line Client (GUI)

1. **Öffnen Sie das Startmenü** (Windows-Taste)
2. **Suchen Sie nach:** `MySQL Command Line Client` oder `mysql`
3. **Klicken Sie darauf** - es öffnet sich ein schwarzes Terminal-Fenster
4. **Geben Sie Ihr root-Passwort ein** (falls Sie eines gesetzt haben)
   - Wenn Sie kein Passwort haben, drücken Sie einfach Enter
5. **Geben Sie die Befehle ein:**
   ```sql
   ALTER USER 'root'@'localhost' IDENTIFIED BY '';
   FLUSH PRIVILEGES;
   ```
6. **Drücken Sie Enter** nach jedem Befehl
7. Sie sollten sehen: `Query OK, 0 rows affected`

### Option 2: Windows PowerShell/CMD

1. **Öffnen Sie PowerShell oder CMD als Administrator**
2. **Navigieren Sie zum MySQL-Bin-Verzeichnis** (z.B.):
   ```powershell
   cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"
   ```
3. **Führen Sie aus:**
   ```powershell
   .\mysql.exe -u root -p
   ```
   - Geben Sie Ihr Passwort ein (falls vorhanden)
4. **Geben Sie die SQL-Befehle ein:**
   ```sql
   ALTER USER 'root'@'localhost' IDENTIFIED BY '';
   FLUSH PRIVILEGES;
   exit;
   ```

### Option 3: Automatisches Skript (einfachste Methode)

1. **Führen Sie aus:**
   ```batch
   .\scripts\reset-mysql-password.bat
   ```
2. **Folgen Sie den Anweisungen** im Skript

## Nach dem Zurücksetzen

1. **Öffnen Sie die `.env` Datei** im Projektordner
2. **Stellen Sie sicher, dass steht:**
   ```
   MYSQL_PASSWORD=
   ```
   (Leer, kein Wert nach dem Gleichheitszeichen)

3. **Starten Sie den Backend-Server neu:**
   ```batch
   .\scripts\stop-backend.bat
   npm run dev:server
   ```

4. **Prüfen Sie die Logs** - Sie sollten sehen:
   ```
   MySQL-Verbindung erfolgreich hergestellt
   ```
   Statt:
   ```
   Access denied for user 'root'@'localhost'
   ```

## Falls Sie das Passwort nicht kennen

Wenn Sie das MySQL root-Passwort vergessen haben:

1. **Stoppen Sie MySQL** (über Services oder XAMPP Control Panel)
2. **Starten Sie MySQL im Safe Mode:**
   - Erstellen Sie eine Textdatei `reset.txt` mit:
     ```
     ALTER USER 'root'@'localhost' IDENTIFIED BY '';
     FLUSH PRIVILEGES;
     ```
   - Starten Sie MySQL mit:
     ```batch
     mysqld --init-file=C:\pfad\zu\reset.txt
     ```
3. **Oder verwenden Sie MySQL Workbench** (GUI-Tool) - einfacher!

## Alternative: MySQL Workbench verwenden

1. **Installieren Sie MySQL Workbench** (falls nicht vorhanden)
2. **Öffnen Sie MySQL Workbench**
3. **Verbinden Sie sich** mit localhost (root)
4. **Öffnen Sie ein Query-Fenster** (File > New Query Tab)
5. **Führen Sie die Befehle aus:**
   ```sql
   ALTER USER 'root'@'localhost' IDENTIFIED BY '';
   FLUSH PRIVILEGES;
   ```
6. **Klicken Sie auf "Execute"** (Blitz-Symbol)

