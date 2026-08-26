# ===== SETUP AUTOMATISÉ DARNA DÉLICES =====
# Script de configuration PostgreSQL + Prisma + Initialisation
# Exécuter en PowerShell

Write-Host ""
Write-Host "🏡 ═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   DARNA DÉLICES - Setup PostgreSQL + Prisma" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Couleurs
$ColorSuccess = "Green"
$ColorError = "Red"
$ColorWarning = "Yellow"
$ColorInfo = "Cyan"

# ===== FONCTION POUR VÉRIFIER LES COMMANDES =====
function Test-Command {
    param([string]$Command)
    $null = Get-Command $Command -ErrorAction SilentlyContinue
    return $?
}

# ===== ÉTAPE 1 : VÉRIFIER LES PRÉREQUIS =====
Write-Host "📋 ÉTAPE 1 : Vérification des prérequis..." -ForegroundColor $ColorInfo
Write-Host ""

# Vérifier Node.js
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Host "   ✅ Node.js $nodeVersion trouvé" -ForegroundColor $ColorSuccess
} else {
    Write-Host "   ❌ Node.js non installé !" -ForegroundColor $ColorError
    Write-Host "   Télécharger depuis https://nodejs.org" -ForegroundColor $ColorWarning
    exit 1
}

# Vérifier npm
if (Test-Command "npm") {
    $npmVersion = npm --version
    Write-Host "   ✅ npm $npmVersion trouvé" -ForegroundColor $ColorSuccess
} else {
    Write-Host "   ❌ npm non installé !" -ForegroundColor $ColorError
    exit 1
}

# Vérifier PostgreSQL
if (Test-Command "psql") {
    $psqlVersion = psql --version
    Write-Host "   ✅ PostgreSQL trouvé ($psqlVersion)" -ForegroundColor $ColorSuccess
} else {
    Write-Host "   ⚠️  PostgreSQL CLI (psql) non trouvé" -ForegroundColor $ColorWarning
    Write-Host "      Installer depuis https://www.postgresql.org/download/windows/" -ForegroundColor $ColorWarning
    Write-Host "      Ou utiliser Docker: docker run -d -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16" -ForegroundColor $ColorWarning
    Write-Host ""
}

Write-Host ""

# ===== ÉTAPE 2 : NETTOYER node_modules =====
Write-Host "🧹 ÉTAPE 2 : Nettoyage des dépendances anciennes..." -ForegroundColor $ColorInfo

if (Test-Path "node_modules") {
    Write-Host "   ⏳ Suppression de node_modules (peut prendre 1-2 min)..." -ForegroundColor $ColorWarning
    Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "   ✅ Ancien node_modules supprimé" -ForegroundColor $ColorSuccess
}

if (Test-Path "package-lock.json") {
    Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue
    Write-Host "   ✅ package-lock.json supprimé" -ForegroundColor $ColorSuccess
}

Write-Host ""

# ===== ÉTAPE 3 : INSTALLER LES DÉPENDANCES =====
Write-Host "📦 ÉTAPE 3 : Installation des dépendances npm..." -ForegroundColor $ColorInfo
Write-Host "   ⏳ npm install en cours..." -ForegroundColor $ColorWarning

$npmInstallOutput = npm install 2>&1
$npmExitCode = $LASTEXITCODE

if ($npmExitCode -eq 0) {
    Write-Host "   ✅ Dépendances installées avec succès" -ForegroundColor $ColorSuccess
} else {
    Write-Host "   ❌ Erreur lors de l'installation des dépendances" -ForegroundColor $ColorError
    Write-Host "   Sortie npm :" -ForegroundColor $ColorWarning
    Write-Host $npmInstallOutput -ForegroundColor Gray
    Write-Host ""
    Write-Host "   💡 Solutions :" -ForegroundColor $ColorWarning
    Write-Host "      1. Vérifier votre connexion Internet" -ForegroundColor Gray
    Write-Host "      2. Essayer: npm cache clean --force" -ForegroundColor Gray
    Write-Host "      3. Essayer: npm install --no-save" -ForegroundColor Gray
    exit 1
}

Write-Host ""

# ===== ÉTAPE 4 : VÉRIFIER LA CONNEXION DATABASE =====
Write-Host "🗄️  ÉTAPE 4 : Vérification de la connexion PostgreSQL..." -ForegroundColor $ColorInfo

# Extraire DATABASE_URL du .env
$envContent = Get-Content .env -ErrorAction SilentlyContinue
$databaseUrl = ($envContent | Select-String "DATABASE_URL" | ForEach-Object { $_.Line.Split("=")[1].Trim('"') }) -join ""

if (-not $databaseUrl) {
    Write-Host "   ❌ DATABASE_URL non configurée dans .env" -ForegroundColor $ColorError
    Write-Host "   Éditer .env et configurer : DATABASE_URL" -ForegroundColor $ColorWarning
    exit 1
}

Write-Host "   📍 Connexion : $databaseUrl" -ForegroundColor Gray

