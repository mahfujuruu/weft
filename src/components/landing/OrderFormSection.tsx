import React, { useState } from 'react';
import {
  ShoppingCart,
  Plus,
  Minus,
  Check,
  Truck,
  ShieldCheck,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  Product,
  ShippingMethod,
  SelectedProductSelection,
  StoreSettings,
  Order,
} from '../../types';
import {
  validateBangladeshiPhone,
  submitOrder,
  CreateOrderPayload,
} from '../../services/orders';

interface OrderFormSectionProps {
  products: Product[];
  shippingMethods: ShippingMethod[];
  storeSettings?: StoreSettings;
  selectedItems: SelectedProductSelection[];
  onToggleProduct: (productId: string) => void;
  onUpdateSize: (productId: string, size: string) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onOrderSuccess: (order: Order) => void;
}

export const OrderFormSection: React.FC<OrderFormSectionProps> = ({
  products,
  shippingMethods,
  storeSettings,
  selectedItems,
  onToggleProduct,
  onUpdateSize,
  onUpdateQuantity,
  onOrderSuccess,
}) => {
  const activeProducts = products.filter((p) => p.active);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [note, setNote] = useState('');
  const [selectedShippingId, setSelectedShippingId] = useState<string>(
    shippingMethods[0]?.id || 'inside-dhaka'
  );

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Validation helpers
  const isPhoneTouched = phone.length > 0;
  const isPhoneValid = validateBangladeshiPhone(phone);

  // Calculate live totals
  let subtotal = 0;
  let totalQty = 0;

  selectedItems.forEach((item) => {
    const prod = products.find((p) => p.id === item.productId);
    if (prod) {
      subtotal += prod.price * item.quantity;
      totalQty += item.quantity;
    }
  });

  const selectedShipping =
    shippingMethods.find((s) => s.id === selectedShippingId) || shippingMethods[0];
  const baseShippingCharge = selectedShipping ? selectedShipping.charge : 70;

  // Free shipping rule: 2 or more shirts = Free delivery
  const isFreeShipping = totalQty >= (storeSettings?.freeShippingMinQty ?? 2);
  const shippingCharge = isFreeShipping ? 0 : baseShippingCharge;
  const grandTotal = subtotal + shippingCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validations
    if (selectedItems.length === 0) {
      setFormError('অনুগ্রহ করে অন্তত একটি শার্টের কালার ও সাইজ সিলেক্ট করুন।');
      return;
    }

    if (!name.trim()) {
      setFormError('অনুগ্রহ করে আপনার পুরো নাম লিখুন।');
      return;
    }

    if (!isPhoneValid) {
      setFormError('অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)।');
      return;
    }

    if (!address.trim()) {
      setFormError('অনুগ্রহ করে আপনার সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।');
      return;
    }

    // Verify stock availability
    for (const sel of selectedItems) {
      const prod = products.find((p) => p.id === sel.productId);
      if (prod) {
        const available = prod.stock?.[sel.size] ?? 10;
        if (available < sel.quantity) {
          setFormError(
            `${prod.name} (${sel.size} সাইজ) স্টকে পর্যাপ্ত নেই। অনুগ্রহ করে অন্য সাইজ অথবা কালার নির্বাচন করুন।`
          );
          return;
        }
      }
    }

    setSubmitting(true);

    const payload: CreateOrderPayload = {
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim() || selectedShipping?.name || 'Dhaka',
        note: note.trim(),
      },
      items: selectedItems.map((it) => ({
        productId: it.productId,
        size: it.size,
        quantity: it.quantity,
      })),
      shippingMethodId: selectedShippingId,
    };

    try {
      const result = await submitOrder(payload);
      if (result.success && result.order) {
        onOrderSuccess(result.order);
      } else {
        setFormError(result.error || 'অর্ডার সম্পন্ন হতে ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    } catch (err: any) {
      console.error('Order submit error:', err);
      setFormError('নেটওয়ার্ক সমস্যা। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="order-form" className="py-12 sm:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#008236]/10 text-[#008236] text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#008236]" />
            <span>Fast 1-Click Checkout</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            আপনার পছন্দের কালার ও সাইজ নির্বাচন করে অর্ডার করুন
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 font-normal max-w-xl mx-auto">
            কোনো অগ্রিম পেমেন্ট নেই! পণ্য হাতে পেয়ে কোয়ালিটি দেখে সম্পূর্ণ ক্যাশ অন ডেলিভারিতে মূল্য পরিশোধ করুন।
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: SELECTED PRODUCTS & SIZE PICKER (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-black text-white text-xs flex items-center justify-center font-bold">
                    ১
                  </span>
                  <span>আপনার পছন্দের শার্ট ও সাইজ সিলেক্ট করুন</span>
                </h3>
                <span className="text-xs font-semibold text-[#008236] bg-[#008236]/10 px-2.5 py-1 rounded-md">
                  {selectedItems.length} টি সিলেক্টেড
                </span>
              </div>

              {/* Product list with selector checkboxes */}
              <div className="space-y-3.5">
                {activeProducts.map((product) => {
                  const selection = selectedItems.find((s) => s.productId === product.id);
                  const isSelected = !!selection;
                  const currentSize = selection?.size || product.availableSizes[1] || 'L';
                  const currentQty = selection?.quantity || 1;

                  return (
                    <div
                      key={product.id}
                      className={`p-4 rounded-xl border transition-all ${
                        isSelected
                          ? 'border-[#008236] bg-[#008236]/5 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Checkbox */}
                        <button
                          type="button"
                          onClick={() => onToggleProduct(product.id)}
                          className={`mt-1 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#008236] text-white shadow-xs'
                              : 'bg-white border border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>

                        {/* Thumbnail */}
                        <div
                          onClick={() => onToggleProduct(product.id)}
                          className="w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200 cursor-pointer"
                        >
                          <img
                            src={product.image.url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>

                        {/* Product Title & Price */}
                        <div className="grow">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <h4
                              onClick={() => onToggleProduct(product.id)}
                              className="font-bold text-sm sm:text-base text-slate-900 cursor-pointer hover:text-[#008236]"
                            >
                              {product.name}
                            </h4>
                            <div className="text-right">
                              <span className="font-bold text-sm sm:text-base text-slate-900">
                                ৳{product.price}
                              </span>
                              {product.originalPrice > product.price && (
                                <span className="ml-1.5 text-xs text-slate-400 line-through">
                                  ৳{product.originalPrice}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Size Selection & Quantity (Shown when selected) */}
                          {isSelected ? (
                            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                              {/* Sizes */}
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  সাইজ সিলেক্ট করুন:
                                </label>
                                <div className="flex items-center gap-1.5">
                                  {product.availableSizes.map((size) => {
                                    const stockQty = product.stock?.[size] ?? 10;
                                    const isOut = stockQty <= 0;
                                    const isChosen = currentSize === size;

                                    return (
                                      <button
                                        key={size}
                                        type="button"
                                        disabled={isOut}
                                        onClick={() => onUpdateSize(product.id, size)}
                                        className={`min-w-8 h-7 px-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
                                          isChosen
                                            ? 'bg-[#008236] text-white shadow-xs'
                                            : isOut
                                            ? 'bg-slate-100 text-slate-300 line-through cursor-not-allowed'
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                        }`}
                                      >
                                        {size}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Quantity Stepper */}
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5 text-right sm:text-left">
                                  পরিমাণ:
                                </label>
                                <div className="inline-flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQuantity(product.id, -1)}
                                    className="w-6 h-6 rounded-md bg-white shadow-xs flex items-center justify-center text-slate-700 hover:bg-slate-50 active:scale-95 cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="w-7 text-center font-bold text-xs sm:text-sm text-slate-900">
                                    {currentQty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQuantity(product.id, 1)}
                                    className="w-6 h-6 rounded-md bg-white shadow-xs flex items-center justify-center text-slate-700 hover:bg-slate-50 active:scale-95 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onToggleProduct(product.id)}
                              className="mt-2 text-xs font-semibold text-[#008236] hover:text-[#006e2e] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>অর্ডারে এই কালার যোগ করুন</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Free delivery prompt banner inside selection box */}
              {!isFreeShipping && (
                <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    আরেকটি শার্ট যোগ করলেই ডেলিভারি চার্জ সম্পূর্ণ ফ্রি হয়ে যাবে!
                  </span>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: CUSTOMER DETAILS & ORDER SUMMARY (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-black text-white text-xs flex items-center justify-center font-bold">
                    ২
                  </span>
                  <span>ডেলিভারি তথ্য দিন</span>
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008236] bg-[#008236]/10 px-2 py-0.5 rounded-md">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#008236]" />
                  ক্যাশ অন ডেলিভারি
                </span>
              </div>

              {/* Form Fields */}
              <div className="space-y-3.5">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    আপনার নাম লিখুন <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name || ''}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: তানভীর আহমেদ"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#008236] focus:outline-none text-xs sm:text-sm font-medium text-slate-900 transition-all"
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex justify-between items-center">
                    <span>
                      আপনার মোবাইল নাম্বার লিখুন <span className="text-rose-500">*</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-400">১১ ডিজিট</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone || ''}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium text-slate-900 focus:outline-none transition-all ${
                      isPhoneTouched && !isPhoneValid
                        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                        : isPhoneValid
                        ? 'border-[#008236]/60 bg-[#008236]/5 focus:border-[#008236]'
                        : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#008236]'
                    }`}
                  />
                  {isPhoneTouched && !isPhoneValid && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">
                      সঠিক মোবাইল নাম্বার প্রদান করুন (যেমন: 017XXXXXXXX)
                    </p>
                  )}
                </div>

                {/* Full Address */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    আপনার সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address || ''}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="বাসা/হোল্ডিং নং, রোড নং, এলাকা, থানা/উপজেলা ও জেলা"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#008236] focus:outline-none text-xs sm:text-sm font-medium text-slate-900 transition-all resize-none"
                  />
                </div>

                {/* Delivery Location Radios */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    ডেলিভারি এলাকা সিলেক্ট করুন <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {shippingMethods.map((ship) => {
                      const isChosen = selectedShippingId === ship.id;
                      return (
                        <div
                          key={ship.id}
                          onClick={() => setSelectedShippingId(ship.id)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all flex flex-col justify-between ${
                            isChosen
                              ? 'border-[#008236] bg-[#008236]/5 shadow-xs'
                              : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-900">
                              {ship.name.split('(')[0]}
                            </span>
                            <div
                              className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                                isChosen ? 'border-[#008236] bg-[#008236]' : 'border-slate-300'
                              }`}
                            >
                              {isChosen && <div className="w-1 h-1 rounded-full bg-white" />}
                            </div>
                          </div>
                          <div className="mt-1 flex items-baseline justify-between">
                            <span className="text-[11px] text-slate-500">
                              {ship.estimatedTime || 'ডেলিভারি'}
                            </span>
                            <span className="font-bold text-xs text-slate-900">
                              {isFreeShipping ? (
                                <span className="text-[#008236] font-bold">ফ্রি (৳0)</span>
                              ) : (
                                `৳${ship.charge}`
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Note */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    বিশেষ নির্দেশনা (অপশনাল)
                  </label>
                  <input
                    type="text"
                    value={note || ''}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="যেমন: বিকাল ৫টার পর ডেলিভারি দিবেন"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#008236] focus:outline-none text-xs font-medium text-slate-900"
                  />
                </div>
              </div>

              {/* Order Breakdown Calculation */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>মোট শার্টের মূল্য ({totalQty} পিস):</span>
                  <span className="font-bold text-slate-900">৳{subtotal}</span>
                </div>
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>ডেলিভারি চার্জ:</span>
                  {isFreeShipping ? (
                    <span className="font-bold text-[#008236] bg-[#008236]/15 px-2 py-0.5 rounded-md text-[11px]">
                      ফ্রি ডেলিভারি
                    </span>
                  ) : (
                    <span className="font-bold text-slate-900">৳{shippingCharge}</span>
                  )}
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline text-slate-900">
                  <span className="text-sm font-bold">সর্বমোট প্রদেয়:</span>
                  <span className="text-xl font-bold text-[#008236]">৳{grandTotal}</span>
                </div>
              </div>

              {/* Error banner */}
              {formError && (
                <div className="p-3 bg-rose-50 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Primary 1-Click Order Button */}
              <button
                type="submit"
                disabled={submitting || selectedItems.length === 0}
                className="w-full py-3.5 rounded-lg bg-[#008236] hover:bg-[#006e2e] active:scale-98 disabled:opacity-50 text-white font-bold text-base shadow-sm shadow-[#008236]/25 transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                {submitting ? (
                  <>
                    <Clock className="w-5 h-5 animate-spin" />
                    <span>অর্ডার প্রসেস হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5 transition-transform group-hover:scale-105" />
                    <span>অর্ডার সম্পন্ন করুন ৳{grandTotal}</span>
                  </>
                )}
              </button>

              <div className="text-center">
                <p className="text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#008236]" />
                  সম্পূর্ণ ক্যাশ অন ডেলিভারি | ৭ দিনে সহজ সাইজ এক্সচেঞ্জ সুবিধা
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
