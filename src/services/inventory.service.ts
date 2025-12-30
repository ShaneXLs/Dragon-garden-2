import { collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase.config';
import type { InventoryItem } from '../types';

export const getInventory = async (userId: string): Promise<InventoryItem[]> => {
  const querySnapshot = await getDocs(collection(db, `inventory/${userId}/items`));
  return querySnapshot.docs.map(doc => doc.data() as InventoryItem);
};

export const addItem = async (
  userId: string,
  item: Omit<InventoryItem, 'quantity'>,
  quantity: number = 1
): Promise<void> => {
  const docRef = doc(db, `inventory/${userId}/items`, item.id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    const existing = docSnap.data() as InventoryItem;
    await updateDoc(docRef, {
      quantity: existing.quantity + quantity,
    });
  } else {
    await setDoc(docRef, {
      ...item,
      quantity,
    });
  }
};

export const removeItem = async (
  userId: string,
  itemId: string,
  quantity: number = 1
): Promise<void> => {
  const docRef = doc(db, `inventory/${userId}/items`, itemId);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    throw new Error('Item not found in inventory');
  }
  
  const existing = docSnap.data() as InventoryItem;
  const newQuantity = existing.quantity - quantity;
  
  if (newQuantity <= 0) {
    // Remove the item completely
    await setDoc(docRef, {
      ...existing,
      quantity: 0,
    });
  } else {
    await updateDoc(docRef, {
      quantity: newQuantity,
    });
  }
};

export const getItemQuantity = async (
  userId: string,
  itemId: string
): Promise<number> => {
  const docRef = doc(db, `inventory/${userId}/items`, itemId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    const item = docSnap.data() as InventoryItem;
    return item.quantity;
  }
  
  return 0;
};
