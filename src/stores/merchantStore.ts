import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MerchantState, ShopItem } from '../types';
import { purchaseItem as purchaseFromFirestore } from '../services/merchant.service';

interface MerchantStoreState extends MerchantState {
  setMerchantState: (state: MerchantState) => void;
  purchaseItem: (itemId: string, userId: string) => Promise<ShopItem | null>;
  isAvailable: () => boolean;
}

export const useMerchantStore = create<MerchantStoreState>()(
  persist(
    (set, get) => ({
      availableUntil: 0,
      items: [],
      lastRefreshTime: 0,
      
      setMerchantState: (state) => set(state),
      
      purchaseItem: async (itemId, userId) => {
        const { items } = get();
        const item = items.find(i => i.id === itemId);
        
        if (!item) return null;
        if (item.stock !== undefined && item.stock <= 0) return null;
        
        await purchaseFromFirestore(userId, itemId);
        
        set((state) => ({
          items: state.items.map(i =>
            i.id === itemId && i.stock !== undefined
              ? { ...i, stock: i.stock - 1 }
              : i
          ),
        }));
        
        return item;
      },
      
      isAvailable: () => {
        const { availableUntil } = get();
        return Date.now() < availableUntil;
      },
    }),
    {
      name: 'merchant-storage',
    }
  )
);
