@echo off
REM ============================================
REM MySQL Passwort zurücksetzen
REM ============================================

echo.
echo ============================================
echo   MySQL Passwort zuruecksetzen
echo ============================================
echo.

echo [INFO] Suche nach MySQL Command Line Client...
echo.

REM Suche nach mysql.exe
set MYSQL_EXE=
if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" (
    set MYSQL_EXE=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe
) else if exist "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" (
    set MYSQL_EXE=C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe
) else if exist "C:\Program Files (x86)\MySQL\MySQL Server 8.0\bin\mysql.exe" (
    set MYSQL_EXE=C:\Program Files (x86)\MySQL\MySQL Server 8.0\bin\mysql.exe
) else if exist "C:\xampp\mysql\bin\mysql.exe" (
    set MYSQL_EXE=C:\xampp\mysql\bin\mysql.exe
) else (
    echo [WARNUNG] MySQL Command Line Client nicht gefunden!
    echo.
    echo Bitte oeffnen Sie MySQL Command Line Client manuell:
    echo   1. Druecken Sie Windows-Taste
    echo   2. Suchen Sie nach "MySQL Command Line Client"
    echo   3. Oeffnen Sie es
    echo   4. Geben Sie Ihr root-Passwort ein (falls vorhanden)
    echo   5. Fuehren Sie die Befehle aus:
    echo      ALTER USER 'root'@'localhost' IDENTIFIED BY '';
    echo      FLUSH PRIVILEGES;
    echo.
    pause
    exit /b
)

echo [OK] MySQL gefunden: %MYSQL_EXE%
echo.
echo ============================================
echo   Optionen:
echo ============================================
echo   1. Passwort entfernen (kein Passwort)
echo   2. Neues Passwort setzen
echo.
set /p choice="Waehlen Sie eine Option (1 oder 2): "

if "%choice%"=="1" (
    echo.
    echo [INFO] Setze MySQL root-Passwort auf leer...
    echo.
    "%MYSQL_EXE%" -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY ''; FLUSH PRIVILEGES;"
    if %ERRORLEVEL%==0 (
        echo [OK] Passwort erfolgreich entfernt!
        echo.
        echo Aktualisieren Sie jetzt .env:
        echo   MYSQL_PASSWORD=
        echo.
    ) else (
        echo [FEHLER] Konnte Passwort nicht zuruecksetzen.
        echo Versuchen Sie es manuell mit MySQL Command Line Client.
        echo.
    )
) else if "%choice%"=="2" (
    echo.
    set /p newpass="Geben Sie das neue Passwort ein: "
    echo.
    echo [INFO] Setze neues MySQL root-Passwort...
    "%MYSQL_EXE%" -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY '%newpass%'; FLUSH PRIVILEGES;"
    if %ERRORLEVEL%==0 (
        echo [OK] Passwort erfolgreich gesetzt!
        echo.
        echo Aktualisieren Sie jetzt .env:
        echo   MYSQL_PASSWORD=%newpass%
        echo.
    ) else (
        echo [FEHLER] Konnte Passwort nicht setzen.
        echo Versuchen Sie es manuell mit MySQL Command Line Client.
        echo.
    )
) else (
    echo [FEHLER] Ungueltige Auswahl
)

echo.
pause

