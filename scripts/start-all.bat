@echo off
REM ============================================
REM Hegner-Müller Intranet - Alles starten
REM ============================================
REM Dieses Skript startet Backend und Frontend
REM in separaten Fenstern

cd /d "%~dp0.."
call scripts\start-dev.bat

