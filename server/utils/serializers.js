export function serializeOption(option) {
  return {
    id: option.id,
    name: option.name,
    price_cents: option.priceCents
  };
}

export function serializeDish(dish) {
  return {
    id: dish.id,
    name: dish.name,
    description: dish.description,
    price_cents: dish.priceCents,
    image_path: dish.imagePath,
    category: dish.category,
    is_available: dish.isAvailable,
    ...(dish.options ? { options: dish.options.map(serializeOption) } : {})
  };
}

export function parseStoredOptions(value) {
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export function serializeOrder(order, includeUser = false) {
  return {
    id: order.id,
    user_id: order.userId,
    total_cents: order.totalCents,
    status: order.status.toLowerCase(),
    delivery_address: order.deliveryAddress,
    notes: order.notes,
    created_at: order.createdAt,
    ...(includeUser && order.user ? {
      first_name: order.user.firstName,
      last_name: order.user.lastName,
      phone: order.user.phone
    } : {}),
    items: order.items.map((item) => ({
      dish_id: item.dishId,
      quantity: item.quantity,
      unit_price_cents: item.unitPriceCents,
      options: parseStoredOptions(item.options),
      dish_name: item.dish.name,
      is_available: item.dish.isAvailable
    }))
  };
}
