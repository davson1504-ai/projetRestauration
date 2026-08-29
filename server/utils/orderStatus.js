const transitions = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: []
};

export function canTransitionOrderStatus(currentStatus, nextStatus) {
  return transitions[currentStatus]?.includes(nextStatus) ?? false;
}
