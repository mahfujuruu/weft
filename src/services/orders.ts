import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase';
import { Order, OrderStatus, Product, ShippingMethod } from '../types';
import { fetchProducts } from './products';
import { fetchShippingMethods, fetchStoreSettings } from './settings';

const LOCAL_STORAGE_ORDERS_KEY = 'cell_orders_data';

function getLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_ORDERS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading local orders:', e);
  }
  return [];
}

function saveLocalOrders(orders: Order[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('Error saving local orders:', e);
  }
}

export function validateBangladeshiPhone(phone: string): boolean {
  if (!phone) return false;
  // Clean spaces, hyphens
  const cleaned = phone.replace(/[\s-]/g, '');
  // Matches 013-019 (11 digits) or +88013-+88019 or 88013-88019
  const regex = /^(?:\+88|88)?(01[3-9]\d{8})$/;
  return regex.test(cleaned);
}

export function formatBangladeshiPhone(phone: string): string {
  const cleaned = phone.replace(/[\s-]/g, '');
  const match = cleaned.match(/^(?:\+88|88)?(01[3-9]\d{8})$/);
  if (match) {
    return match[1];
  }
  return phone;
}

export interface CreateOrderPayload {
  customer: {
    name: string;
    phone: string;
    address: string;
    city: string;
    note?: string;
  };
  items: {
    productId: string;
    size: string;
    quantity: number;
  }[];
  shippingMethodId: string;
}

export interface OrderCreationResult {
  success: boolean;
  order?: Order;
  error?: string;
}

export async function submitOrder(payload: CreateOrderPayload): Promise<OrderCreationResult> {
  // Try server endpoint first for authoritative verification
  try {
    const response = await fetch('/api/order/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const result = await response.json();
      if (result.success && result.order) {
        // Sync local cache
        const current = getLocalOrders();
        current.unshift(result.order);
        saveLocalOrders(current);
        return { success: true, order: result.order };
      }
    }
  } catch (err) {
    console.warn('Backend order endpoint not reached, executing secure fallback:', err);
  }

  // Authoritative fallback calculation using local catalog truth
  try {
    const products = await fetchProducts();
    const shippingMethods = await fetchShippingMethods();
    const storeSettings = await fetchStoreSettings();

    if (!payload.items || payload.items.length === 0) {
      return { success: false, error: 'অন্তত একটি পণ্য সিলেক্ট করুন।' };
    }

    if (!payload.customer.name?.trim()) {
      return { success: false, error: 'অনুগ্রহ করে আপনার পুরো নাম লিখুন।' };
    }

    if (!validateBangladeshiPhone(payload.customer.phone)) {
      return {
        success: false,
        error: 'অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)।',
      };
    }

    if (!payload.customer.address?.trim()) {
      return { success: false, error: 'অনুগ্রহ করে আপনার বিস্তারিত ঠিকানা লিখুন।' };
    }

    const orderItems = [];
    let subtotal = 0;
    let totalQuantity = 0;

    for (const item of payload.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        return { success: false, error: 'নির্বাচিত পণ্য পাওয়া যায়নি।' };
      }
      if (!product.active) {
        return { success: false, error: `${product.name} বর্তমানে স্টক শেষ।` };
      }
      if (!product.availableSizes.includes(item.size)) {
        return { success: false, error: `${product.name} এর ${item.size} সাইজ উপলব্ধ নেই।` };
      }

      const availableStock = product.stock?.[item.size] ?? 0;
      if (availableStock < item.quantity) {
        return {
          success: false,
          error: `${product.name} (${item.size} সাইজ) পর্যাপ্ত স্টকে নেই। বর্তমান স্টক: ${availableStock} টি।`,
        };
      }

      const unitPrice = product.price;
      const lineSubtotal = unitPrice * item.quantity;
      subtotal += lineSubtotal;
      totalQuantity += item.quantity;

      orderItems.push({
        productId: product.id,
        productName: product.name,
        image: product.image.url,
        size: item.size,
        quantity: item.quantity,
        unitPrice,
        subtotal: lineSubtotal,
      });
    }

    // Shipping calculation & free shipping rule
    const selectedShipping =
      shippingMethods.find((s) => s.id === payload.shippingMethodId) || shippingMethods[0];
    let shippingCharge = selectedShipping ? selectedShipping.charge : 70;

    const freeShippingThreshold = storeSettings.freeShippingMinQty || 2;
    if (totalQuantity >= freeShippingThreshold) {
      shippingCharge = 0;
    }

    const discount = 0;
    const finalTotal = subtotal + shippingCharge - discount;

    const timestamp = new Date().toISOString();
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `${storeSettings.orderPrefix || 'CELL'}-${new Date().getFullYear()}-${randomSuffix}`;
    const orderId = 'ord-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      customer: {
        name: payload.customer.name.trim(),
        phone: formatBangladeshiPhone(payload.customer.phone),
        address: payload.customer.address.trim(),
        city: payload.customer.city?.trim() || selectedShipping?.name || 'Dhaka',
        note: payload.customer.note?.trim(),
      },
      items: orderItems,
      subtotal,
      shipping: shippingCharge,
      discount,
      total: finalTotal,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING',
      statusHistory: [
        {
          status: 'PENDING',
          timestamp,
          note: 'অর্ডার সফলভাবে গ্রহণ করা হয়েছে (Cash on Delivery)',
        },
      ],
      createdAt: timestamp,
      updatedAt: timestamp,
      shippingMethodId: selectedShipping?.id,
    };

    // Save to Firestore
    if (db) {
      try {
        await setDoc(doc(db, 'orders', orderId), newOrder);
      } catch (err) {
        console.warn('Firestore order save fallback:', err);
      }
    }

    // Update local cache
    const currentOrders = getLocalOrders();
    currentOrders.unshift(newOrder);
    saveLocalOrders(currentOrders);

    return { success: true, order: newOrder };
  } catch (e) {
    console.error('Order creation error:', e);
    return { success: false, error: 'অর্ডার সম্পন্ন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' };
  }
}

