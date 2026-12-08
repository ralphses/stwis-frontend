'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { isSafePaymentUrl } from '@/lib/security';
import { useCart } from '@/context/CartContext';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Loader2,
} from 'lucide-react';

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('order_reference') || '';
  const { clearCart } = useCart();

  const [isLoading, setIsLoading] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);
  const [status, setStatus] = useState<'paid' | 'pending' | 'failed' | 'unknown'>('pending');
  const [message, setMessage] = useState('');
  const [orderDetails, setOrderDetails] = useState<{
    order_no?: string;
    order_reference?: string;
    total_price?: number;
    payment_status?: string;
    order_status?: string;
  } | null>(null);

  const checkStatus = async (isManual = false) => {
    if (!reference) {
      setIsLoading(false);
      setStatus('unknown');
      setMessage('No order reference provided.');
      return;
    }

    if (isManual) {
      setIsRetrying(true);
    } else {
      setIsLoading(true);
    }

    try {
      const res = await api.getPaymentStatus(reference);
      if (res.success && res.data) {
        setOrderDetails(res.data);
        const pStatus = (res.data.payment_status || '').toLowerCase();
        if (pStatus === 'paid') {
          setStatus('paid');
          setMessage('Your payment has been successfully confirmed and received!');
          clearCart();
        } else if (res.status === 'failed') {
          setStatus('failed');
          setMessage(res.message || 'Payment could not be completed or was cancelled.');
        } else {
          setStatus('pending');
          setMessage(res.message || 'Payment is awaiting final confirmation from the payment provider.');
        }
      } else {
        setStatus('pending');
        setMessage(res.message || 'Awaiting status update from payment gateway.');
      }
    } catch {
      setStatus('pending');
      setMessage('Could not connect to payment verification service.');
    } finally {
      setIsLoading(false);
      setIsRetrying(false);
    }
  };

  useEffect(() => {
    checkStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  const handleRetryPayment = async () => {
    if (!reference) return;
    const paymentWindow = window.open('about:blank', '_blank');
    setIsRetrying(true);
    try {
      const res = await api.initiatePayment(reference);
      if (res.success && isSafePaymentUrl(res.data?.payment_url)) {
        if (paymentWindow && !paymentWindow.closed) {
          paymentWindow.location.href = res.data.payment_url;
        } else {
          window.open(res.data.payment_url, '_blank', 'noopener,noreferrer');
        }
      } else {
        alert(res.message || 'Unable to start payment session. Please try again.');
      }
    } catch {
      alert('Error connecting to payment gateway.');
    } finally {
      setIsRetrying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-50 text-[#06392f] rounded-3xl mx-auto flex items-center justify-center shadow-inner">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Verifying Payment...</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Please hold on while we verify your transaction status with the payment provider.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 space-y-8">
      {/* Status Hero Card */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs text-center space-y-6 relative overflow-hidden">
        {status === 'paid' && (
          <>
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl mx-auto flex items-center justify-center shadow-inner ring-8 ring-emerald-50/50">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                Payment Successful
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Thank You for Your Order!</h1>
              <p className="text-slate-500 text-sm max-w-md mx-auto">{message}</p>
            </div>
          </>
        )}

        {status === 'pending' && (
          <>
            <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-3xl mx-auto flex items-center justify-center shadow-inner ring-8 ring-amber-50/50">
              <Clock className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800">
                Awaiting Confirmation
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Payment In Progress</h1>
              <p className="text-slate-500 text-sm max-w-md mx-auto">{message}</p>
            </div>
          </>
        )}

        {(status === 'failed' || status === 'unknown') && (
          <>
            <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-3xl mx-auto flex items-center justify-center shadow-inner ring-8 ring-rose-50/50">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-800">
                Payment Not Completed
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Transaction Failed or Cancelled</h1>
              <p className="text-slate-500 text-sm max-w-md mx-auto">{message}</p>
            </div>
          </>
        )}

        {/* Transaction / Order Summary Details */}
        {orderDetails && (
          <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 text-left text-xs space-y-3">
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-200/60">
              <span className="text-slate-500">Order Number</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{orderDetails.order_no || 'N/A'}</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-200/60">
              <span className="text-slate-500">Order Reference</span>
              <span className="font-mono text-slate-700 truncate max-w-[200px]">
                {orderDetails.order_reference || reference}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-200/60">
              <span className="text-slate-500">Payment Status</span>
              <span
                className={`font-semibold capitalize px-2.5 py-0.5 rounded-full text-[11px] ${
                  status === 'paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : status === 'pending'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {orderDetails.payment_status || status}
              </span>
            </div>
            {orderDetails.total_price !== undefined && (
              <div className="flex justify-between items-center pt-1 text-sm font-black text-slate-900">
                <span>Total Amount</span>
                <span className="text-[#06392f] text-base">
                  ₦{Number(orderDetails.total_price).toLocaleString('en-NG')}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {status === 'paid' ? (
            <>
              <Link
                href="/dashboard?tab=orders"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#06392f] hover:bg-[#03231d] text-white font-semibold px-6 py-3 rounded-xl text-xs transition shadow-xs"
              >
                View My Orders <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-xl text-xs transition"
              >
                <ShoppingBag className="w-4 h-4" /> Continue Shopping
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => checkStatus(true)}
                disabled={isRetrying}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-3 rounded-xl text-xs transition cursor-pointer"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
                Check Status Again
              </button>

              <button
                type="button"
                onClick={handleRetryPayment}
                disabled={isRetrying}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#06392f] hover:bg-[#03231d] text-white font-semibold px-6 py-3 rounded-xl text-xs transition shadow-xs cursor-pointer"
              >
                {isRetrying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5" />
                )}
                Retry Payment
              </button>
            </>
          )}
        </div>

        <div className="pt-2 flex items-center justify-center gap-2 text-slate-400 text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Transactions processed securely with 256-bit SSL encryption</span>
        </div>
      </div>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-xl mx-auto px-4 py-24 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#06392f]" />
        </div>
      }
    >
      <PaymentStatusContent />
    </Suspense>
  );
}
