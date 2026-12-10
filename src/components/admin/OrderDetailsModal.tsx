'use client';

import React, { useEffect, useState } from 'react';
import { 
  X, 
  Package, 
  MapPin, 
  User as UserIcon, 
  Phone, 
  Mail, 
  Printer, 
  CheckCircle2, 
  Clock, 
  Truck, 
  AlertCircle,
  MessageCircle
} from 'lucide-react';
import { DeliveryEvent, Order } from '@/types';
import { api } from '@/lib/api';

interface OrderDetailsModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (orderId: number, newStatus: string, paymentStatus?: string) => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  isOpen,
  onClose,
  onStatusChange,
}) => {
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [deliveryUrl, setDeliveryUrl] = useState('');
  const [assignmentMessage, setAssignmentMessage] = useState('');
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [deliveryEvents, setDeliveryEvents] = useState<DeliveryEvent[]>([]);

  useEffect(() => {
    const assignment = order?.delivery_assignments?.find((item) => item.status !== 'REVOKED');
    setDriverName(assignment?.delivery_person_name || '');
    setDriverPhone(assignment?.delivery_person_phone || '');
    setDeliveryUrl(assignment?.delivery_url || '');
    setAssignmentMessage('');
    if (order) {
      api.getDeliveryTimeline(order.reference).then(async (res) => {
        if (!res.success || !res.data) return;
        setDeliveryEvents(res.data.events || []);
        const activeAssignment = res.data.assignments?.find((item) => item.status !== 'REVOKED');
        if (activeAssignment) {
          setDriverName(activeAssignment.delivery_person_name || '');
          setDriverPhone(activeAssignment.delivery_person_phone || '');
          if (activeAssignment.delivery_url) {
            setDeliveryUrl(activeAssignment.delivery_url);
          } else {
            const linkRes = await api.reissueDeliveryLink(order.reference);
            if (linkRes.success && linkRes.data) setDeliveryUrl(linkRes.data.delivery_url);
          }
        }
      });
    } else {
      setDeliveryEvents([]);
    }
  }, [order]);

  if (!isOpen || !order) return null;

  const orderNum = order.order_no || `ORD-${order.reference.slice(0, 8).toUpperCase()}`;
  const customerName = order.shipping?.name ||
    order.user?.name || 
    (order.shipping?.first_name ? `${order.shipping.first_name} ${order.shipping.last_name || ''}`.trim() : 'Guest Customer');
  const customerEmail = order.user?.email || order.shipping?.email || 'N/A';
  const customerPhone = order.shipping?.phone || order.user?.phone || 'N/A';
  const address = order.shipping?.address || order.shipping_address || 'Pickup at Store';
  const address2 = order.shipping?.address2;
  const landmark = order.shipping?.landmark;
  const stateLga = order.shipping?.state ? `${order.shipping.lga ? order.shipping.lga + ', ' : ''}${order.shipping.state}` : '';
  const additionalNotes = order.shipping?.additionalInfo;
  const deliveryMethod = order.delivery_method || order.shipping?.delivery_method || 'Standard Delivery';

  const items = order.orderProducts || order.order_products || [];
  const totalPrice = typeof order.total_price === 'string' ? parseFloat(order.total_price) : Number(order.total_price);
  const deliveryFee = typeof order.total_delivery_cost === 'string' ? parseFloat(order.total_delivery_cost) : (Number(order.total_delivery_cost) || 0);
  const normalizeWhatsappNumber = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.startsWith('0')) return `234${digits.slice(1)}`;
    return digits;
  };
  const deliveryItems = items.map((item) => {
    const title = item.product?.title || `Product #${item.product_id}`;
    return `- ${title} x${item.quantity}`;
  }).join('\n');
  const deliveryMessage = [
    'STWIS DELIVERY ASSIGNMENT',
    '',
    `Order: ${orderNum}`,
    `Customer: ${customerName}`,
    `Customer phone: ${customerPhone}`,
    '',
    'Items:',
    deliveryItems || '- See order details in the delivery link',
    `Total: ₦${totalPrice.toLocaleString('en-NG')}`,
    '',
    'Deliver to:',
    address,
    ...(address2 ? [`Apt/Suite: ${address2}`] : []),
    ...(landmark ? [`Landmark: ${landmark}`] : []),
    ...(stateLga ? [stateLga] : []),
    ...(additionalNotes ? [`Customer notes: ${additionalNotes}`] : []),
    '',
    `Secure delivery link: ${deliveryUrl || 'The link will appear in the admin order modal.'}`,
    '',
    'Delivery instructions:',
    '1. Open the secure link before leaving and use it to update delivery status.',
    '2. Start delivery when you leave for the customer.',
    '3. Collect payment if the order is unpaid, using the available payment options on the delivery page.',
    '4. Confirm the customer handover and enter the customer delivery OTP only after successful delivery.',
    '5. Mark the delivery as completed in the secure link.',
  ].join('\n');
  const whatsappShareUrl = deliveryUrl && driverPhone
    ? `https://wa.me/${normalizeWhatsappNumber(driverPhone)}?text=${encodeURIComponent(deliveryMessage)}`
    : '';
  const handleAssignDelivery = async () => {
    if (!driverName.trim() || !driverPhone.trim()) {
      setAssignmentMessage('Enter the delivery person name and phone number.');
      return;
    }
    setAssignmentLoading(true);
    const res = await api.assignDelivery(order.reference, {
      delivery_person_name: driverName.trim(),
      delivery_person_phone: driverPhone.trim(),
    });
    if (res.success && res.data) {
      setDeliveryUrl(res.data.delivery_url);
      setAssignmentMessage('Delivery assigned. Copy the secure link and share it through WhatsApp.');
      setDeliveryEvents((prev) => [{ id: Date.now(), previous_status: order.delivery_status, new_status: 'ASSIGNED', changed_by_type: 'ADMIN', notes: 'Delivery assigned', created_at: new Date().toISOString() }, ...prev]);
    } else setAssignmentMessage(res.message || 'Unable to assign delivery.');
    setAssignmentLoading(false);
  };

  const handleRevokeDelivery = async () => {
    setAssignmentLoading(true);
    const res = await api.revokeDelivery(order.reference);
    setAssignmentMessage(res.success ? 'Delivery assignment revoked.' : (res.message || 'Unable to revoke assignment.'));
    setAssignmentLoading(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {status}
          </span>
        );
      case 'processing':
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
            <Truck className="w-3.5 h-3.5" />
            {status}
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <AlertCircle className="w-3.5 h-3.5" />
            {status}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            {status || 'Pending'}
          </span>
        );
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[94vh] sm:max-h-[90vh] flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Pull Handle Indicator */}
        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

        {/* Modal Top Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-wider uppercase">Order Invoice</span>
              <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>{orderNum}</span>
              </h2>
            </div>
            {getStatusBadge(order.order_status)}
            {order.order_source?.toLowerCase() === 'whatsapp' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                WhatsApp order
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={handlePrint}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
              title="Print Order Receipt"
            >
              <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Scrollable */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-6 flex-1 text-slate-700">
          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {/* Customer Information */}
            <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/70 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <UserIcon className="w-4 h-4 text-[#06392f]" />
                  <span>Customer Information</span>
                </div>
                {/* One-tap mobile call button */}
                {customerPhone && customerPhone !== 'N/A' && (
                  <a
                    href={`tel:${customerPhone}`}
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-100/80 hover:bg-emerald-200 px-2.5 py-1 rounded-lg font-bold transition"
                  >
                    <Phone className="w-3 h-3" />
                    <span>Call</span>
                  </a>
                )}
              </div>

              <p className="text-sm font-bold text-slate-900">{customerName}</p>
              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{customerEmail}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{customerPhone}</span>
                </div>
              </div>
            </div>

            {/* Delivery & Shipping Information */}
            <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/70 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                <MapPin className="w-4 h-4 text-[#06392f]" />
                <span>Shipping Address</span>
              </div>
              <p className="text-xs font-semibold text-slate-800 leading-relaxed">{address}</p>
              {address2 && <p className="text-xs text-slate-600">Apt/Suite: {address2}</p>}
              {landmark && <p className="text-xs text-slate-500">Landmark: {landmark}</p>}
              {stateLga && <p className="text-xs text-slate-500">{stateLga}</p>}
              {additionalNotes && (
                <p className="text-xs text-amber-800 bg-amber-50/80 p-2 rounded-xl border border-amber-200/60 mt-1">
                  <span className="font-bold">Instructions:</span> {additionalNotes}
                </p>
              )}
              <div className="flex items-center gap-1.5 pt-1 text-xs text-emerald-800 font-medium">
                <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Method: {deliveryMethod}</span>
              </div>
            </div>
          </div>

          {/* Ordered Products Table */}
          <div className="border border-slate-200/80 rounded-2xl overflow-hidden">
            <div className="bg-slate-100/70 px-4 py-2.5 border-b border-slate-200/80 flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
              <span>Order Items ({items.length})</span>
              <span>Subtotal</span>
            </div>

            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 flex flex-col items-center justify-center gap-2">
                <Package className="w-8 h-8 text-slate-300" />
                <p>No line items recorded for this order.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const rawLineTotal = item.amount ?? item.total_price;
                  const lineTotal = Number(rawLineTotal);
                  const itemTotal = Number.isFinite(lineTotal)
                    ? lineTotal
                    : (Number(item.product?.price) || Number(item.price) || 0) * item.quantity;
                  const itemPrice = item.quantity > 0 ? itemTotal / item.quantity : 0;
                  const img = item.product?.main_image_url || '/images/prod_iphone_14_pro.jpg';
                  const title = item.product?.title || `Device Product #${item.product_id || idx + 1}`;
                  const specs = typeof item.product?.specifications === 'string' 
                    ? item.product.specifications 
                    : 'UK Used Device';

                  return (
                    <div key={item.id || idx} className="p-3.5 sm:p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={img} 
                          alt={title} 
                          className="w-12 h-12 object-contain bg-slate-50 rounded-xl p-1 border border-slate-200/70 shrink-0" 
                        />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{title}</p>
                          <p className="text-[11px] text-slate-500 truncate">{specs}</p>
                          <p className="text-[11px] text-slate-400">Qty: {item.quantity} × ₦{itemPrice.toLocaleString('en-NG')}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                          ₦{itemTotal.toLocaleString('en-NG')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pricing Calculation Summary */}
          <div className="bg-slate-50/80 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Items Total</span>
              <span className="font-semibold text-slate-900">₦{(totalPrice - deliveryFee > 0 ? totalPrice - deliveryFee : totalPrice).toLocaleString('en-NG')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Cost</span>
              <span className="font-semibold text-slate-900">
                {deliveryFee > 0 ? `₦${deliveryFee.toLocaleString('en-NG')}` : 'Free Delivery'}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex justify-between text-sm sm:text-base font-black text-slate-900">
              <span>Grand Total</span>
              <span className="text-[#06392f]">₦{totalPrice.toLocaleString('en-NG')}</span>
            </div>
          </div>

          {/* Status Management Bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-xs font-bold text-slate-900">Payment & delivery</p><p className="text-[11px] text-slate-500">Payment: {order.payment_status || 'unpaid'} · Method: {order.payment_method || 'Online'}</p></div>
              <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-800">{order.delivery_status || 'PENDING'}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="payment-status" className="text-xs font-semibold text-slate-700">Payment status</label>
              <select
                id="payment-status"
                value={order.payment_status || 'unpaid'}
                onChange={(e) => onStatusChange?.(order.id, order.order_status, e.target.value)}
                className="bg-white border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={driverName} onChange={(e) => setDriverName(e.target.value)} placeholder="Delivery person name" className="text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
              <input value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} placeholder="Delivery person phone" className="text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleAssignDelivery} disabled={assignmentLoading} className="px-3 py-2 rounded-xl bg-[#06392f] text-white text-xs font-bold disabled:opacity-50">{assignmentLoading ? 'Saving...' : 'Assign delivery'}</button>
              <button onClick={handleRevokeDelivery} disabled={assignmentLoading} className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold disabled:opacity-50">Revoke link</button>
              {deliveryUrl && <button onClick={() => navigator.clipboard.writeText(deliveryUrl)} className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">Copy secure link</button>}
              {whatsappShareUrl && <a href={whatsappShareUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold"><MessageCircle className="w-3.5 h-3.5" /> Share on WhatsApp</a>}
            </div>
            {assignmentMessage && <p className="text-[11px] text-slate-600">{assignmentMessage}</p>}
            {deliveryUrl && <p className="text-[10px] text-slate-400 break-all">{deliveryUrl}</p>}
            {deliveryEvents.length > 0 && <div className="border-t border-slate-200 pt-3 space-y-2"><p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Delivery timeline</p>{deliveryEvents.slice(0, 5).map((event) => <div key={event.id} className="flex items-start justify-between gap-3 text-[11px]"><span className="font-semibold text-slate-700">{event.new_status.replaceAll('_', ' ')}</span><span className="text-slate-400">{new Date(event.created_at).toLocaleString()}</span></div>)}</div>}
          </div>

          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-emerald-950">Update Fulfillment Status</p>
              <p className="text-[11px] text-emerald-800/80">Change the delivery status of this order for customer tracking.</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={order.order_status}
                onChange={(e) => onStatusChange?.(order.id, e.target.value)}
                className="bg-white border border-emerald-300 text-xs font-semibold text-slate-800 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-2xs"
              >
                <option value="CREATED">Created</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PROCESSING">Processing</option>
                <option value="READY_FOR_DISPATCH">Ready for dispatch</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="OUT_FOR_DELIVERY">Out for delivery</option>
                <option value="DELIVERED">Delivered</option>
                <option value="DELIVERY_FAILED">Delivery failed</option>
                <option value="CANCELED">Cancelled</option>
                <option value="RETURNED">Returned</option>
              </select>
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
