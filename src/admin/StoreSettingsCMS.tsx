import React, { useState } from 'react';
import { Save, CheckCircle2, Settings, ShieldAlert } from 'lucide-react';
import { StoreSettings } from '../types';
import { saveStoreSettings } from '../services/settings';

interface StoreSettingsCMSProps {
  storeSettings: StoreSettings;
  onUpdated: () => void;
}

export const StoreSettingsCMS: React.FC<StoreSettingsCMSProps> = ({
  storeSettings,
  onUpdated,
}) => {
  const [data, setData] = useState<StoreSettings>(
    JSON.parse(JSON.stringify(storeSettings))
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);

    try {
      await saveStoreSettings(data);
      setSaveMessage('Store configuration updated successfully!');
      onUpdated();
    } catch (e: any) {
      setSaveMessage('Failed to save: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">General Store Settings</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Global store identity, order number prefix, currency symbol, and contact info
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {saveMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Settings className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Core Store Parameters</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Store Brand Name</label>
            <input
              type="text"
              value={data.storeName || ''}
              onChange={(e) => setData({ ...data, storeName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-slate-900 text-xs font-medium focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Order ID Prefix (e.g. CELL-)
            </label>
            <input
              type="text"
              value={data.orderPrefix || ''}
              onChange={(e) => setData({ ...data, orderPrefix: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-slate-900 text-xs font-semibold font-mono focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Currency Symbol
            </label>
            <input
              type="text"
              value={data.currencySymbol || ''}
              onChange={(e) => setData({ ...data, currencySymbol: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-slate-900 text-xs font-medium focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Support Phone</label>
            <input
              type="text"
              value={data.phone || ''}
              onChange={(e) => setData({ ...data, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-slate-900 text-xs font-medium focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Store Support Email
            </label>
            <input
              type="email"
              value={data.email || ''}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-slate-900 text-xs font-medium focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