# Essayer une requête test
Write-Host "   ⏳ Test de connexion..." -ForegroundColor $ColorWarning
try {
    $testConnection = npx prisma db execute --stdin 2>&1 <<< "SELECT 1;"
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Connexion PostgreSQL établie" -ForegroundColor $ColorSuccess
    } else {
        Write-Host "   ⚠️  PostgreSQL ne répond pas" -ForegroundColor $ColorWarning
        Write-Host "   Assurez-vous que PostgreSQL est en cours d'exécution" -ForegroundColor $ColorWarning
    }
} catch {
    Write-Host "   ⚠️  Impossible de vérifier la connexion (PostgreSQL peut ne pas être prêt)" -ForegroundColor $ColorWarning
}

Write-Host ""

# ===== ÉTAPE 5 : GÉNÉRER LES MIGRATIONS PRISMA =====
Write-Host "📚 ÉTAPE 5 : Génération des migrations Prisma..." -ForegroundColor $ColorInfo
Write-Host "   ⏳ npx prisma migrate dev --name init en cours..." -ForegroundColor $ColorWarning
Write-Host "   (Cela peut prendre 30-60 secondes)" -ForegroundColor Gray

$migrationOutput = npx prisma migrate dev --name init 2>&1
$migrationExitCode = $LASTEXITCODE

if ($migrationExitCode -eq 0) {
    Write-Host "   ✅ Migrations Prisma générées et appliquées" -ForegroundColor $ColorSuccess
} else {
    Write-Host "   ❌ Erreur lors des migrations Prisma" -ForegroundColor $ColorError
    Write-Host "   Sortie Prisma :" -ForegroundColor $ColorWarning
    Write-Host $migrationOutput -ForegroundColor Gray
    Write-Host ""
    Write-Host "   🔧 Troubleshooting :" -ForegroundColor $ColorWarning
    Write-Host "      • Vérifier que PostgreSQL tourne : Get-Service | Where-Object { \$_.Name -like '*postgres*' }" -ForegroundColor Gray
    Write-Host "      • Vérifier DATABASE_URL dans .env" -ForegroundColor Gray
    Write-Host "      • Essayer : npx prisma db push" -ForegroundColor Gray
}

Write-Host ""

# ===== ÉTAPE 6 : INITIALISER LES DONNÉES =====
Write-Host "🌱 ÉTAPE 6 : Initialisation des données de démonstration..." -ForegroundColor $ColorInfo
Write-Host "   ⏳ npm run init-db en cours..." -ForegroundColor $ColorWarning

$initDbOutput = npm run init-db 2>&1
$initDbExitCode = $LASTEXITCODE

if ($initDbExitCode -eq 0) {
    Write-Host "   ✅ Données de démonstration créées" -ForegroundColor $ColorSuccess
    Write-Host ""
    Write-Host "   📝 Comptes de test créés :" -ForegroundColor $ColorInfo
    Write-Host "      Admin   : +212600000001 / Admin123!" -ForegroundColor Gray
    Write-Host "      Client  : +212600000002 / Client123!" -ForegroundColor Gray
} else {
    Write-Host "   ⚠️  Données de démonstration non initialisées" -ForegroundColor $ColorWarning
    Write-Host "   (Vous pouvez les créer manuellement plus tard avec : npm run init-db)" -ForegroundColor Gray
}

Write-Host ""

# ===== ÉTAPE 7 : AFFICHER LES PROCHAINES ÉTAPES =====
Write-Host "✨ ═══════════════════════════════════════════════════════════" -ForegroundColor $ColorSuccess
Write-Host "   SETUP TERMINÉ !" -ForegroundColor $ColorSuccess
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor $ColorSuccess
Write-Host ""

Write-Host "🚀 Prochaines étapes pour démarrer l'application :" -ForegroundColor $ColorInfo
Write-Host ""
Write-Host "   Terminal 1 (Backend) :" -ForegroundColor $ColorInfo
Write-Host "   $ npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "   Terminal 2 (Frontend) :" -ForegroundColor $ColorInfo
Write-Host "   $ cd ../client" -ForegroundColor Gray
Write-Host "   $ npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "   Ouvrir le navigateur :" -ForegroundColor $ColorInfo
Write-Host "   http://localhost:5173" -ForegroundColor Gray
Write-Host ""

Write-Host "📊 Outils Utiles :" -ForegroundColor $ColorInfo
Write-Host ""
Write-Host "   Voir la base de données (Prisma Studio) :" -ForegroundColor Gray
Write-Host "   $ npx prisma studio" -ForegroundColor Gray
Write-Host ""
Write-Host "   Vérifier la santé de l'API :" -ForegroundColor Gray
Write-Host "   $ curl http://localhost:3000/api/health" -ForegroundColor Gray
Write-Host ""
Write-Host "   Réinitialiser la base complètement :" -ForegroundColor Gray
Write-Host "   $ npx prisma migrate reset" -ForegroundColor Gray
Write-Host ""

Write-Host "📚 Documentation :" -ForegroundColor $ColorInfo
Write-Host "   • SETUP_POSTGRESQL.md - Guide de configuration" -ForegroundColor Gray
Write-Host "   • MIGRATION_POSTGRESQL.md - Guide complet de migration" -ForegroundColor Gray
Write-Host "   • MIGRATION_COMPLETE.md - Détails techniques" -ForegroundColor Gray
Write-Host ""

Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor $ColorSuccess
Write-Host ""
