# Script d'initialisation complète de la base de données
# Usage: .\init-database.ps1

Write-Host "🚀 Initialisation de la base de données Darna Délices" -ForegroundColor Cyan
Write-Host ""

# Étape 1: Démarrer PostgreSQL
Write-Host "📍 Étape 1/3: Démarrage de PostgreSQL..." -ForegroundColor Yellow
& "$PSScriptRoot\start-postgres.ps1"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Échec du démarrage de PostgreSQL" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📍 Étape 2/3: Création du schéma avec Prisma..." -ForegroundColor Yellow
Set-Location "$PSScriptRoot\server"

# Générer le client Prisma
Write-Host "   🔧 Génération du client Prisma..." -ForegroundColor Cyan
npx prisma generate

# Lancer les migrations
Write-Host "   🗄️  Application des migrations..." -ForegroundColor Cyan
npx prisma migrate dev --name init --skip-seed

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Échec des migrations Prisma" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📍 Étape 3/3: Insertion des données initiales..." -ForegroundColor Yellow
node init-db-prisma.js

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Échec de l'insertion des données" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ ═════════════════════════════════════════" -ForegroundColor Green
Write-Host "✅ Initialisation terminée avec succès !" -ForegroundColor Green
Write-Host "✅ ═════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "🎯 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "   1. Démarrer le backend: cd server; npm run dev" -ForegroundColor White
Write-Host "   2. Démarrer le frontend: cd client; npm run dev" -ForegroundColor White
Write-Host "   3. Ouvrir http://localhost:5173 dans votre navigateur" -ForegroundColor White
Write-Host ""
