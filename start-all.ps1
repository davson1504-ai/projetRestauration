# Script pour démarrer toute l'application Darna Délices
# Usage: .\start-all.ps1

Write-Host ""
Write-Host "🏡 ═════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   Darna Délices - Démarrage complet" -ForegroundColor Cyan
Write-Host "═════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Vérifier si PostgreSQL tourne
Write-Host "🐘 Vérification de PostgreSQL..." -ForegroundColor Yellow
$postgresRunning = docker ps -f name=darna-postgres -f status=running -q

if (-not $postgresRunning) {
    Write-Host "⚠️  PostgreSQL n'est pas démarré" -ForegroundColor Yellow
    Write-Host "🚀 Démarrage de PostgreSQL..." -ForegroundColor Cyan
    & "$PSScriptRoot\start-postgres.ps1"
    Start-Sleep -Seconds 3
} else {
    Write-Host "✅ PostgreSQL est déjà en cours d'exécution" -ForegroundColor Green
}

Write-Host ""
Write-Host "🔍 Vérification de l'initialisation de la base de données..." -ForegroundColor Yellow

# Vérifier si le schéma existe
Set-Location "$PSScriptRoot\server"
$schemaExists = npx prisma db execute --stdin --schema=prisma/schema.prisma --preview-feature < (echo "SELECT 1 FROM users LIMIT 1;" | Out-String) 2>$null

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Base de données non initialisée" -ForegroundColor Yellow
    Write-Host "🚀 Initialisation de la base de données..." -ForegroundColor Cyan
    Set-Location "$PSScriptRoot"
    & "$PSScriptRoot\init-database.ps1"
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Échec de l'initialisation" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Base de données déjà initialisée" -ForegroundColor Green
}

Write-Host ""
Write-Host "🚀 Démarrage des serveurs..." -ForegroundColor Cyan
Write-Host ""

# Démarrer le backend en arrière-plan
Write-Host "📡 Démarrage du backend (port 3000)..." -ForegroundColor Yellow
Set-Location "$PSScriptRoot\server"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 3

# Démarrer le frontend en arrière-plan
Write-Host "🌐 Démarrage du frontend (port 5173)..." -ForegroundColor Yellow
Set-Location "$PSScriptRoot\client"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 2

Write-Host ""
Write-Host "✅ ═════════════════════════════════════════" -ForegroundColor Green
Write-Host "✅ Application démarrée avec succès !" -ForegroundColor Green
Write-Host "✅ ═════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 URLs:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "   Backend:  http://localhost:3000" -ForegroundColor White
Write-Host "   API Docs: http://localhost:3000/api/health" -ForegroundColor White
Write-Host ""
Write-Host "📝 Note: Deux fenêtres PowerShell ont été ouvertes pour les serveurs" -ForegroundColor Yellow
Write-Host "   Fermez-les pour arrêter les serveurs" -ForegroundColor Yellow
Write-Host ""
