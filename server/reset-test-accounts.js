/**
 * Script pour réinitialiser les comptes de test
 * Crée les comptes Admin et Client avec les mêmes identifiants
 */

import prisma from './database/prisma.js';
import bcrypt from 'bcrypt';

async function resetTestAccounts() {
  try {
    console.log('🔄 Suppression des comptes de test existants...');
    
    // Supprimer les anciens comptes
    await prisma.user.deleteMany({
      where: {
        phone: {
          in: ['+212600000001', '+212600000002']
        }
      }
    });
    console.log('✅ Comptes existants supprimés');

    // Hash des mots de passe
    const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
    const clientPasswordHash = await bcrypt.hash('Client@123', 10);

    console.log('🔐 Création du compte Admin...');
    const adminUser = await prisma.user.create({
      data: {
        firstName: 'Admin',
        lastName: 'Darna',
        phone: '+212600000001',
        passwordHash: adminPasswordHash,
        role: 'ADMIN'
      }
    });
    console.log('✅ Admin créé:', adminUser.phone, '| Rôle:', adminUser.role);

    console.log('🔐 Création du compte Client...');
    const clientUser = await prisma.user.create({
      data: {
        firstName: 'Client',
        lastName: 'Test',
        phone: '+212600000002',
        passwordHash: clientPasswordHash,
        role: 'CLIENT'
      }
    });
    console.log('✅ Client créé:', clientUser.phone, '| Rôle:', clientUser.role);

    console.log('');
    console.log('═══════════════════════════════════════════');
    console.log('✨ Comptes de test réinitialisés !');
    console.log('═══════════════════════════════════════════');
    console.log('');
    console.log('📋 Identifiants pour le test :');
    console.log('');
    console.log('  🛡️  ADMIN :');
    console.log('     Téléphone : +212600000001');
    console.log('     Mot de passe : Admin@123');
    console.log('');
    console.log('  👤 CLIENT :');
    console.log('     Téléphone : +212600000002');
    console.log('     Mot de passe : Client@123');
    console.log('');
    console.log('═══════════════════════════════════════════');

    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

resetTestAccounts();
