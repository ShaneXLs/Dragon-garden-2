import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InventoryItem } from '../types';
import { addItem as addToFirestore, removeItem as removeFromFirestore } from '../services/inventory.service';

interface InventoryState {
  items: InventoryItem[];
  
  setItems: (items: InventoryItem[]) => void;
  addItem: (item: Omit<InventoryItem, 'quantity'>, quantity: number, userId: string) => void;
  removeItem: (itemId: string, quantity: number, userId: string) => void;
  getItem: (itemId: string) => InventoryItem | null;
  hasItem: (itemId: string, quantity: number) => boolean;
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      items: [],
      
      setItems: (items) => set({ items }),
      
      addItem: (item, quantity, userId) => {
        const { items } = get();
        const existing = items.find(i => i.id === item.id);
        
        if (existing) {
          set({
            items: items.map(i =>
              i.id === item.id
                ? { ...i, quantity: i.quantity + quantity }
                : i
            ),
          });
        } else {
          set({
            items: [...items, { ...item, quantity }],
          });
        }
        
        addToFirestore(userId, item, quantity);
      },
      
      removeItem: (itemId, quantity, userId) => {
        const { items } = get();
        const item = items.find(i => i.id === itemId);
        
        if (!item) return;
        
        const newQuantity = item.quantity - quantity;
        
        if (newQuantity <= 0) {
          set({
            items: items.filter(i => i.id !== itemId),
          });
        } else {
          set({
            items: items.map(i =>
              i.id === itemId ? { ...i, quantity: newQuantity } : i
            ),
          });
        }
        
        removeFromFirestore(userId, itemId, quantity);
      },
      
      getItem: (itemId) => {
        const { items } = get();
        return items.find(i => i.id === itemId) || null;
      },
      
      hasItem: (itemId, quantity) => {
        const item = get().getItem(itemId);
        return item ? item.quantity >= quantity : false;
      },
    }),
    {
      name: 'inventory-storage',
    }
  )
);
