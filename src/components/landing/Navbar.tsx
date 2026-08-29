import React from 'react';
import { ShoppingBag, PhoneCall, Sparkles, ShieldCheck } from 'lucide-react';
import { StoreSettings } from '../../types';

interface NavbarProps {
  storeSettings?: StoreSettings;
  storeName?: string;
  phone?: string;
  itemCount?: number;
  onScrollToOrder?: () => void;
  onScrollToSizes?: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  storeSettings,
  storeName,
  phone,
  itemCount = 0,
  onScrollToOrder,
  onOpenAdmin,
}) => {
  const effectiveStoreName = storeName || storeSettings?.storeName || 'CELL';
  const effectivePhone = phone || storeSettings?.phone || '';

  const scrollToOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onScrollToOrder) {
      onScrollToOrder();
      return;
    }
    const el = document.getElementById('order-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md border-b border-neutral-800 shadow-md transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#top" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white font-extrabold tracking-widest text-xl shadow-sm group-hover:bg-[#008236] transition-colors">
            C
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-black text-2xl tracking-[0.18em] text-white leading-none">
              {effectiveStoreName}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#008236]">
              Premium Oxford
            </span>
          </div>
        </a>

        {/* Center Badges (Desktop) */}
        <div className="hidden md:flex items-center gap-3 text-xs font-semibold text-neutral-300">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-emerald-400 border border-neutral-800">
            <Sparkles className="w-3.5 h-3.5 text-[#008236]" />
            ২+ শার্টে ফ্রি ডেলিভারি
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-neutral-300 border border-neutral-800">
            <ShieldCheck className="w-3.5 h-3.5 text-[#008236]" />
            ১০০% ক্যাশ অন ডেলিভারি
          </span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {effectivePhone && (
            <a
              href={`tel:${effectivePhone.replace(/[^0-9+]/g, '')}`}
              className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-neutral-200 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-3.5 py-2 rounded-lg transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#008236]" />
              <span>{effectivePhone}</span>
            </a>
          )}

          <button
            onClick={scrollToOrder}
            className="inline-flex items-center gap-2 bg-[#008236] hover:bg-[#006e2e] active:scale-98 text-white px-4.5 py-2.5 rounded-lg font-semibold text-xs sm:text-sm shadow-sm shadow-[#008236]/25 transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>এখনই অর্ডার করুন</span>
            {itemCount > 0 && (
              <span className="ml-1 bg-black/30 text-white text-[11px] px-1.5 py-0.5 rounded-full font-bold">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
