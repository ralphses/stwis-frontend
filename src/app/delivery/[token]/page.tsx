'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, MapPin, Package, Phone, Truck } from 'lucide-react';
import { api } from '@/lib/api';
import { DeliveryAssignment, OrderProductItem, OrderShippingInfo } from '@/types';
import { formatNaira } from '@/lib/currency';

interface DeliveryOrder {
  reference: string;
  order_no: string;
  order_status: string;
  delivery_status: string;
  payment_method: string;
  payment_gateway?: 'opay' | '9psb' | null;
  payment_status: string;
  amount_due: number | string;
  shipping?: OrderShippingInfo;
  items?: OrderProductItem[];
}

const FAILURE_REASONS = [
  'Customer unavailable',
  'Customer refused item',
  'Customer refused payment',
  'Wrong address',
  'Could not contact customer',
  'Other',
];

export default function DeliveryPage() {
  const params = useParams<{ token: string }>();
  const token = Array.isArray(params?.token) ? params.token[0] : params?.token;
  const [order, setOrder] = useState<DeliveryOrder | null>(null);
  const [assignment, setAssignment] = useState<DeliveryAssignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [otp, setOtp] = useState('');
  const [amountCollected, setAmountCollected] = useState('');
  const [collectionMethod, setCollectionMethod] = useState<'Cash' | 'Transfer' | 'POS'>('Cash');
  const [collectionGateway, setCollectionGateway] = useState<'opay' | '9psb' | null>(null);
  const [paymentAttemptReference, setPaymentAttemptReference] = useState('');
  const [collectionStatus, setCollectionStatus] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [failureReason, setFailureReason] = useState(FAILURE_REASONS[0]);

  const isPod = order?.payment_method === 'On Delivery';
  const due = Number(order?.amount_due || 0);
  const customerName = order?.shipping?.name || 'Customer';
  const customerPhone = order?.shipping?.phone || '';
  const address = [order?.shipping?.address, order?.shipping?.landmark, order?.shipping?.lga, order?.shipping?.state]
    .filter(Boolean)
    .join(', ');

  const loadDelivery = async () => {
    if (!token) return;
    setLoading(true);
    const res = await api.resolveDeliveryToken(token);
    if (res.success && res.data) {
      setOrder(res.data.order);
      setAssignment(res.data.assignment);
      setAmountCollected(String(res.data.order.amount_due || ''));
    } else {
      setError(res.message || 'This delivery link is invalid or expired.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadDelivery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const items = useMemo(() => order?.items || [], [order]);

  const startDelivery = async () => {
    if (!token) return;
    setWorking(true);
    setError('');
    const res = await api.startDelivery(token);
    if (res.success) {
      setMessage('Delivery marked as out for delivery.');
      await loadDelivery();
    } else setError(res.message || 'Unable to start delivery.');
    setWorking(false);
  };

  const failDelivery = async () => {
    if (!token) return;
    setWorking(true);
    setError('');
    const res = await api.failDelivery(token, failureReason);
    if (res.success) {
      setMessage('Delivery attempt recorded.');
      await loadDelivery();
    } else setError(res.message || 'Unable to record the failed delivery.');
    setWorking(false);
  };

  const completeDelivery = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return;
    setWorking(true);
    setError('');
    const res = await api.completeDelivery(token, {
      otp,
      amount_collected: isPod ? Number(amountCollected) : undefined,
      payment_method: isPod ? (collectionGateway ? 'Gateway' : collectionMethod) : undefined,
      payment_gateway: collectionGateway,
      payment_attempt_reference: paymentAttemptReference || undefined,
      payment_reference: isPod ? paymentReference || undefined : undefined,
    });
    if (res.success) {
      setMessage('Delivery completed successfully.');
      await loadDelivery();
    } else setError(res.message || 'Unable to complete delivery.');
    setWorking(false);
  };

  const startGatewayCollection = async (provider: 'opay' | '9psb') => {
    if (!token) return;
    setWorking(true); setError('');
    const res = await api.createDeliveryPaymentAttempt(token, provider);
    if (res.success && res.data) {
      setCollectionGateway(provider);
      setPaymentAttemptReference(res.data.attempt_reference || '');
      setCollectionStatus('Payment started. Ask the customer to complete the secure payment, then check status.');
      if (res.data.payment_url) window.open(res.data.payment_url, '_blank', 'noopener,noreferrer');
    } else setError(res.message || 'Unable to start gateway collection.');
    setWorking(false);
  };

  const checkGatewayPayment = async () => {
    if (!token) return;
    const res = await api.getDeliveryPaymentStatus(token);
    if (res.success && res.data) setCollectionStatus(res.data.status === 'PAID' ? 'Payment verified. You may now request the OTP and complete delivery.' : `Payment status: ${res.data.status}`);
    else setError(res.message || 'Unable to check payment status.');
  };

  if (loading) return <div className="max-w-xl mx-auto px-4 py-24 text-center text-sm text-slate-500">Loading delivery...</div>;

  if (error && !order) {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center"><AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" /><h1 className="text-2xl font-black text-slate-900">Delivery link unavailable</h1><p className="text-sm text-slate-500 mt-2">{error}</p></div>;
  }

  const completed = order?.delivery_status === 'DELIVERED';
  const failed = order?.delivery_status === 'FAILED';

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:py-12">
      <div className="max-w-xl mx-auto space-y-5">
        <div className="bg-[#06392f] text-white rounded-3xl p-6 shadow-lg">
          <div className="flex items-center gap-3"><Truck className="w-7 h-7" /><div><p className="text-xs text-emerald-200 uppercase tracking-wider font-bold">Delivery assignment</p><h1 className="text-2xl font-black">{order?.order_no}</h1></div></div>
          <p className="text-sm text-emerald-100 mt-4">Assigned to {assignment?.delivery_person_name}</p>
        </div>

        {(error || message) && <div className={`rounded-2xl p-3 text-sm ${error ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'}`}>{error || message}</div>}

        <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3"><div><p className="text-xs text-slate-400 uppercase font-bold">Customer</p><h2 className="text-lg font-black text-slate-900">{customerName}</h2><p className="text-sm text-slate-500">{customerPhone}</p></div><div className="flex gap-2">{customerPhone && <a href={`tel:${customerPhone}`} className="p-3 rounded-xl bg-emerald-50 text-emerald-700"><Phone className="w-4 h-4" /></a>}<a href={`https://wa.me/${customerPhone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="p-3 rounded-xl bg-green-50 text-green-700">WA</a></div></div>
          <div className="flex gap-2 text-sm text-slate-600"><MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /><span>{address || 'Address not provided'}</span></div>
          {address && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer" className="inline-flex text-xs font-bold text-emerald-800 underline">Open address in Maps</a>}
        </section>

        <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-2"><Package className="w-4 h-4 text-emerald-700" /><h2 className="font-black text-slate-900">Items</h2></div>
          {items.map((item, index) => <div key={item.id || index} className="flex justify-between gap-3 border-t border-slate-100 pt-3 text-sm"><span className="font-semibold text-slate-800">{item.product?.title || `Item ${index + 1}`}</span><span className="text-slate-500">× {item.quantity}</span></div>)}
          <div className="border-t border-slate-200 pt-3 flex justify-between font-black"><span>{isPod ? 'Amount to collect' : 'Payment'}</span><span className="text-emerald-800">{isPod ? formatNaira(due) : 'Paid online'}</span></div>
        </section>

        {!completed && !failed && <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
          {order?.delivery_status !== 'OUT_FOR_DELIVERY' && <button onClick={startDelivery} disabled={working} className="w-full bg-[#06392f] text-white font-bold py-3 rounded-xl disabled:opacity-50">{working ? 'Updating...' : 'Start delivery'}</button>}
          <form onSubmit={completeDelivery} className="space-y-3">
            <h2 className="font-black text-slate-900">Confirm successful delivery</h2>
            <p className="text-xs text-slate-500">Ask the customer for the delivery OTP before completing this order.</p>
            <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="6-digit customer OTP" className="w-full border border-slate-200 rounded-xl px-3 py-3 text-sm" required />
            {isPod && <><div className="flex gap-2"><button type="button" onClick={() => { setCollectionGateway(null); setCollectionMethod('Cash'); }} className={`flex-1 border rounded-xl py-2 text-xs font-bold ${!collectionGateway ? 'bg-[#06392f] text-white' : ''}`}>Cash</button><button type="button" onClick={() => startGatewayCollection('opay')} className={`flex-1 border rounded-xl py-2 text-xs font-bold ${collectionGateway === 'opay' ? 'bg-[#06392f] text-white' : ''}`}>OPay</button><button type="button" onClick={() => startGatewayCollection('9psb')} className={`flex-1 border rounded-xl py-2 text-xs font-bold ${collectionGateway === '9psb' ? 'bg-[#06392f] text-white' : ''}`}>9PSB</button></div>{collectionGateway ? <button type="button" onClick={checkGatewayPayment} className="w-full bg-slate-100 rounded-xl py-2 text-xs font-bold">Check payment status</button> : <><input value={amountCollected} onChange={(e) => setAmountCollected(e.target.value)} type="number" min={due} step="0.01" placeholder="Amount collected" className="w-full border border-slate-200 rounded-xl px-3 py-3 text-sm" required /><input value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} placeholder="Payment reference (optional)" className="w-full border border-slate-200 rounded-xl px-3 py-3 text-sm" /></>}{collectionStatus && <p className="text-xs text-emerald-700">{collectionStatus}</p>}</>}
            <button type="submit" disabled={working} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl disabled:opacity-50">Confirm delivered</button>
          </form>
          <div className="border-t border-slate-100 pt-4 space-y-2"><p className="text-xs font-bold text-slate-600">Could not complete delivery?</p><select value={failureReason} onChange={(e) => setFailureReason(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-3 text-sm">{FAILURE_REASONS.map((reason) => <option key={reason}>{reason}</option>)}</select><button onClick={failDelivery} disabled={working} className="w-full bg-rose-50 text-rose-700 border border-rose-200 font-bold py-3 rounded-xl">Record failed delivery</button></div>
        </section>}

        {completed && <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 text-center"><CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" /><h2 className="text-xl font-black text-emerald-900">Delivery completed</h2><p className="text-sm text-emerald-800 mt-1">This order has been confirmed as delivered.</p></div>}
        {failed && <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 text-center"><AlertCircle className="w-12 h-12 text-amber-600 mx-auto mb-3" /><h2 className="text-xl font-black text-amber-900">Delivery attempt recorded</h2><p className="text-sm text-amber-800 mt-1">Contact the admin team if this order should be rescheduled.</p></div>}
      </div>
    </main>
  );
}
