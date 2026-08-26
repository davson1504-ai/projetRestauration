# ✅ CHECKLIST TESTS AVANT DÉPLOIEMENT

**Date:** 24 Août 2026  
**Serveurs:** ✅ Lancés (Frontend: 5173, Backend: 3000)  
**Status:** 🚀 Prêt pour tests  

---

## 🧪 TESTS CLIENT (Interface Utilisateur)

### Test 1: Accueil & Navigation
- [ ] Accès http://localhost:5173
- [ ] Page accueil charge correctement
- [ ] Logo + Navigation visible
- [ ] Responsive sur mobile (DevTools)
- [ ] CTA "Commander Maintenant" visible

### Test 2: Inscription Client
- [ ] Aller à /register
- [ ] Remplir formulaire avec:
  - Phone: +212600000002
  - Password: Client@123
  - FirstName: Jean
  - LastName: Dupont
  - Address: Casablanca
- [ ] Cliquer "S'inscrire"
- [ ] Recevoir confirmation
- [ ] Message succès affiché

### Test 3: Connexion Client
- [ ] Aller à /login
- [ ] Entrer +212600000002 / Client@123
- [ ] Cliquer "Se connecter"
- [ ] Redirection vers /menu-du-jour
- [ ] Utilisateur authentifié (token JWT en localStorage)

### Test 4: Menu du Jour
- [ ] Page /menu-du-jour charge
- [ ] Affiche UNIQUEMENT plats du planning (si existe)
- [ ] Sinon: message "Aucun plat prévu"
- [ ] Bouton "Ajouter au panier" fonctionne
- [ ] Panier se met à jour

### Test 5: Panier & Checkout
- [ ] Ajouter 2-3 plats au panier
- [ ] Quantités modifiables
- [ ] Prix total correct
- [ ] Aller à /commander
- [ ] Entrer adresse livraison
- [ ] Choisir Livraison ou Pickup
- [ ] Cliquer "Valider Commande"
- [ ] Recevoir numéro commande

### Test 6: Mes Commandes
- [ ] Aller à /mes-commandes
- [ ] Voir commande créée
- [ ] Affiche statut (En attente, etc)
- [ ] Cliquer pour voir détails
- [ ] Information complète visible

### Test 7: Déconnexion
- [ ] Cliquer "Déconnexion"
- [ ] Retour page login
- [ ] Token supprimé du localStorage

---

## 🛡️ TESTS ADMIN (Interface Gestion)

### Test 8: Connexion Admin
- [ ] Aller à /login
- [ ] Entrer +212600000001 / Admin@123
- [ ] Cliquer "Se connecter"
- [ ] **Redirection vers /admin** (pas /menu-du-jour)
- [ ] Dashboard admin visible

### Test 9: Dashboard Admin
- [ ] 5 cartes: Commandes, Revenus, Clients, Tâches, Status
- [ ] Chiffres corrects (au moins 0 si aucun)
- [ ] Tableau commandes récentes
- [ ] Tâches urgentes affichées

### Test 10: Gestion des Plats
- [ ] Aller à /admin/plats
- [ ] **Vue Grille visible** (cards)
- [ ] Toggle Vue/Grille → Vue/List
- [ ] Recherche fonctionne
- [ ] Filtres catégorie fonctionne
- [ ] Cliquer "✏️ Éditer" → Modal s'ouvre
- [ ] Modifier un champ
- [ ] Cliquer "Enregistrer"
- [ ] Modification persiste (reload page)
- [ ] Cliquer "➕ Nouveau Plat" → Modal création
- [ ] Créer nouveau plat avec:
  - Nom, Description, Prix
  - Upload image (drag & drop)
- [ ] Plat apparaît dans liste

### Test 11: Menu Planning
- [ ] Aller à /admin/menu-planning
- [ ] Sélecteur date visible
- [ ] Cliquer "Aujourd'hui" → Date du jour
- [ ] Cliquer "➕ Ajouter un plat"
- [ ] Modal affiche plats disponibles
- [ ] Ajouter 2-3 plats
- [ ] Plats apparaissent dans "Menu du jour"
- [ ] Cliquer ❌ pour retirer plat
- [ ] Plat retiré

### Test 12: Gestion des Commandes
- [ ] Aller à /admin/commandes
- [ ] **Table visible** avec colonnes:
  - # Commande, Client, Montant, Plats, Statut, Date, Actions
- [ ] Onglets statut: Toutes (X), En attente (Y), etc
- [ ] Comptes corrects
- [ ] Cliquer onglet "En attente" → Filtre marche
- [ ] Cliquer 👁️ sur commande → Modal s'ouvre
- [ ] Modal affiche:
  - ID commande
  - Client (nom + phone)
  - Adresse livraison
  - Tous articles avec quantités
  - Pricing breakdown
  - Statut dropdown
- [ ] Changer statut dans dropdown → Mise à jour
- [ ] Cliquer 💬 "Envoyer WhatsApp" → WhatsApp Web ouvre
- [ ] Checkbox pour sélection en masse
- [ ] "X commandes sélectionnées" s'affiche
- [ ] Changer statut en masse

### Test 13: Paramètres Boutique
- [ ] Aller à /admin/parametres
- [ ] **4 onglets visibles**: Général, Notifications, Commandes, Services
- [ ] Onglet **Général**:
  - Champs: Nom, Téléphone, Description, Logo, Horaires
  - Modifier un champ
  - Cliquer "Enregistrer"
  - Modification persiste
- [ ] Onglet **Notifications**:
  - Email toggle (activé/désactivé)
  - Si activé: Host, Port, User, Password, Test button
  - WhatsApp toggle
  - Si activé: Account, Token, Phone, Test button
