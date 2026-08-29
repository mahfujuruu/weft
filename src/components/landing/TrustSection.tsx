import React from 'react';
import { ShieldCheck, Truck, Banknote, RefreshCw, Award, HeartHandshake } from 'lucide-react';
import { TrustItem } from '../../types';

interface TrustSectionProps {
  title?: string;
  items: TrustItem[];
}

export const TrustSection: React.FC<TrustSectionProps> = ({ title, items }) => {
  if (!items || items.length === 0) return null;

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'shield-check':
        return <ShieldCheck className="w-6 h-6 text-[#008236] group-hover:text-white transition-colors" />;
      case 'truck':
        return <Truck className="w-6 h-6 text-[#008236] group-hover:text-white transition-colors" />;
      case 'banknote':
        return <Banknote className="w-6 h-6 text-[#008236] group-hover:text-white transition-colors" />;
      case 'refresh-cw':
        return <RefreshCw className="w-6 h-6 text-[#008236] group-hover:text-white transition-colors" />;
      case 'award':
        return <Award className="w-6 h-6 text-[#008236] group-hover:text-white transition-colors" />;
      default:
        return <HeartHandshake className="w-6 h-6 text-[#008236] group-hover:text-white transition-colors" />;
    }
  };

  return (
    <section id="trust" className="py-12 sm:py-16 bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {title && (
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-normal">
              আমাদের প্রতিটি শার্ট সর্বোচ্চ যত্ন ও সততার সাথে প্রস্তুত করা হয়
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col items-center text-center group"
            >
              <div className="w-12 h-12 rounded-lg bg-[#008236]/10 border border-[#008236]/20 flex items-center justify-center mb-4 group-hover:bg-[#008236] transition-colors">
                {renderIcon(item.icon)}
              </div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-1.5">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
