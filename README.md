# Projet Light

Projet Light est une application de restauration encore en développement. Elle comprend une interface client, un panier et un parcours de commande, ainsi qu'un back-office de gestion des plats, menus, commandes et paramètres.

PostgreSQL avec Prisma constitue l'architecture de données cible. Une phase de réparation de l'intégration frontend/API/Prisma est en cours : le dépôt n'est pas encore considéré comme prêt pour la production.

## Stack

- Frontend : React 18, React Router, Vite, Tailwind CSS et Axios
- Backend : Node.js, Express et API REST
- Données : PostgreSQL et Prisma ORM
- Sécurité : JWT, bcrypt, Helmet et limitation de débit
- Intégrations : Nodemailer et Twilio/WhatsApp
- Gestionnaire de paquets : npm

## Installation

Prérequis : Node.js, npm et une instance PostgreSQL accessible.

```bash
npm run install:all
```

Une installation séparée reste possible :

```bash
npm install
cd client && npm install
cd ../server && npm install
```

Copier ensuite `server/.env.example` vers `server/.env` et renseigner les variables nécessaires. Le fichier `.env` ne doit jamais être commité.

## Frontend

Le frontend se trouve dans `client/`. Vite écoute par défaut sur `http://localhost:5173` et redirige `/api` et `/uploads` vers le backend local.

```bash
npm run dev:client
```

## Backend

Le serveur se trouve dans `server/` et écoute par défaut sur `http://localhost:3000`.

```bash
npm run dev:server
```

## PostgreSQL

Le schéma de référence est `server/prisma/schema.prisma`. Les migrations sont dans `server/prisma/migrations/`.

```bash
cd server
npx prisma validate
```

Pour initialiser les données de développement, uniquement sur une base locale prévue à cet effet :

```bash
cd server
npm run init-db
```

Ne pas lancer de migration destructive ni de seed contre une base contenant des données à préserver.

## Variables d'environnement requises

- `PORT`
- `DATABASE_URL`
- `JWT_SECRET`
- `NODE_ENV`
- `CLIENT_URL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `EMAIL_FROM`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_NUMBER`
- `BASE_URL`
- `FRONTEND_URL`

## Commandes de développement

Depuis la racine :

```bash
npm run dev:client
npm run dev:server
npm run build
npm start
```

Depuis `server/` :

```bash
npm run dev
npm run prisma:migrate
npm run prisma:studio
npm run init-db
```

`prisma:migrate` modifie la base et ne doit être exécuté que volontairement sur l'environnement approprié.

## Build

```bash
npm run build
```

Le build frontend est généré dans `client/dist/`. En production, Express sait servir ce dossier lorsque `NODE_ENV=production`.

## Structure du projet

```text
projetLight/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
├── server/
│   ├── database/
│   ├── middleware/
│   ├── prisma/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── utils/
│   └── server.js
├── maquette/
├── package.json
└── README.md
```

`maquette/` contient les références visuelles du back-office et doit être conservé pour la future phase UI/UX.

## État actuel

- Le redesign du back-office est sauvegardé dans Git.
- Le frontend compile avec Vite.
- PostgreSQL/Prisma est l'unique architecture DB cible ; l'ancien héritage SQLite a été retiré.
- Le contrat entre certaines pages frontend, les services API et Prisma doit encore être réparé.
- L'authentification et les autorisations doivent être vérifiées de bout en bout.
- Aucun test automatisé, script de lint ou typecheck n'est actuellement déclaré.
- Aucun déploiement ou environnement Vercel ne constitue une référence.
- Le projet n'est pas prêt pour la production.

La prochaine phase recommandée est la réparation de l'intégration PostgreSQL/Prisma, de l'authentification et du contrat API frontend/backend. Une passe UI/UX complète avec Impeccable pourra être menée après stabilisation fonctionnelle.
