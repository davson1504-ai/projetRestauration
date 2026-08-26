/**
 * Test WhatsApp link generation
 */

import prisma from './database/prisma.js';
import { generateWhatsAppClientLink } from './utils/whatsapp.js';

async function test() {
  try {
    console.log('🧪 Testing WhatsApp Integration\n');

    // Get sample orders
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { phone: true, firstName: true, lastName: true } }
      },
      take: 5
    });

    if (orders.length === 0) {
      console.log('❌ No orders found in database');
      return;
    }

    console.log(`Found ${orders.length} orders:\n`);

    for (const order of orders) {
      const whatsappLink = generateWhatsAppClientLink(order.user.phone);
      console.log(`Order #${order.id}:`);
      console.log(`  Client: ${order.user.firstName} ${order.user.lastName}`);
      console.log(`  Phone: ${order.user.phone}`);
      console.log(`  WhatsApp Link: ${whatsappLink}`);
      console.log();

      // Verify link format
      if (!whatsappLink.startsWith('https://wa.me/')) {
        console.log('  ⚠️  WARNING: Link format incorrect!');
      } else {
        console.log('  ✅ Link format correct');
      }

      // Extract phone number from link
      const match = whatsappLink.match(/https:\/\/wa\.me\/(\d+)/);
      if (match) {
        const phoneInLink = match[1];
        console.log(`  Extracted phone: +${phoneInLink}`);
      }
      console.log();
    }

    console.log('✅ WhatsApp integration test complete');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

test();
