# 📱 Guide Administrateur - Darna Délices

Guide simple pour gérer votre restaurant en ligne (expliqué comme à une personne non-technique).

---

## 🔑 Se Connecter

1. Ouvrir le site : http://localhost:5173
2. Cliquer sur **"Connexion"** (en haut à droite)
3. Entrer votre numéro : `+212600000001`
4. Entrer votre mot de passe : `Admin123!`
5. Cliquer sur **"Se connecter"**

→ Vous arrivez sur le tableau de bord admin

---

## 🍽️ Gérer Vos Plats

### Ajouter un Nouveau Plat

1. Cliquer sur **"Plats"** dans le menu à gauche
2. Cliquer sur le bouton **"➕ Ajouter un plat"**
3. Remplir le formulaire :
   
   **Nom** (obligatoire)  
   Exemple : `Couscous Royal`
   
   **Description**  
   Exemple : `Couscous traditionnel aux sept légumes avec agneau`
   
   **Prix en centimes** (obligatoire)  
   ⚠️ **Important** : Multiplier le prix par 100  
   - Pour 35 DH → Écrire `3500`
   - Pour 50 DH → Écrire `5000`
   - Le site affiche automatiquement la conversion en dessous
   
   **Catégorie**  
   Choisir dans la liste : Entrées, Soupes, Plats principaux, etc.
   
   **Image**  
   - Cliquer sur "Parcourir" ou "Choose File"
   - Sélectionner une belle photo de votre plat
   - ✨ L'image s'affiche immédiatement en prévisualisation !
   - Formats acceptés : JPG, PNG, WebP, GIF
   - Taille max : 5 MB

4. Cliquer sur **"Créer"**
5. ✅ Votre plat apparaît dans la liste !

### Modifier un Plat

1. Sur la carte du plat, cliquer sur **"✏️ Modifier"**
2. Changer ce que vous voulez (prix, description, image...)
3. L'image actuelle s'affiche en prévisualisation
4. Cliquer sur **"Modifier"**
5. ✅ Modifications enregistrées !

### Rendre un Plat Indisponible (Rupture de Stock)

1. Sur la carte du plat, cliquer sur **"👁️ Masquer"**
2. Le plat reste dans votre liste mais les clients ne le voient plus
3. Un badge rouge "Indisponible" apparaît
4. Pour le remettre : cliquer sur **"✅ Activer"**

### Supprimer un Plat

1. Sur la carte du plat, cliquer sur l'icône **🗑️**
2. Confirmer la suppression
3. ⚠️ Attention : c'est définitif !

---

## 📅 Programmer le Menu du Jour

1. Cliquer sur **"Planning"** dans le menu
2. Sélectionner une date dans le calendrier
3. Cliquer sur **"Ajouter un plat"**
4. Choisir le plat dans la liste
5. ✅ Le plat apparaît dans le menu du jour !

Les clients verront ces plats sur la page "Menu du Jour".

---

## ⚙️ Configurer Votre Restaurant

### Modifier les Horaires d'Ouverture

1. Cliquer sur **"Paramètres"** dans le menu
2. Section **🕒 Horaires** :
   - **Heure d'ouverture** : Exemple `09:00`
   - **Heure de fermeture** : Exemple `21:00`
3. Cliquer sur **"💾 Enregistrer"** (en bas de la page)

→ Le site calcule automatiquement si vous êtes ouvert ou fermé

### Forcer "Ouvert" ou "Fermé" Manuellement

**Pourquoi ?** Pour fermer exceptionnellement un jour férié, ou forcer "Ouvert" pendant un événement spécial.

1. Section **🎛️ Statut d'ouverture manuel** :
   - **⚙️ Automatique** : Le site calcule tout seul (normal)
   - **✅ Forcer Ouvert** : Toujours affiché "Ouvert" (même la nuit)
   - **❌ Forcer Fermé** : Toujours affiché "Fermé" (même pendant les horaires)

2. Cliquer sur le bouton de votre choix
3. Cliquer sur **"💾 Enregistrer"**

**💡 Conseil** : Laisser en "Automatique" normalement.

### Changer la Devise

1. Section **🚚 Livraison & Commandes** :
2. **Devise** : Choisir dans la liste
   - Dirham marocain (DH) ← Par défaut
   - Franc CFA (FCFA)
   - Euro (€)
   - Dollar ($)
3. Enregistrer

→ Tous les prix sur le site s'affichent avec cette devise

### Modifier le Numéro WhatsApp

1. Section **📱 Contact** :
2. **Numéro WhatsApp** : Entrer votre numéro
   - Format : `+212600000001` (avec +212)
3. Enregistrer

→ Les clients enverront leurs commandes sur ce numéro

### Changer le Montant Minimum de Commande

