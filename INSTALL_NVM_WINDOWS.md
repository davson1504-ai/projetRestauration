# 🔧 Installation de NVM pour Windows

Guide d'installation de NVM (Node Version Manager) pour gérer facilement plusieurs versions de Node.js sous Windows.

---

## 📋 Pourquoi NVM ?

NVM permet de :
- ✅ Installer et utiliser plusieurs versions de Node.js
- ✅ Basculer facilement entre les versions
- ✅ Éviter les problèmes de compatibilité avec les packages natifs
- ✅ Tester votre application sur différentes versions de Node

---

## 🚀 Installation de NVM for Windows

### Étape 1 : Télécharger NVM

1. Aller sur https://github.com/coreybutler/nvm-windows/releases
2. Télécharger **nvm-setup.exe** (dernière version)
3. Exécuter l'installateur

### Étape 2 : Installer NVM

1. Suivre les instructions de l'installateur
2. Accepter les paramètres par défaut
3. **Important** : Fermer tous les terminaux/PowerShell ouverts après l'installation

### Étape 3 : Vérifier l'Installation

Ouvrir un **nouveau** PowerShell et exécuter :

```powershell
nvm version
```

**Résultat attendu** :
```
1.1.12
```

---

## 📦 Installation de Node.js 22 LTS avec NVM

### Lister les Versions Disponibles

```powershell
nvm list available
```

Vous verrez une liste comme :
```
|   CURRENT    |     LTS      |  OLD STABLE  | OLD UNSTABLE |
|--------------|--------------|--------------|--------------|
|    24.19.0   |   22.13.0    |   0.12.18    |   0.11.16    |
|    24.18.0   |   22.12.0    |   0.12.17    |   0.11.15    |
```

### Installer Node.js 22 LTS

```powershell
# Installer la dernière version LTS (22.x)
nvm install 22

# Utiliser cette version
nvm use 22

# Vérifier la version active
node --version
```

**Résultat attendu** :
```
v22.13.0
```

---

## 🔄 Basculer entre les Versions

### Lister les Versions Installées

```powershell
nvm list
```

Exemple de sortie :
```
    24.19.0
  * 22.13.0 (Currently using 64-bit executable)
```

### Changer de Version

```powershell
# Utiliser Node 22
nvm use 22

# Utiliser Node 24
nvm use 24

# Utiliser une version spécifique
nvm use 22.13.0
```

### Définir une Version par Défaut

NVM for Windows n'a pas de commande `default` comme sur Linux/Mac, mais vous pouvez :

1. Créer un fichier `.nvmrc` dans votre projet :
   ```
   22.13.0
   ```

2. Ou utiliser `nvm use 22` au démarrage de votre session

---

## 🛠️ Réinstallation après Passage à Node 22

Après avoir installé Node 22, **réinstaller les dépendances** :

```powershell
# Aller dans le dossier server
cd c:\Users\david\Documents\projetLight\server

# Arrêter les processus Node
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Supprimer node_modules
Remove-Item -Path "node_modules" -Recurse -Force

# Supprimer package-lock.json
Remove-Item -Path "package-lock.json" -Force

# Réinstaller
npm install
```

---

## ✅ Avantages de Node 22 LTS

### Support à Long Terme
- ✅ **LTS jusqu'en avril 2027**
- ✅ Mises à jour de sécurité garanties
- ✅ Stabilité pour la production

### Compatibilité
- ✅ **better-sqlite3** : Binaires précompilés disponibles
- ✅ **bcrypt** : Fonctionne sans problème
- ✅ **Twilio** : Pleinement compatible
- ✅ **Nodemailer** : Aucun problème

### Performance
- 🚀 Jusqu'à 30% plus rapide que Node 18
- 🚀 Meilleure gestion de la mémoire
- 🚀 Support complet des ES Modules

---

## 🆚 Node 24 vs Node 22 LTS

