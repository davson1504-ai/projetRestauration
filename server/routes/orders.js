import express from 'express';
import prisma from '../database/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { generateWhatsAppOrderLink } from '../utils/whatsapp.js';
import { serializeOrder } from '../utils/serializers.js';

const router = express.Router();

function apiError(res, status, error, message, details) {
  return res.status(status).json({ success: false, error, message, ...(details ? { details } : {}) });
}

router.post('/', authenticate, async (req, res) => {
  try {
    const { items, deliveryAddress, notes } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return apiError(res, 400, 'EMPTY_CART', 'La commande doit contenir au moins un plat');
    }
    if (typeof deliveryAddress !== 'string' || !deliveryAddress.trim()) {
      return apiError(res, 400, 'DELIVERY_ADDRESS_REQUIRED', 'Adresse de livraison requise');
    }

    const [minOrderSetting, deliveryFeeSetting] = await Promise.all([
      prisma.setting.findUnique({ where: { key: 'min_order_cents' } }),
      prisma.setting.findUnique({ where: { key: 'delivery_fee_cents' } })
    ]);
    const minOrderCents = Number.parseInt(minOrderSetting?.value || '0', 10) || 0;
    const deliveryFeeCents = Number.parseInt(deliveryFeeSetting?.value || '0', 10) || 0;
    const orderItems = [];
    let subtotalCents = 0;

    for (const item of items) {
      const dishId = Number(item.dishId);
      const quantity = Number(item.quantity);
      const selectedOptions = item.selectedOptions ?? [];
      if (!Number.isInteger(dishId) || !Number.isInteger(quantity) || quantity < 1) {
        return apiError(res, 400, 'INVALID_ITEM', 'Plat ou quantité invalide');
      }
      if (!Array.isArray(selectedOptions) || selectedOptions.some((id) => !Number.isInteger(Number(id)))) {
        return apiError(res, 400, 'INVALID_OPTIONS', 'Options de plat invalides');
      }

      const dish = await prisma.dish.findUnique({
        where: { id: dishId },
        include: { options: true }
      });
      if (!dish) return apiError(res, 404, 'DISH_NOT_FOUND', `Le plat ${dishId} n'existe pas`);
      if (!dish.isAvailable) return apiError(res, 409, 'DISH_UNAVAILABLE', `Le plat « ${dish.name} » n'est plus disponible`);

      const optionIds = selectedOptions.map(Number);
      const uniqueOptionIds = [...new Set(optionIds)];
      if (uniqueOptionIds.length !== optionIds.length) {
        return apiError(res, 400, 'DUPLICATE_OPTION', 'Une option ne peut être sélectionnée qu’une fois');
      }
      const selected = uniqueOptionIds.map((optionId) => dish.options.find((option) => option.id === optionId));
      if (selected.some((option) => !option)) {
        return apiError(res, 400, 'OPTION_NOT_FOUND', 'Une option est inexistante ou appartient à un autre plat');
      }

      const unitPriceCents = dish.priceCents + selected.reduce((sum, option) => sum + option.priceCents, 0);
      subtotalCents += unitPriceCents * quantity;
      orderItems.push({
        dishId,
        dish_name: dish.name,
        quantity,
        unitPriceCents,
        unit_price_cents: unitPriceCents,
        options: selected.map((option) => option.name)
      });
    }

    if (minOrderCents > 0 && subtotalCents < minOrderCents) {
      return apiError(res, 400, 'MINIMUM_ORDER_NOT_REACHED', 'Montant minimum de commande non atteint', {
        minimum_cents: minOrderCents,
        subtotal_cents: subtotalCents
      });
    }

    const totalCents = subtotalCents + deliveryFeeCents;
    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        totalCents,
        status: 'PENDING',
        deliveryAddress: deliveryAddress.trim(),
        notes: typeof notes === 'string' && notes.trim() ? notes.trim() : null,
        items: {
          create: orderItems.map((item) => ({
            dishId: item.dishId,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            options: JSON.stringify(item.options)
          }))
        }
      }
    });

    const shopPhone = await prisma.setting.findUnique({ where: { key: 'whatsapp_number' } });
    const whatsappLink = shopPhone?.value
      ? generateWhatsAppOrderLink({ items: orderItems, total_cents: totalCents, delivery_address: deliveryAddress.trim(), notes }, req.user, shopPhone.value)
      : null;

    res.status(201).json({
      success: true,
      data: {
        order_id: order.id,
        reference: `CS-${String(order.id).padStart(6, '0')}`,
        subtotal_cents: subtotalCents,
        delivery_fee_cents: deliveryFeeCents,
        total_cents: totalCents,
        status: order.status.toLowerCase(),
        whatsapp_link: whatsappLink
      }
    });
  } catch (error) {
    console.error('Erreur lors de la création de la commande:', error);
    return apiError(res, 500, 'ORDER_CREATION_FAILED', 'Erreur lors de la création de la commande');
  }
});

router.get('/my-orders', authenticate, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: { include: { dish: { select: { name: true, isAvailable: true } } } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders.map(serializeOrder));
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    return apiError(res, 500, 'ORDERS_FETCH_FAILED', 'Erreur lors de la récupération des commandes');
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return apiError(res, 400, 'INVALID_ORDER_ID', 'Identifiant de commande invalide');
    const order = await prisma.order.findFirst({
      where: { id, userId: req.user.id },
      include: { items: { include: { dish: { select: { name: true, isAvailable: true } } } } }
    });
    if (!order) return apiError(res, 404, 'ORDER_NOT_FOUND', 'Commande non trouvée');
    res.json(serializeOrder(order));
  } catch (error) {
    console.error('Erreur lors de la récupération de la commande:', error);
    return apiError(res, 500, 'ORDER_FETCH_FAILED', 'Erreur lors de la récupération de la commande');
  }
});

export default router;
