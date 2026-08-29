import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Facebook,
  Instagram,
  Lock,
} from 'lucide-react';
import { FooterSettings, StoreSettings } from '../../types';

interface FooterProps {
  footerSettings?: FooterSettings;
  storeSettings?: StoreSettings;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  footerSettings,
  storeSettings,
  onOpenAdmin,
}) => {
  const effectiveStoreName = storeSettings?.storeName || 'CELL';
  const effectiveBrandDescription =
    footerSettings?.brandDescription ||
    'প্রিমিয়াম কোয়ালিটি ১০০% কটন অক্সফোর্ড শার্ট। আধুনিক ও রুচিশীল পুরুষের সেরা পছন্দ।';
  const whatsappDigits = footerSettings?.whatsapp
    ? footerSettings.whatsapp.replace(/[^0-9]/g, '')
    : '';

  return (
    <footer className="bg-black text-neutral-300 pt-14 pb-8 border-t border-neutral-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-neutral-900">
          {/* Brand Info (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#008236] flex items-center justify-center text-white font-extrabold tracking-widest text-xl shadow-xs">
                C
              </div>
              <span className="font-serif font-black text-2xl tracking-[0.2em] text-white">
                {effectiveStoreName}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-normal pr-4">
              {effectiveBrandDescription}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-2.5 pt-2">
              {footerSettings?.facebook && (
                <a
                  href={footerSettings.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-[#008236] hover:text-white flex items-center justify-center text-neutral-400 transition-colors"
                  title="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {footerSettings?.instagram && (
                <a
                  href={footerSettings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-[#008236] hover:text-white flex items-center justify-center text-neutral-400 transition-colors"
                  title="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-[#008236] hover:text-white flex items-center justify-center text-neutral-400 transition-colors"
                  title="WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              কুইক লিংকস
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm font-normal text-neutral-400">
              {(footerSettings?.quickLinks || []).map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.url}
                    className="hover:text-[#008236] transition-colors inline-block"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              গ্রাহক সেবা
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm font-normal text-neutral-400">
              {(footerSettings?.supportLinks || []).map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.url}
                    className="hover:text-[#008236] transition-colors inline-block"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              যোগাযোগ করুন
            </h4>
            <div className="space-y-2.5 text-xs sm:text-sm text-neutral-400 font-normal">
              {footerSettings?.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#008236] shrink-0" />
                  <a href={`tel:${footerSettings.phone}`} className="hover:text-white transition-colors">
                    {footerSettings.phone}
                  </a>
                </div>
              )}
              {footerSettings?.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#008236] shrink-0" />
                  <a href={`mailto:${footerSettings.email}`} className="hover:text-white transition-colors">
                    {footerSettings.email}
                  </a>
                </div>
              )}
              {footerSettings?.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#008236] shrink-0 mt-0.5" />
                  <span>{footerSettings.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar with Admin Login portal trigger */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 font-normal">
          <p>{footerSettings?.copyrightText || '© 2026 CELL Bangladesh. All rights reserved.'}</p>

          <button
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-neutral-500 hover:text-[#008236] text-xs transition-colors cursor-pointer"
            title="CELL Admin CMS Management"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin Portal</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
