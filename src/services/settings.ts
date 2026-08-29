import { doc, getDoc, setDoc, getDocs, collection } from 'firebase/firestore';
import { db } from './firebase';
import {
  HomepageSettings,
  SizeChart,
  ShippingMethod,
  FAQItem,
  StoreSettings,
  FooterSettings,
} from '../types';
import {
  DEFAULT_HOMEPAGE,
  DEFAULT_SIZE_CHART,
  DEFAULT_SHIPPING_METHODS,
  DEFAULT_FAQS,
  DEFAULT_STORE_SETTINGS,
  DEFAULT_FOOTER,
} from '../data/defaults';

// Local storage keys
const KEY_HOMEPAGE = 'cell_cms_homepage';
const KEY_SIZE_CHART = 'cell_cms_size_chart';
const KEY_SHIPPING = 'cell_cms_shipping';
const KEY_FAQS = 'cell_cms_faqs';
const KEY_STORE = 'cell_cms_store_settings';
const KEY_FOOTER = 'cell_cms_footer';

function getLocalItem<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error(`Error reading ${key}:`, e);
  }
  localStorage.setItem(key, JSON.stringify(defaultValue));
  return defaultValue;
}

function saveLocalItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key}:`, e);
  }
}

// HOMEPAGE
export async function fetchHomepageSettings(): Promise<HomepageSettings> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'siteSettings', 'homepage'));
      if (snap.exists()) {
        const data = snap.data() as HomepageSettings;
        saveLocalItem(KEY_HOMEPAGE, data);
        return data;
      }
    } catch (e) {
      console.warn('fetchHomepageSettings fallback:', e);
    }
  }
  return getLocalItem<HomepageSettings>(KEY_HOMEPAGE, DEFAULT_HOMEPAGE);
}

export async function saveHomepageSettings(settings: HomepageSettings): Promise<void> {
  saveLocalItem(KEY_HOMEPAGE, settings);
  if (db) {
    try {
      await setDoc(doc(db, 'siteSettings', 'homepage'), settings, { merge: true });
    } catch (e) {
      console.warn('saveHomepageSettings fallback:', e);
    }
  }
}

// SIZE CHART
export async function fetchSizeChart(): Promise<SizeChart> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'sizeCharts', 'default'));
      if (snap.exists()) {
        const data = snap.data() as SizeChart;
        saveLocalItem(KEY_SIZE_CHART, data);
        return data;
      }
    } catch (e) {
      console.warn('fetchSizeChart fallback:', e);
    }
  }
  return getLocalItem<SizeChart>(KEY_SIZE_CHART, DEFAULT_SIZE_CHART);
}

export async function saveSizeChart(chart: SizeChart): Promise<void> {
  saveLocalItem(KEY_SIZE_CHART, chart);
  if (db) {
    try {
      await setDoc(doc(db, 'sizeCharts', 'default'), chart, { merge: true });
    } catch (e) {
      console.warn('saveSizeChart fallback:', e);
    }
  }
}

// SHIPPING METHODS
export async function fetchShippingMethods(): Promise<ShippingMethod[]> {
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'shippingMethods'));
      if (!snap.empty) {
        const list: ShippingMethod[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...(d.data() as Omit<ShippingMethod, 'id'>) }));
        saveLocalItem(KEY_SHIPPING, list);
        return list;
      }
    } catch (e) {
      console.warn('fetchShippingMethods fallback:', e);
    }
  }
  return getLocalItem<ShippingMethod[]>(KEY_SHIPPING, DEFAULT_SHIPPING_METHODS);
}

export async function saveShippingMethods(methods: ShippingMethod[]): Promise<void> {
  saveLocalItem(KEY_SHIPPING, methods);
  if (db) {
    for (const m of methods) {
      try {
        await setDoc(doc(db, 'shippingMethods', m.id), m, { merge: true });
      } catch (e) {
        console.warn('saveShippingMethod fallback:', e);
      }
    }
  }
}

// FAQS
export async function fetchFAQs(): Promise<FAQItem[]> {
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'faqs'));
      if (!snap.empty) {
        const list: FAQItem[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...(d.data() as Omit<FAQItem, 'id'>) }));
        list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
        saveLocalItem(KEY_FAQS, list);
        return list;
      }
    } catch (e) {
      console.warn('fetchFAQs fallback:', e);
    }
  }
  return getLocalItem<FAQItem[]>(KEY_FAQS, DEFAULT_FAQS);
}

export async function saveFAQs(faqs: FAQItem[]): Promise<void> {
  saveLocalItem(KEY_FAQS, faqs);
  if (db) {
    for (const f of faqs) {
      try {
        await setDoc(doc(db, 'faqs', f.id), f, { merge: true });
      } catch (e) {
        console.warn('saveFAQ fallback:', e);
      }
    }
  }
}

// STORE SETTINGS
export async function fetchStoreSettings(): Promise<StoreSettings> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'siteSettings', 'store'));
      if (snap.exists()) {
        const data = snap.data() as StoreSettings;
        saveLocalItem(KEY_STORE, data);
        return data;
      }
    } catch (e) {
      console.warn('fetchStoreSettings fallback:', e);
    }
  }
  return getLocalItem<StoreSettings>(KEY_STORE, DEFAULT_STORE_SETTINGS);
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  saveLocalItem(KEY_STORE, settings);
  if (db) {
    try {
      await setDoc(doc(db, 'siteSettings', 'store'), settings, { merge: true });
    } catch (e) {
      console.warn('saveStoreSettings fallback:', e);
    }
  }
}

// FOOTER SETTINGS
export async function fetchFooterSettings(): Promise<FooterSettings> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'siteSettings', 'footer'));
      if (snap.exists()) {
        const data = snap.data() as FooterSettings;
        saveLocalItem(KEY_FOOTER, data);
        return data;
      }
    } catch (e) {
      console.warn('fetchFooterSettings fallback:', e);
    }
  }
  return getLocalItem<FooterSettings>(KEY_FOOTER, DEFAULT_FOOTER);
}

export async function saveFooterSettings(settings: FooterSettings): Promise<void> {
  saveLocalItem(KEY_FOOTER, settings);
  if (db) {
    try {
      await setDoc(doc(db, 'siteSettings', 'footer'), settings, { merge: true });
    } catch (e) {
      console.warn('saveFooterSettings fallback:', e);
    }
  }
}
