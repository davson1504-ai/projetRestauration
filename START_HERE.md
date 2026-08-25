# 🚀 COMMENCEZ ICI - Darna Délices v1.1.0

## 👋 Bienvenue !

Toutes les fonctionnalités demandées sont implémentées. Voici comment démarrer selon votre besoin.

---

## 🎯 Je suis... 

### 👨‍💻 Le Développeur (Installation Technique)

**Lisez :** [INSTALLATION_RAPIDE.md](./INSTALLATION_RAPIDE.md)  
**Puis :** [TEST_ADMIN_FEATURES.md](./TEST_ADMIN_FEATURES.md)  
**Référence :** [FONCTIONNALITES_ADMIN.md](./FONCTIONNALITES_ADMIN.md)

**Action rapide** :
```bash
cd server
npm install && copy .env.example .env && npm run init-db && npm run verify
npm run dev

# Nouveau terminal
cd ../client
npm install && npm run dev
```

---

### 👩‍💼 L'Administratrice du Restaurant (Guide Simple)

**Lisez :** [GUIDE_ADMIN_SIMPLE.md](./GUIDE_ADMIN_SIMPLE.md)

**Vous apprendrez à** :
- ✅ Ajouter des plats avec photos
- ✅ Gérer les horaires d'ouverture
- ✅ Programmer le menu du jour
- ✅ Gérer les commandes clients

**Accès** : http://localhost:5173/admin  
**Login** : `+212600000001` / `Admin123!`

---

### 🧪 Le Testeur QA (Validation Qualité)

**Lisez :** [TEST_ADMIN_FEATURES.md](./TEST_ADMIN_FEATURES.md)

**70+ tests à effectuer** :
1. Upload d'images plats
2. Configuration horaires
3. Badge ouvert/fermé dynamique
4. Images sur menu client
5. Tests d'erreurs

---

### 📊 Le Chef de Projet (Récapitulatif)

**Lisez :** [LIVRAISON_V1.1.md](./LIVRAISON_V1.1.md)

**Vous y trouverez** :
- ✅ Validation complète du cahier des charges
- ✅ Liste des fonctionnalités livrées
- ✅ Bonus non demandés
- ✅ Statistiques du projet
- ✅ Checklist de validation

---

## 📚 Tous les Documents Disponibles

| Fichier | Pour Qui | Contenu |
|---------|----------|---------|
| **START_HERE.md** | Tous | Ce fichier - Point d'entrée |
| **INSTALLATION_RAPIDE.md** | Développeurs | Installation en 5 min |
| **GUIDE_ADMIN_SIMPLE.md** | Administrateurs | Guide non-technique |
| **TEST_ADMIN_FEATURES.md** | QA/Testeurs | 70+ tests détaillés |
| **FONCTIONNALITES_ADMIN.md** | Développeurs | Doc technique complète |
| **LIVRAISON_V1.1.md** | Chefs de projet | Validation cahier charges |
| **RECAP_IMPLEMENTATION.md** | Développeurs | Récapitulatif technique |
| **README.md** | Tous | Vue d'ensemble projet |

---

## ⚡ Démarrage Express (2 minutes)

### Étape 1 : Installer
```bash
cd server
npm install
copy .env.example .env
npm run init-db
```

### Étape 2 : Vérifier
```bash
npm run verify
```

✅ Si tout est vert, passez à l'étape 3

### Étape 3 : Démarrer
```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm install
npm run dev
```

### Étape 4 : Tester
- Ouvrir http://localhost:5173/admin
- Login : `+212600000001` / `Admin123!`
- Cliquer sur "Plats" → "➕ Ajouter un plat"
- Tester l'upload d'image avec prévisualisation !

---

## 🎯 Nouvelles Fonctionnalités v1.1.0

### ✨ Gestion des Plats
- **Upload d'images** avec prévisualisation temps réel
- **Dropdown catégories** (7 options prédéfinies)
- **Toggle disponibilité** rapide (Masquer/Activer)
- **Modification** avec image existante pré-affichée

### ⚙️ Paramètres Dynamiques
- **Horaires** : Ouverture et fermeture configurables
- **Override statut** : Forcer Ouvert/Fermé manuellement
- **Devise** : DH, FCFA, €, $ (choix dans paramètres)
- **WhatsApp** : Numéro configurable
- **Commande min** : Montant minimum configurable

### 🟢 Badge Ouvert/Fermé
- **Affichage** : Header (desktop + mobile) + Page Home
- **Calcul auto** : Basé sur horaires + heure actuelle
- **Override** : Force ouvert/fermé si besoin
- **Refresh** : Automatique toutes les 60 secondes
- **Animation** : Effet ping quand ouvert

---

## 🆘 Problème ?

### "Je ne sais pas par où commencer"
→ Lisez **INSTALLATION_RAPIDE.md** (5 minutes)

### "Je suis administratrice, pas technique"
→ Lisez **GUIDE_ADMIN_SIMPLE.md** (10 minutes)

### "Je veux tester toutes les fonctionnalités"
→ Lisez **TEST_ADMIN_FEATURES.md** (70+ tests)

### "npm install ne fonctionne pas"
1. Vérifier Node.js 18+ installé : `node --version`
2. Supprimer `node_modules/` : `rm -r node_modules`
3. Réinstaller : `npm install`

### "Le serveur ne démarre pas"
```bash
cd server
npm run verify
```
→ Suivre les conseils affichés

### "Les images ne s'affichent pas"
1. Vérifier que `server/uploads/` existe
2. Vérifier la console navigateur (F12)
3. Voir **TEST_ADMIN_FEATURES.md** section "Résolution"

---

## 📞 Support

**Scripts utiles** :
```bash
cd server

npm run verify    # Vérifier configuration
npm run migrate   # Migrer base existante
npm run init-db   # Réinitialiser DB
```

**Logs** :
- Backend : Terminal où `npm run dev` tourne
- Frontend : Console navigateur (F12)

---

## ✅ Checklist Rapide

Avant de commencer, assurez-vous d'avoir :

- [ ] Node.js 18+ installé
- [ ] Les deux dossiers `server/` et `client/`
- [ ] Un éditeur de code (VS Code recommandé)
- [ ] Un terminal (PowerShell, cmd, Git Bash)

---

## 🎉 Prêt à Démarrer !

**Choisissez votre chemin ci-dessus** et commencez l'aventure Darna Délices !

Bonne chance ! 🍽️✨

---

**Version** : 1.1.0  
**Date** : 24 Août 2026  
**Statut** : ✅ Production Ready
