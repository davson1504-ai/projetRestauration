import { orderStatusMeta } from '../utils/orderStatus';

const OrderStatusBadge = ({ status }) => {
  const { label, icon, className } = orderStatusMeta(status);
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${className}`}><span className="material-symbols-outlined text-[16px]" aria-hidden="true">{icon}</span>{label}</span>;
};

export default OrderStatusBadge;
