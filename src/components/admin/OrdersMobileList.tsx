'use client';

import React from 'react';
import { 
  Phone, 
  Mail, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  Truck, 
  AlertCircle, 
  Package,
  Calendar,
  MapPin
} from 'lucide-react';
import { Order } from '@/types';

interface OrdersMobileListProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onStatusChange: (orderId: number, newStatus: string, paymentStatus?: string) => void;
}

export const OrdersMobileList: React.FC<OrdersMobileListProps> = ({
  orders,
  onSelectOrder,
  onStatusChange,
}) => {
  if (orders.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200/80 my-3">
        <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <p className="font-bold text-slate-800 text-sm">No orders found</p>
        <p className="text-xs text-slate-400 mt-1">Try switching tabs or changing your search terms.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5 md:hidden">
      {orders.map((order) => {
        const orderNum = order.order_no || `ORD-${order.reference.slice(0, 8).toUpperCase()}`;
        const customerName = order.shipping?.name ||
          order.user?.name || 
          (order.shipping?.first_name ? `${order.shipping.first_name} ${order.shipping.last_name || ''}`.trim() : 'Guest Customer');
        const customerEmail = order.user?.email || order.shipping?.email || '';
        const customerPhone = order.shipping?.phone || order.user?.phone || '';
        const shippingAddress = order.shipping?.address || order.shipping_address || '';
        const stateLga = order.shipping?.state ? `${order.shipping.lga ? order.shipping.lga + ', ' : ''}${order.shipping.state}` : '';
        const items = order.orderProducts || order.order_products || [];
        const firstItem = items[0]?.product;
        const firstTitle = firstItem?.title || `${items.length} item(s)`;
        const firstImg = firstItem?.main_image_url || '/images/prod_iphone_14_pro.jpg';
        const firstSpecs = typeof firstItem?.specifications === 'string' ? firstItem.specifications : '';
        const totalPrice = typeof order.total_price === 'string' ? parseFloat(order.total_price) : Number(order.total_price);
        const dateStr = new Date(order.created_at).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

        const status = order.order_status?.toLowerCase();

        return (
          <div
            key={order.id}
            onClick={() => onSelectOrder(order)}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-3.5 transition active:scale-[0.99] cursor-pointer"
          >
            {/* Top Row: Order Number, Date & Status Badge */}
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {dateStr}
                </span>
                <h4 className="text-sm font-extrabold text-slate-900 tracking-tight">
                  {orderNum}
                </h4>
              </div>

              {/* Status Badge */}
              <div>
                {status === 'delivered' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3 h-3" /> Delivered
                  </span>
                ) : status === 'processing' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800">
                    <Truck className="w-3 h-3" /> Processing
                  </span>
                ) : status === 'cancelled' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                    <AlertCircle className="w-3 h-3" /> Cancelled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                    <Clock className="w-3 h-3" /> Pending
                  </span>
                )}
              </div>
            </div>

            {/* Middle: Customer Details with Direct Call & Mail Buttons */}
            <div className="flex items-center justify-between gap-3 bg-slate-50/80 rounded-xl p-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                  {customerName.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{customerName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{customerPhone || customerEmail || 'No contact provided'}</p>
                </div>
              </div>

              {/* Quick Communication Tap Targets (min 40px) */}
              <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                {customerPhone && (
                  <a
                    href={`tel:${customerPhone}`}
                    className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60 transition"
                    title={`Call ${customerName}`}
                    aria-label="Call customer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                )}
                {customerEmail && (
                  <a
                    href={`mailto:${customerEmail}`}
                    className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/60 transition"
                    title={`Email ${customerName}`}
                    aria-label="Email customer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[10px] font-bold">
              <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-600">Payment: {order.payment_status || 'unpaid'}</span>
              <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">Delivery: {order.delivery_status || 'PENDING'}</span>
            </div>

            {/* Delivery Address Details */}
            {(shippingAddress || stateLga) && (
              <div className="flex items-start gap-1.5 px-3 py-2 bg-slate-50/80 rounded-xl text-[11px] text-slate-600 border border-slate-100">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-relaxed">
                  {[shippingAddress, stateLga].filter(Boolean).join(', ')}
                </span>
              </div>
            )}

            {/* Item Preview */}
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={firstImg}
                alt={firstTitle}
                className="w-12 h-12 object-contain bg-slate-50 rounded-xl p-1 border border-slate-200/70 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 truncate">{firstTitle}</p>
                {firstSpecs && <p className="text-[10px] text-slate-500 truncate">{firstSpecs}</p>}
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] text-slate-500 font-medium">Qty: {items[0]?.quantity || 1}</span>
                  {items.length > 1 && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-1.5 py-0.2 rounded-md">
                      +{items.length - 1} more items
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Row: Grand Price & View Action */}
            <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Amount</span>
                <span className="text-sm font-black text-slate-900 tracking-tight">
                  ₦{totalPrice.toLocaleString('en-NG')}
                </span>
              </div>

              {/* Status Changer or View Button */}
              <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                <select
                  value={order.order_status}
                  onChange={(e) => onStatusChange(order.id, e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700 rounded-xl px-2 py-1.5 outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                  aria-label="Update Order Status"
                >
                  <option value="PENDING">Pending</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELED">Cancelled</option>
                </select>

                <button
                  onClick={() => onSelectOrder(order)}
                  className="p-1.5 bg-[#06392f] text-white rounded-xl hover:bg-[#042820] transition"
                  aria-label="View full invoice"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
