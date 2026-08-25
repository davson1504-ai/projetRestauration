# 🔧 Fix npm install - Node v24 sous Windows

Solutions complètes pour résoudre les erreurs `EBUSY` et `node-gyp rebuild failed` avec `better-sqlite3`.

---

## 🎯 Problèmes Rencontrés

1. ❌ **EBUSY: resource busy or locked** - Impossible de supprimer `node_modules`
2. ❌ **node-gyp rebuild failed** - Échec de compilation C++ pour `better-sqlite3`
3. ⚠️ **Node v24** est trop récent, pas de binaires précompilés pour certains packages

---

## ✅ Solution 1 : Script PowerShell Automatique (Recommandé)

### Exécution en 1 Commande

J'ai créé un script qui fait tout automatiquement.

**Ouvrir PowerShell** et exécuter :

```powershell
cd c:\Users\david\Documents\projetLight
.\fix-npm-install.ps1
```

### Ce que fait le script :

1. ✅ Arrête tous les processus Node.js en arrière-plan
2. ✅ Supprime `node_modules` (ou le renomme si bloqué)
3. ✅ Supprime `package-lock.json`
4. ✅ Nettoie le cache npm
5. ✅ Installe toutes les dépendances avec `better-sqlite3@11.7.0`
6. ✅ Vérifie que tout est installé correctement

### En cas d'erreur "Execution Policy"

Si PowerShell refuse d'exécuter le script :

```powershell
# Autoriser l'exécution des scripts (une seule fois)
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

# Puis réexécuter le script
.\fix-npm-install.ps1
```

---

## ✅ Solution 2 : Commandes Manuelles

Si vous préférez exécuter les commandes une par une :

### Étape 1 : Arrêter Node.js

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
```

### Étape 2 : Aller dans le Dossier Server

```powershell
cd c:\Users\david\Documents\projetLight\server
```

### Étape 3 : Supprimer node_modules

**Option A - Si pas bloqué** :
```powershell
Remove-Item -Path "node_modules" -Recurse -Force
```

**Option B - Si bloqué (EBUSY)** :
```powershell
# Renommer au lieu de supprimer
Rename-Item -Path "node_modules" -NewName "node_modules_old_backup"
```

### Étape 4 : Supprimer package-lock.json

```powershell
Remove-Item -Path "package-lock.json" -Force
```

### Étape 5 : Nettoyer le Cache

```powershell
npm cache clean --force
```

### Étape 6 : Installer

```powershell
npm install
```

### Étape 7 : Vérifier

```powershell
npm list better-sqlite3
npm list nodemailer
npm list twilio
```

---

## ✅ Solution 3 : Passer à Node.js 22 LTS (Recommandé pour Production)

Node v24 est une version "Current" (non-LTS). Node 22 LTS est plus stable et a des binaires précompilés pour tous les packages.

### Option A : Installer Node 22 Directement

1. Télécharger Node 22 LTS depuis https://nodejs.org
2. Installer (remplacera Node 24)
3. Vérifier : `node --version` (doit afficher v22.x.x)
4. Réinstaller les dépendances :
   ```powershell
   cd c:\Users\david\Documents\projetLight\server
   Remove-Item -Path "node_modules" -Recurse -Force
   npm install
   ```

### Option B : Installer NVM for Windows (Plus Flexible)

NVM permet de gérer plusieurs versions de Node.js.

**Installation** : Voir le guide complet dans `INSTALL_NVM_WINDOWS.md`

**Résumé rapide** :

```powershell
# 1. Télécharger NVM
# Aller sur https://github.com/coreybutler/nvm-windows/releases
# Télécharger nvm-setup.exe et installer

# 2. Fermer tous les terminaux et rouvrir PowerShell

# 3. Installer Node 22
nvm install 22

# 4. Utiliser Node 22
nvm use 22

# 5. Vérifier
node --version

# 6. Réinstaller les dépendances
cd c:\Users\david\Documents\projetLight\server
Remove-Item -Path "node_modules" -Recurse -Force
npm install
```

**Avantages de NVM** :
- ✅ Basculer facilement entre Node 22 et 24
- ✅ Tester votre app sur différentes versions
- ✅ Garder Node 24 pour d'autres projets

---

## 🆚 Comparaison des Solutions

| Solution | Temps | Difficulté | Recommandation |
|----------|-------|-----------|----------------|
| **Script PowerShell** | 2 min | ⭐☆☆☆☆ | ✅ Si vous voulez rester sur Node 24 |
| **Commandes Manuelles** | 5 min | ⭐⭐☆☆☆ | ✅ Si le script échoue |
| **Node 22 Direct** | 10 min | ⭐⭐☆☆☆ | ✅ Pour la production |
| **NVM + Node 22** | 15 min | ⭐⭐⭐☆☆ | ✅✅✅ **Meilleure solution long terme** |

---

## 🎯 Recommandation Finale

Pour ce projet **Darna Délices en production**, je recommande :

### 🥇 Option 1 : NVM + Node 22 LTS

**Pourquoi** :
- ✅ Node 22 est **LTS** (support jusqu'en avril 2027)
- ✅ Tous les packages ont des binaires précompilés
- ✅ Aucune compilation C++ nécessaire
- ✅ NVM permet de tester sur différentes versions
- ✅ Stabilité maximale pour la production

**Étapes** :
1. Installer NVM for Windows (voir `INSTALL_NVM_WINDOWS.md`)
2. `nvm install 22 && nvm use 22`
3. `npm install` dans le dossier server
4. Profiter ! 🎉

---

### 🥈 Option 2 : Script PowerShell (Si vous restez sur Node 24)

**Pourquoi** :
- ✅ Rapide (2 minutes)
- ✅ Automatique
- ⚠️ Node 24 n'est pas LTS

**Étapes** :
1. `.\fix-npm-install.ps1`
2. Attendre la fin
3. Tester avec `npm run dev`

---

## 📋 Séquence Complète (Solution Recommandée)

Voici la **séquence exacte** que je recommande :

```powershell
# ===== PARTIE 1 : INSTALLER NVM =====
# 1. Télécharger NVM for Windows
# URL: https://github.com/coreybutler/nvm-windows/releases
# Fichier: nvm-setup.exe
# Installer avec les paramètres par défaut

