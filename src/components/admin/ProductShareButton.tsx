'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Globe2, MessageCircle, Share2 } from 'lucide-react';
import { Product } from '@/types';
import {
  getProductFacebookUrl,
  getProductShareText,
  getProductWhatsAppUrl,
  getPublicProductUrl,
} from '@/lib/productSharing';

interface ProductShareButtonProps {
  product: Product;
  compact?: boolean;
}

export const ProductShareButton: React.FC<ProductShareButtonProps> = ({ product, compact = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  const openExternal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getPublicProductUrl(product));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
    setIsOpen(false);
  };

  const nativeShare = async () => {
    if (!navigator.share) {
      setIsOpen(true);
      return;
    }
    try {
      await navigator.share({
        title: product.title,
        text: getProductShareText(product),
        url: getPublicProductUrl(product),
      });
      setIsOpen(false);
    } catch (error) {
      // Closing the native share sheet is a normal user action.
      if ((error as DOMException)?.name !== 'AbortError') setIsOpen(true);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        title={`Share ${product.title}`}
        aria-label={`Share ${product.title}`}
        aria-expanded={isOpen}
        className={compact
          ? 'inline-flex items-center justify-center p-1.5 rounded-lg text-slate-500 hover:text-[#06392f] hover:bg-emerald-50 border border-transparent hover:border-emerald-200/60 transition cursor-pointer'
          : 'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#06392f] bg-emerald-50 border border-emerald-200/60 hover:bg-emerald-100 transition cursor-pointer'}
      >
        <Share2 className={compact ? 'w-3.5 h-3.5' : 'w-3.5 h-3.5'} />
        {!compact && 'Share'}
      </button>

      {copied && (
        <span className="absolute right-0 bottom-full mb-2 z-30 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg">
          Link copied
        </span>
      )}

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 z-40 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          <button type="button" onClick={nativeShare} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
            <Share2 className="h-3.5 w-3.5 text-[#06392f]" />
            Share to apps
          </button>
          <button type="button" onClick={() => openExternal(getProductWhatsAppUrl(product))} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 cursor-pointer">
            <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
            WhatsApp message
          </button>
          <button type="button" onClick={() => openExternal(getProductFacebookUrl(product))} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 cursor-pointer">
            <Globe2 className="h-3.5 w-3.5 text-[#1877F2]" />
            Facebook
          </button>
          <button type="button" onClick={copyLink} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
            Copy product link
          </button>
        </div>
      )}
    </div>
  );
};