- [ ] Onglet **Commandes**:
  - Montant minimum, Temps prép, Message client
- [ ] Onglet **Services de livraison**:
  - Checkboxes: Livraison, Pickup
  - Frais livraison, Rayon d'action

---

## 🔐 TESTS SÉCURITÉ

### Test 14: Authentication JWT
- [ ] Connexion crée JWT token
- [ ] Token en localStorage
- [ ] Token inclus dans headers Authorization: Bearer <token>
- [ ] Routes protégées nécessitent token
- [ ] Token expiré retourne 401

### Test 15: Rate Limiting
- [ ] Cliquer login 15 fois rapidement
- [ ] Message: "Trop de tentatives, réessayez plus tard"
- [ ] Refus après 10 tentatives / 15 min

### Test 16: CORS
- [ ] Frontend communique avec backend ✅
- [ ] Pas de CORS errors en console
- [ ] Autres origins bloqués (si testé)

### Test 17: Admin Authorization
- [ ] Client essaie /admin → Redirection
- [ ] Admin accède /admin ✅
- [ ] Non-admin ne peut pas accéder /api/admin/* (401/403)

### Test 18: Input Validation
- [ ] Inscription avec phone invalide → Erreur
- [ ] Inscription avec password faible → Erreur
- [ ] Date invalide en menu planning → Erreur

---

## 📱 TESTS RESPONSIVITÉ

### Test 19: Mobile (375px)
- [ ] DevTools → iPhone view
- [ ] Layout responsive ✅
- [ ] Boutons cliquables
- [ ] Navigation accessible
- [ ] Pas de horizontal scroll

### Test 20: Tablet (768px)
- [ ] DevTools → iPad view
- [ ] Tables affichées correctement
- [ ] Modals centrées
- [ ] Touch-friendly

### Test 21: Desktop (1920px)
- [ ] Vue complète optimale ✅
- [ ] Tous éléments visibles
- [ ] Pas trop d'espace blanc

---

## 🔄 TESTS API

### Test 22: GET /api/dishes
- [ ] Retourne 200 OK
- [ ] Tableau de plats
- [ ] Champs: id, name, price_cents, image_path

### Test 23: GET /api/admin/orders
- [ ] Token JWT requis
- [ ] Admin: Retourne 200
- [ ] Non-admin: Retourne 403
- [ ] Tableau complet commandes

### Test 24: POST /api/orders
- [ ] Crée commande
- [ ] Retourne 201 + ID
- [ ] Commande persiste en base

### Test 25: PATCH /api/admin/orders/:id/status
- [ ] Change statut commande
- [ ] Retourne 200 OK
- [ ] Nouveau statut en base

---

## 📊 TESTS DONNÉES

### Test 26: Test Data
- [ ] 12 commandes en base
- [ ] Plats disponibles pour menu
- [ ] Clients créés ✅

### Test 27: Persistence
- [ ] Créer plat → Reload page → Plat toujours là
- [ ] Passer commande → Reload page → Commande toujours là
- [ ] Changer statut → Reload page → Statut persisté

---

## 🌍 TESTS INTÉGRATION

### Test 28: Full Workflow Client
```
1. Register nouveau client
2. Login
3. Consulter menu du jour
4. Ajouter plats au panier
5. Passer commande
6. Voir commande dans "Mes commandes"
7. Logout
✅ Tout fonctionne
```

### Test 29: Full Workflow Admin
```
1. Login admin
2. Aller dashboard
3. Créer nouveau plat
4. Ajouter plat au menu du jour
5. Voir commande client dans tableau
6. Changer statut commande
7. Logout
✅ Tout fonctionne
```

### Test 30: Interaction Client-Admin
```
1. Client: Passe commande
2. Admin: Voit commande en temps réel
3. Admin: Change statut en "En préparation"
4. Client: Rafraîchi → Voit nouveau statut
✅ Synchronization works
```

---

## 🐛 VÉRIFICATION LOGS

### Test 31: Console Browser
- [ ] Pas d'erreurs rouges (errors)
- [ ] Warnings acceptables seulement
- [ ] Network tab: Pas de 404/500

### Test 32: Logs Serveur
- [ ] Backend logs sans erreur
- [ ] Rate limiting logs (optionnel)
- [ ] JWT validation logs (optionnel)

---

## ✅ FINAL CHECKLIST

- [ ] Tous tests 1-32 passés
- [ ] Aucune erreur console
- [ ] Tous endpoints répondent
- [ ] Responsive sur tous écrans
- [ ] Admin features fonctionnent
- [ ] Client workflow complet
- [ ] Sécurité validée
- [ ] Persistence OK
- [ ] Données test OK

---

## 📝 NOTES ISSUES TROUVÉES

(À remplir pendant les tests)

**Issue 1:**
```
Description:
Statut:
Fix:
```

**Issue 2:**
```
Description:
Statut:
Fix:
```

---

## 🚀 RÉSULTAT FINAL

**Date:** _______________  
**Testeur:** _______________  

- [ ] ✅ TOUS TESTS PASSÉS → Prêt Git Push
- [ ] ⚠️ ISSUES TROUVÉES → Corrections nécessaires
- [ ] ❌ BLOCKERS → Ne pas pusher

**Signature:** _______________

---

## 📊 STATISTIQUES TESTS

```
Total Tests: 32
Catégories:
  ├─ Client Features: 8
  ├─ Admin Features: 6
  ├─ Security: 5
  ├─ API: 4
  ├─ Responsivité: 3
  ├─ Data: 2
  └─ Integration: 3
  └─ Logs: 2

Estimé Total: 1-2 heures
```

---

**Une fois tous tests ✅ → Git Commit & Push → Prêt Déploiement**