# 2. Fermer TOUS les terminaux PowerShell

# 3. Ouvrir un NOUVEAU PowerShell et vérifier
nvm version

# ===== PARTIE 2 : INSTALLER NODE 22 =====
# 4. Installer Node 22 LTS
nvm install 22

# 5. Utiliser Node 22
nvm use 22

# 6. Vérifier la version
node --version
# Doit afficher: v22.x.x

# ===== PARTIE 3 : NETTOYER ET RÉINSTALLER =====
# 7. Aller dans le dossier server
cd c:\Users\david\Documents\projetLight\server

# 8. Arrêter Node
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# 9. Supprimer node_modules (si bloqué, voir note ci-dessous)
Remove-Item -Path "node_modules" -Recurse -Force

# 10. Supprimer package-lock.json
Remove-Item -Path "package-lock.json" -Force

# 11. Nettoyer le cache npm
npm cache clean --force

# 12. Installer les dépendances
npm install

# ===== PARTIE 4 : VÉRIFIER =====
# 13. Lister les packages installés
npm list --depth=0

# 14. Vérifier better-sqlite3
npm list better-sqlite3

# 15. Tester le serveur
npm run init-db
npm run dev
```

### 📝 Note sur l'Étape 9

Si `Remove-Item` échoue avec **EBUSY** :

```powershell
# Alternative : Renommer au lieu de supprimer
Rename-Item -Path "node_modules" -NewName "node_modules_old_$(Get-Date -Format 'yyyyMMdd')"

# Puis continuer avec l'étape 10
```

---

## 🔍 Vérification Finale

Après l'installation, vérifier que tout fonctionne :

```powershell
# Node.js
node --version
# Attendu: v22.x.x (LTS) ou v24.x.x

# npm
npm --version
# Attendu: 10.x.x ou 11.x.x

# Better SQLite3
npm list better-sqlite3
# Attendu: better-sqlite3@11.7.0

# Nodemailer
npm list nodemailer
# Attendu: nodemailer@6.9.7

# Twilio
npm list twilio
# Attendu: twilio@4.19.0

# Démarrer le serveur
npm run dev
# Attendu: Server running on port 3000
```

---

## 🚨 Dépannage

### Le script PowerShell ne s'exécute pas

**Erreur** :
```
.\fix-npm-install.ps1 : Impossible de charger le fichier...
```

**Solution** :
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\fix-npm-install.ps1
```

---

### node_modules toujours bloqué (EBUSY)

**Solution 1** - Redémarrer l'ordinateur :
```powershell
Restart-Computer
```

**Solution 2** - Renommer au lieu de supprimer :
```powershell
Rename-Item -Path "node_modules" -NewName "node_modules_backup"
```

**Solution 3** - Utiliser un outil externe :
```powershell
# Installer rimraf
npm install -g rimraf

# Utiliser rimraf pour supprimer
rimraf node_modules
```

---

### better-sqlite3 échoue toujours

**Vérifier la version de Node** :
```powershell
node --version
```

**Si v24.x.x** → Passer à Node 22 LTS (voir ci-dessus)

**Si v22.x.x** → Essayer :
```powershell
# Forcer la réinstallation
npm install better-sqlite3@latest --force

# Ou compiler manuellement (nécessite VS Build Tools)
npm install --build-from-source better-sqlite3
```

---

### npm install très lent

**Solution** - Utiliser un miroir plus rapide :
```powershell
# Configurer le registre npm
npm config set registry https://registry.npmjs.org/

# Ou augmenter le timeout
npm config set fetch-timeout 600000
```

---

## 📞 Support

**Scripts créés** :
- `fix-npm-install.ps1` - Script automatique
- `INSTALL_NVM_WINDOWS.md` - Guide NVM complet
- `FIX_NPM_INSTALL.md` - Ce fichier

**Ressources** :
- Node.js : https://nodejs.org
- NVM for Windows : https://github.com/coreybutler/nvm-windows
- better-sqlite3 : https://github.com/WiseLibs/better-sqlite3

---

## ✅ Checklist de Résolution

- [ ] Processus Node arrêtés
- [ ] node_modules supprimé ou renommé
- [ ] package-lock.json supprimé
- [ ] Cache npm nettoyé
- [ ] (Optionnel) Node 22 LTS installé
- [ ] (Optionnel) NVM configuré
- [ ] `npm install` exécuté avec succès
- [ ] better-sqlite3 installé sans erreur
- [ ] nodemailer installé
- [ ] twilio installé
- [ ] `npm run dev` fonctionne

---

**Version** : 1.0  
**Date** : 2026  
**Système** : Windows 10/11  
**Node** : v24.19.0 ou v22.x.x (LTS recommandé)
