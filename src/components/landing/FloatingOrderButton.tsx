import React from 'react';
import { ShoppingCart } from 'lucide-react';

interface FloatingOrderButtonProps {
  offerPrice: number;
  onScrollToOrder: () => void;
}

export const FloatingOrderButton: React.FC<FloatingOrderButtonProps> = ({
  offerPrice,
  onScrollToOrder,
}) => {
  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden animate-slide-up">
      <button
        onClick={onScrollToOrder}
        className="w-full bg-[#008236] hover:bg-[#006e2e] active:scale-98 text-white py-3.5 px-5 rounded-xl font-bold text-sm shadow-lg shadow-[#008236]/30 flex items-center justify-between transition-all cursor-pointer border border-[#008236]/40"
      >
        <span className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4" />
          <span>এখনই অর্ডার করুন</span>
        </span>
        <span className="bg-black/25 px-2.5 py-1 rounded-lg text-xs font-bold text-white">
          ৳{offerPrice}
        </span>
      </button>
    </div>
  );
};
