'use client';

import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Truck, 
  AlertCircle, 
  Eye, 
  ShoppingCart 
} from 'lucide-react';
import { Order } from '@/types';

interface OrdersTableProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onStatusChange?: (orderId: number, newStatus: string, paymentStatus?: string) => void;
}

export const OrdersTable: React.FC<OrdersTableProps> = ({
  orders,
  onSelectOrder,
  onStatusChange,
}) => {
  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
            <th className="py-3.5 px-4 sm:px-6">Order</th>
            <th className="py-3.5 px-4">Customer</th>
            <th className="py-3.5 px-4">Items</th>
            <th className="py-3.5 px-4">Total</th>
            <th className="py-3.5 px-4">Fulfillment</th>
            <th className="py-3.5 px-4 text-right sm:pr-6">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {orders.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-slate-400">
                <div className="flex flex-col items-center justify-center gap-2">
                  <ShoppingCart className="w-8 h-8 opacity-40 text-slate-400" />
                  <p className="font-semibold text-sm text-slate-600">No orders match your criteria</p>
                  <p className="text-xs text-slate-400">Try adjusting your search query or status filter.</p>
                </div>
              </td>
            </tr>
          ) : (
            orders.map((order) => {
              const orderNum = order.order_no || `ORD-${order.reference.slice(0, 8).toUpperCase()}`;
              const customerName = order.user?.name || 
                order.shipping?.name ||
                (order.shipping?.first_name ? `${order.shipping.first_name} ${order.shipping.last_name || ''}`.trim() : 'Guest Customer');
              const customerEmail = order.user?.email || order.shipping?.email || 'N/A';
              const customerPhone = order.shipping?.phone || order.user?.phone || '';
              const items = order.orderProducts || order.order_products || [];
              const firstItem = items[0]?.product?.title || `${items.length} item(s)`;
              const totalPrice = typeof order.total_price === 'string' ? parseFloat(order.total_price) : Number(order.total_price);
              const dateStr = new Date(order.created_at).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <tr 
                  key={order.id} 
                  className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                  onClick={() => onSelectOrder(order)}
                >
                  {/* Order Number & Date */}
                  <td className="py-4 px-4 sm:px-6">
                    <span className="font-bold text-slate-900 group-hover:text-[#06392f] transition-colors block">
                      {orderNum}
                    </span>
                    <span className="text-[11px] text-slate-400">{dateStr}</span>
                    {order.order_source?.toLowerCase() === 'whatsapp' && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800">
                        WhatsApp
                      </span>
                    )}
                  </td>

                  {/* Customer */}
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {customerName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{customerName}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {customerEmail}{customerPhone ? ` • ${customerPhone}` : ''}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Items */}
                  <td className="py-4 px-4">
                    <div className="max-w-[180px]">
                      <p className="font-medium text-slate-800 truncate">{firstItem}</p>
                      {items.length > 1 && (
                        <p className="text-[11px] text-emerald-700 font-semibold">+{items.length - 1} more items</p>
                      )}
                    </div>
                  </td>

                  {/* Total */}
                  <td className="py-4 px-4">
                    <span className="font-extrabold text-slate-900">
                      ₦{totalPrice.toLocaleString('en-NG')}
                    </span>
                    <span className="block text-[10px] text-slate-500 mt-1">{order.payment_method || 'Online'} · {order.payment_status || 'unpaid'}</span>
                  </td>

                  {/* Fulfillment Status */}
                  <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={order.order_status}
                      onChange={(e) => onStatusChange?.(order.id, e.target.value)}
                      className={`text-[11px] font-bold rounded-full px-2.5 py-1 border outline-none cursor-pointer transition shadow-2xs ${
                        order.order_status?.toLowerCase() === 'delivered'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 focus:ring-1 focus:ring-emerald-500'
                          : order.order_status?.toLowerCase() === 'processing'
                          ? 'bg-sky-50 text-sky-800 border-sky-300 focus:ring-1 focus:ring-sky-500'
                          : order.order_status?.toLowerCase() === 'cancelled'
                          ? 'bg-rose-50 text-rose-800 border-rose-300 focus:ring-1 focus:ring-rose-500'
                          : 'bg-amber-50 text-amber-800 border-amber-300 focus:ring-1 focus:ring-amber-500'
                      }`}
                      aria-label="Change Fulfillment Status"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELED">Cancelled</option>
                    </select>
                    <span className="block text-[10px] text-slate-500 mt-1">Delivery: {order.delivery_status || 'PENDING'}</span>
                  </td>

                  {/* Action */}
                  <td className="py-4 px-4 text-right sm:pr-6" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onSelectOrder(order)}
                      className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-[#06392f] text-slate-700 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