export async function fetchOrders(): Promise<Order[]> {
  if (db) {
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const list: Order[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }));
        saveLocalOrders(list);
        return list;
      }
    } catch (e) {
      console.warn('fetchOrders Firestore fallback:', e);
    }
  }
  return getLocalOrders();
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note?: string
): Promise<boolean> {
  const timestamp = new Date().toISOString();
  const historyEntry = {
    status: newStatus,
    timestamp,
    note: note || `Status updated to ${newStatus}`,
  };

  const current = getLocalOrders();
  const orderIndex = current.findIndex((o) => o.id === orderId);

  if (orderIndex >= 0) {
    const updatedOrder = {
      ...current[orderIndex],
      orderStatus: newStatus,
      updatedAt: timestamp,
      statusHistory: [...(current[orderIndex].statusHistory || []), historyEntry],
    };
    current[orderIndex] = updatedOrder;
    saveLocalOrders(current);

    if (db) {
      try {
        await setDoc(
          doc(db, 'orders', orderId),
          {
            orderStatus: newStatus,
            updatedAt: timestamp,
            statusHistory: updatedOrder.statusHistory,
          },
          { merge: true }
        );
      } catch (e) {
        console.warn('Firestore updateOrderStatus fallback:', e);
      }
    }
    return true;
  }
  return false;
}

export function exportOrdersToCSV(orders: Order[]): void {
  if (!orders.length) return;

  const headers = [
    'Order Number',
    'Date',
    'Customer Name',
    'Phone',
    'City/Area',
    'Address',
    'Items Summary',
    'Subtotal (BDT)',
    'Shipping (BDT)',
    'Total (BDT)',
    'Status',
    'Payment Method',
  ];

  const rows = orders.map((o) => {
    const itemsSummary = o.items
      .map((it) => `${it.productName} (${it.size}) x${it.quantity}`)
      .join('; ');

    return [
      `"${o.orderNumber}"`,
      `"${new Date(o.createdAt).toLocaleDateString()} ${new Date(o.createdAt).toLocaleTimeString()}"`,
      `"${(o.customer?.name || '').replace(/"/g, '""')}"`,
      `"${o.customer?.phone || ''}"`,
      `"${(o.customer?.city || '').replace(/"/g, '""')}"`,
      `"${(o.customer?.address || '').replace(/"/g, '""')}"`,
      `"${itemsSummary.replace(/"/g, '""')}"`,
      o.subtotal,
      o.shipping,
      o.total,
      `"${o.orderStatus}"`,
      `"${o.paymentMethod}"`,
    ].join(',');
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `CELL_Orders_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
