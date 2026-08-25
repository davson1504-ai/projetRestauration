@echo off
echo ===== Reinstallation des dependances =====
echo.

echo Etape 1: Suppression de package-lock.json...
if exist package-lock.json del /f /q package-lock.json

echo Etape 2: Nettoyage du cache npm...
call npm cache clean --force

echo Etape 3: Installation des dependances...
call npm install --legacy-peer-deps

echo.
echo ===== Installation terminee =====
pause
