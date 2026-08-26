import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Gérer les erreurs de déconnexion gracieuse
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default prisma;
