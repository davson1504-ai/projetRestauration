# Script pour démarrer PostgreSQL avec Docker
# Usage: .\start-postgres.ps1

Write-Host "🐘 Démarrage de PostgreSQL avec Docker..." -ForegroundColor Cyan

# Vérifier si le conteneur existe déjà
$existingContainer = docker ps -a -q -f name=darna-postgres

if ($existingContainer) {
    Write-Host "📦 Conteneur 'darna-postgres' trouvé, démarrage..." -ForegroundColor Yellow
    docker start darna-postgres
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL démarré avec succès!" -ForegroundColor Green
    } else {
        Write-Host "❌ Erreur lors du démarrage du conteneur" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "📦 Création du conteneur PostgreSQL..." -ForegroundColor Yellow
    docker run --name darna-postgres `
        -e POSTGRES_PASSWORD=postgres `
        -e POSTGRES_DB=darna_delices `
        -p 5432:5432 `
        -d postgres:15
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL créé et démarré avec succès!" -ForegroundColor Green
        Write-Host "⏳ Attente de 5 secondes pour que PostgreSQL soit prêt..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    } else {
        Write-Host "❌ Erreur lors de la création du conteneur" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "📊 Informations de connexion:" -ForegroundColor Cyan
Write-Host "   Host: localhost" -ForegroundColor White
Write-Host "   Port: 5432" -ForegroundColor White
Write-Host "   Database: darna_delices" -ForegroundColor White
Write-Host "   User: postgres" -ForegroundColor White
Write-Host "   Password: postgres" -ForegroundColor White
Write-Host ""
Write-Host "🔍 Vérification du statut..." -ForegroundColor Cyan
docker ps -f name=darna-postgres

Write-Host ""
Write-Host "✨ Prêt ! Vous pouvez maintenant:" -ForegroundColor Green
Write-Host "   1. Lancer les migrations: cd server; npx prisma migrate dev --name init" -ForegroundColor White
Write-Host "   2. Initialiser les données: cd server; npm run init-db" -ForegroundColor White
Write-Host "   3. Démarrer le serveur: cd server; npm run dev" -ForegroundColor White