1. Section **🚚 Livraison & Commandes** :
2. **Commande minimum (centimes)** :
   - Pour 50 DH minimum → Écrire `5000`
   - Pour 100 DH minimum → Écrire `10000`
3. Enregistrer

→ Les clients ne peuvent pas commander en dessous de ce montant

---

## 📦 Gérer les Commandes

1. Cliquer sur **"Commandes"** dans le menu
2. Voir la liste de toutes les commandes
3. Pour chaque commande :
   - **Voir les détails** : Plats, quantités, adresse
   - **Changer le statut** : En attente → Confirmée → En préparation → Prête → Livrée
   - **Contacter le client** : Cliquer sur l'icône WhatsApp 💬

### Statuts des Commandes

- **En attente** : Nouvelle commande, pas encore vue
- **Confirmée** : Vous avez confirmé au client
- **En préparation** : Vous êtes en train de cuisiner
- **Prête** : Le plat est prêt, en attente de livraison
- **Livrée** : Commande livrée au client ✅
- **Annulée** : Commande annulée ❌

---

## 🟢 Badge "Ouvert / Fermé"

### Où s'Affiche-t-il ?

- **En haut du site** (à côté du logo) pour tous les visiteurs
- **Sur la page d'accueil** dans la section "Horaires"

### Comment ça Marche ?

**Mode Automatique** (par défaut) :
- Si l'heure actuelle est entre vos horaires → 🟢 **Ouvert**
- Sinon → 🔴 **Fermé**
- Le site vérifie toutes les minutes automatiquement

**Mode Manuel** :
- Vous pouvez forcer "Ouvert" ou "Fermé" dans Paramètres
- Utile pour les exceptions (vacances, événements)

---

## 💡 Conseils et Astuces

### 📸 Photos de Plats
- Prenez des photos bien éclairées
- Cadrez bien le plat (pas trop loin)
- Évitez les photos floues
- Format portrait ou carré = mieux que paysage

### 💰 Prix
- **Toujours en centimes** : Multiplier par 100
- 25 DH = `2500` centimes
- 45.50 DH = `4550` centimes

### 📱 Numéro WhatsApp
- Toujours avec l'indicatif : `+212` pour le Maroc
- Vérifier que c'est bien votre numéro professionnel

### ⏰ Horaires
- Mettre vos vrais horaires
- Si vous fermez entre midi et 14h : Créer 2 "restaurants" (pas encore possible, laisser ouvert)
- Penser à activer le mode "Fermé" les jours de congé

### 📦 Commandes
- Répondre rapidement sur WhatsApp
- Changer le statut au fur et à mesure
- Le client voit le statut de sa commande

---

## 🆘 Problèmes Fréquents

### "Mon image ne s'affiche pas"
- ✅ Vérifier la taille (max 5 MB)
- ✅ Vérifier le format (JPG, PNG, WebP, GIF)
- ✅ Essayer avec une autre photo

### "Le prix ne s'affiche pas bien"
- ✅ Multiplier par 100 (35 DH = 3500)
- ✅ Pas de virgule, pas de point
- ✅ Juste le nombre : 3500

### "Le badge reste bloqué sur Ouvert/Fermé"
- ✅ Aller dans Paramètres
- ✅ Section "Statut d'ouverture manuel"
- ✅ Cliquer sur "⚙️ Automatique"
- ✅ Enregistrer

### "Je ne reçois pas les commandes WhatsApp"
- ✅ Vérifier votre numéro dans Paramètres
- ✅ Format : +212XXXXXXXXX (avec +)
- ✅ Vérifier que WhatsApp est installé sur votre téléphone

---

## 📞 Aide Rapide

### Identifiants par Défaut
- **Téléphone** : `+212600000001`
- **Mot de passe** : `Admin123!`

⚠️ **Pensez à changer le mot de passe !**

### URL du Site
- **En développement** : http://localhost:5173
- **En production** : (votre domaine)

### Déconnexion
- Cliquer sur "Déconnexion" en haut à droite

---

## ✅ Liste de Contrôle Quotidienne

Chaque matin :
- [ ] Vérifier les nouvelles commandes
- [ ] Programmer le menu du jour si besoin
- [ ] Vérifier les stocks et désactiver les plats indisponibles

Chaque soir :
- [ ] Marquer les commandes livrées
- [ ] Réactiver les plats pour demain

Une fois par semaine :
- [ ] Ajouter de nouveaux plats si nouvelle recette
- [ ] Mettre à jour les photos si besoin
- [ ] Vérifier les paramètres (prix, horaires)

---

**🎉 Bravo ! Vous savez maintenant gérer votre restaurant en ligne !**

Pour des questions techniques, demandez au développeur qui a installé le système.

---

**Version simplifiée** pour administrateurs non-techniques  
**Darna Délices** - Plateforme de Commande en Ligne  
**Support** : Votre équipe technique
