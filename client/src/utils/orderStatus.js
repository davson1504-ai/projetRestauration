export const ORDER_STATUS = {
  pending: { label: 'En attente', icon: 'schedule', className: 'bg-secondary-fixed/60 text-on-secondary-fixed' },
  confirmed: { label: 'Confirmée', icon: 'verified', className: 'bg-primary-fixed/70 text-on-primary-fixed' },
  preparing: { label: 'En préparation', icon: 'skillet', className: 'bg-secondary-container/25 text-on-secondary-container' },
  ready: { label: 'Prête', icon: 'restaurant', className: 'bg-tertiary-fixed/60 text-on-tertiary-fixed' },
  delivered: { label: 'Livrée', icon: 'check_circle', className: 'bg-tertiary-fixed/60 text-on-tertiary-fixed' },
  cancelled: { label: 'Annulée', icon: 'cancel', className: 'bg-error-container text-on-error-container' }
};

export const normalizeOrderStatus = (status) => String(status || 'pending').toLowerCase();
export const orderStatusMeta = (status) => ORDER_STATUS[normalizeOrderStatus(status)] || ORDER_STATUS.pending;
