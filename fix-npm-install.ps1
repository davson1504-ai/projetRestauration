# Script de correction pour npm install sous Windows avec Node v24
# Auteur: Kiro
# Date: 2026

Write-Host "🔧 Correction du problème npm install sous Windows" -ForegroundColor Cyan
Write-Host ""

# Étape 1: Arrêter tous les processus Node
Write-Host "1️⃣ Arrêt des processus Node.js..." -ForegroundColor Yellow
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $nodeProcesses | Stop-Process -Force
    Write-Host "   ✅ $($nodeProcesses.Count) processus Node arrêté(s)" -ForegroundColor Green
    Start-Sleep -Seconds 2
} else {
    Write-Host "   ℹ️  Aucun processus Node en cours" -ForegroundColor Gray
}

# Étape 2: Aller dans le dossier server
Write-Host ""
Write-Host "2️⃣ Navigation vers le dossier server..." -ForegroundColor Yellow
Set-Location -Path "c:\Users\david\Documents\projetLight\server"
Write-Host "   ✅ Dossier actuel: $(Get-Location)" -ForegroundColor Green

# Étape 3: Supprimer node_modules
Write-Host ""
Write-Host "3️⃣ Suppression de node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    try {
        Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction Stop
        Write-Host "   ✅ node_modules supprimé" -ForegroundColor Green
    } catch {
        Write-Host "   ⚠️  Impossible de supprimer node_modules: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "   💡 Essai de renommer le dossier..." -ForegroundColor Yellow
        $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
        Rename-Item -Path "node_modules" -NewName "node_modules_old_$timestamp" -Force
        Write-Host "   ✅ node_modules renommé en node_modules_old_$timestamp" -ForegroundColor Green
    }
} else {
    Write-Host "   ℹ️  node_modules n'existe pas" -ForegroundColor Gray
}

# Étape 4: Supprimer package-lock.json
Write-Host ""
Write-Host "4️⃣ Suppression de package-lock.json..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") {
    Remove-Item -Path "package-lock.json" -Force
    Write-Host "   ✅ package-lock.json supprimé" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  package-lock.json n'existe pas" -ForegroundColor Gray
}

# Étape 5: Nettoyer le cache npm
Write-Host ""
Write-Host "5️⃣ Nettoyage du cache npm..." -ForegroundColor Yellow
npm cache clean --force 2>&1 | Out-Null
Write-Host "   ✅ Cache npm nettoyé" -ForegroundColor Green

# Étape 6: Installer les dépendances
Write-Host ""
Write-Host "6️⃣ Installation des dépendances (cela peut prendre quelques minutes)..." -ForegroundColor Yellow
Write-Host "   📦 npm install en cours..." -ForegroundColor Cyan
Write-Host ""

$installOutput = npm install 2>&1
$exitCode = $LASTEXITCODE

if ($exitCode -eq 0) {
    Write-Host ""
    Write-Host "   ✅ Installation réussie!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "   ❌ Échec de l'installation" -ForegroundColor Red
    Write-Host ""
    Write-Host "📋 Sortie npm:" -ForegroundColor Yellow
    Write-Host $installOutput -ForegroundColor Gray
    Write-Host ""
    Write-Host "💡 Solutions alternatives:" -ForegroundColor Yellow
    Write-Host "   1. Installer Node.js 22 LTS depuis https://nodejs.org" -ForegroundColor Cyan
    Write-Host "   2. Ou installer NVM for Windows depuis https://github.com/coreybutler/nvm-windows" -ForegroundColor Cyan
    exit 1
}

# Étape 7: Vérifier better-sqlite3
Write-Host ""
Write-Host "7️⃣ Vérification de better-sqlite3..." -ForegroundColor Yellow
$sqliteVersion = npm list better-sqlite3 2>&1 | Select-String "better-sqlite3@"
if ($sqliteVersion) {
    Write-Host "   ✅ $sqliteVersion" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  better-sqlite3 non trouvé dans node_modules" -ForegroundColor Red
}

# Étape 8: Vérifier nodemailer et twilio
Write-Host ""
Write-Host "8️⃣ Vérification des packages de notification..." -ForegroundColor Yellow
$nodemailerVersion = npm list nodemailer 2>&1 | Select-String "nodemailer@"
$twilioVersion = npm list twilio 2>&1 | Select-String "twilio@"
if ($nodemailerVersion) {
    Write-Host "   ✅ $nodemailerVersion" -ForegroundColor Green
}
if ($twilioVersion) {
    Write-Host "   ✅ $twilioVersion" -ForegroundColor Green
}

# Résumé
Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "✨ Installation terminée avec succès!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Prochaines étapes:" -ForegroundColor Yellow
Write-Host "   1. Copier .env.example vers .env" -ForegroundColor White
Write-Host "      copy .env.example .env" -ForegroundColor Gray
Write-Host ""
Write-Host "   2. Configurer les variables d'environnement dans .env" -ForegroundColor White
Write-Host "      (Voir CONFIGURATION_NOTIFICATIONS.md)" -ForegroundColor Gray
Write-Host ""
Write-Host "   3. Initialiser la base de données" -ForegroundColor White
Write-Host "      npm run init-db" -ForegroundColor Gray
Write-Host ""
Write-Host "   4. Démarrer le serveur" -ForegroundColor White
Write-Host "      npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "=" * 60 -ForegroundColor Cyan