### Node 24 (Current)
- ⚠️ **Non-LTS** (support jusqu'à fin 2026)
- ⚠️ Pas tous les packages natifs ont des binaires précompilés
- ⚠️ Peut nécessiter Visual Studio Build Tools
- ✅ Dernières fonctionnalités JavaScript

### Node 22 LTS (Recommandé)
- ✅ **LTS** (support jusqu'en avril 2027)
- ✅ Tous les packages majeurs ont des binaires
- ✅ Pas besoin de compiler (dans la plupart des cas)
- ✅ Stabilité éprouvée pour la production

**Recommandation** : Utiliser Node 22 LTS pour ce projet.

---

## 🔍 Vérification de l'Installation

Après installation de Node 22 et `npm install`, vérifier :

```powershell
# Version de Node
node --version
# Devrait afficher: v22.x.x

# Version de npm
npm --version
# Devrait afficher: 10.x.x

# Lister les packages installés
npm list --depth=0

# Vérifier better-sqlite3 spécifiquement
npm list better-sqlite3
```

**Sortie attendue** :
```
darna-delices-server@1.0.0 c:\Users\david\Documents\projetLight\server
└── better-sqlite3@11.7.0
```

---

## 🚨 Problèmes Courants

### NVM ne fonctionne pas après installation

**Solution** :
1. Fermer **tous** les terminaux PowerShell/CMD
2. Ouvrir un **nouveau** PowerShell **en tant qu'administrateur**
3. Réessayer `nvm version`

---

### "nvm: command not found"

**Solution** :
1. Vérifier que NVM est installé :
   - Aller dans `C:\Users\david\AppData\Roaming\nvm`
   - Le fichier `nvm.exe` devrait exister

2. Vérifier les variables d'environnement :
   - Panneau de configuration → Système → Variables d'environnement
   - `Path` devrait contenir : `C:\Users\david\AppData\Roaming\nvm`

3. Redémarrer l'ordinateur si nécessaire

---

### "node: command not found" après `nvm use`

**Solution** :
```powershell
# Exécuter en tant qu'administrateur
nvm use 22
```

---

### Permission denied lors de `npm install`

**Solution** :
```powershell
# Exécuter PowerShell en tant qu'administrateur
# Puis ré-exécuter npm install
```

---

## 📊 Commandes NVM Utiles

```powershell
# Lister toutes les versions disponibles sur nodejs.org
nvm list available

# Lister les versions installées localement
nvm list

# Installer une version spécifique
nvm install 22.13.0

# Installer la dernière version LTS
nvm install lts

# Utiliser une version
nvm use 22

# Désinstaller une version
nvm uninstall 24

# Afficher la version active
nvm current

# Version de NVM
nvm version
```

---

## 🎯 Workflow Recommandé pour ce Projet

1. **Installer NVM for Windows**
   ```powershell
   # Télécharger depuis GitHub et installer
   ```

2. **Installer Node 22 LTS**
   ```powershell
   nvm install 22
   nvm use 22
   ```

3. **Vérifier la version**
   ```powershell
   node --version  # v22.x.x
   ```

4. **Réinstaller les dépendances**
   ```powershell
   cd c:\Users\david\Documents\projetLight\server
   Remove-Item -Path "node_modules" -Recurse -Force
   Remove-Item -Path "package-lock.json" -Force
   npm install
   ```

5. **Tester**
   ```powershell
   npm run init-db
   npm run dev
   ```

---

## 📞 Support

**NVM for Windows** : https://github.com/coreybutler/nvm-windows  
**Node.js Downloads** : https://nodejs.org/en/download/  
**Documentation NVM** : https://github.com/coreybutler/nvm-windows/wiki

---

## ✅ Checklist d'Installation

- [ ] NVM for Windows téléchargé
- [ ] NVM installé (vérifier avec `nvm version`)
- [ ] Tous les terminaux fermés et rouverts
- [ ] Node 22 LTS installé (`nvm install 22`)
- [ ] Node 22 activé (`nvm use 22`)
- [ ] Version vérifiée (`node --version` = v22.x.x)
- [ ] node_modules supprimé
- [ ] package-lock.json supprimé
- [ ] `npm install` réexécuté avec succès
- [ ] better-sqlite3 installé sans erreur
- [ ] Serveur démarre sans problème (`npm run dev`)

---

**Version** : 1.0  
**Date** : 2026  
**Compatibilité** : Windows 10/11, PowerShell 5.1+
