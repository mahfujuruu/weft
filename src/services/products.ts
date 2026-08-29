import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase';
import { Product } from '../types';
import { DEFAULT_PRODUCTS } from '../data/defaults';

const LOCAL_STORAGE_KEY = 'cell_products_data';

function getLocalProducts(): Product[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading local products:', e);
  }
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  return DEFAULT_PRODUCTS;
}

function saveLocalProducts(products: Product[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(products));
  } catch (e) {
    console.error('Error saving local products:', e);
  }
}

export async function fetchProducts(): Promise<Product[]> {
  if (db) {
    try {
      const q = query(collection(db, 'products'), orderBy('sortOrder', 'asc'));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const items: Product[] = [];
        snapshot.forEach((d) => {
          items.push({ id: d.id, ...(d.data() as Omit<Product, 'id'>) });
        });
        saveLocalProducts(items);
        return items;
      }
    } catch (err) {
      console.warn('Firestore fetchProducts fallback to local/cache:', err);
    }
  }
  return getLocalProducts();
}

export async function fetchProductById(id: string): Promise<Product | null> {
  if (db) {
    try {
      const docRef = doc(db, 'products', id);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        return { id: snapshot.id, ...(snapshot.data() as Omit<Product, 'id'>) };
      }
    } catch (err) {
      console.warn('Firestore fetchProductById fallback:', err);
    }
  }
  const local = getLocalProducts();
  return local.find((p) => p.id === id) || null;
}

export async function saveProduct(product: Product): Promise<Product> {
  const now = new Date().toISOString();
  const productToSave: Product = {
    ...product,
    updatedAt: now,
    createdAt: product.createdAt || now,
  };

  if (db) {
    try {
      const docRef = doc(db, 'products', productToSave.id);
      await setDoc(docRef, productToSave, { merge: true });
    } catch (err) {
      console.warn('Firestore saveProduct fallback:', err);
    }
  }

  // Update local storage
  const current = getLocalProducts();
  const index = current.findIndex((p) => p.id === productToSave.id);
  if (index >= 0) {
    current[index] = productToSave;
  } else {
    current.push(productToSave);
  }
  saveLocalProducts(current);

  return productToSave;
}

export async function deleteProduct(productId: string): Promise<void> {
  if (db) {
    try {
      const docRef = doc(db, 'products', productId);
      await deleteDoc(docRef);
    } catch (err) {
      console.warn('Firestore deleteProduct fallback:', err);
    }
  }

  const current = getLocalProducts();
  const filtered = current.filter((p) => p.id !== productId);
  saveLocalProducts(filtered);
}

export async function reorderProducts(products: Product[]): Promise<void> {
  const updated = products.map((p, idx) => ({ ...p, sortOrder: idx + 1 }));
  saveLocalProducts(updated);

  if (db) {
    for (const p of updated) {
      try {
        await setDoc(doc(db, 'products', p.id), { sortOrder: p.sortOrder }, { merge: true });
      } catch (err) {
        console.warn('Firestore reorder err:', err);
      }
    }
  }
}
