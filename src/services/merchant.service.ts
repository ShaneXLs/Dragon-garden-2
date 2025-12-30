import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase.config';
import type { MerchantState, ShopItem } from '../types';
import { generateId, randomInt, getNextMerchantSpawnTime } from '../utils/helpers';
import { GAME_CONFIG, DECORATIONS } from '../utils/constants';

export const generateMerchantInventory = (): ShopItem[] => {
  const items: ShopItem[] = [];
  
  // Food Bundle
  items.push({
    id: generateId(),
    name: 'Food Bundle',
    description: 'Assorted food items for your dragons',
    category: 'Food',
    price: { coins: 50 },
    stock: 5,
    isSpecialDeal: false,
  });
  
  // Random decoration
  const randomDecor = DECORATIONS[randomInt(0, DECORATIONS.length - 1)];
  items.push({
    id: generateId(),
    name: randomDecor.name,
    description: 'Decorative item for your garden',
    category: 'Decor',
    price: { coins: randomDecor.price },
    stock: 3,
    isSpecialDeal: false,
  });
  
  // Mystery Egg
  items.push({
    id: generateId(),
    name: 'Mystery Egg',
    description: 'A mysterious egg with unknown element',
    category: 'Egg',
    price: { coins: 100 },
    stock: 2,
    isSpecialDeal: false,
  });
  
  // Element Egg
  items.push({
    id: generateId(),
    name: 'Element Egg',
    description: 'Choose your dragon element',
    category: 'Egg',
    price: { coins: 150, crystals: 1 },
    stock: 1,
    isSpecialDeal: false,
  });
  
  // Toy/Game item
  items.push({
    id: generateId(),
    name: 'Dragon Toy',
    description: 'A fun toy for your dragon',
    category: 'Toy',
    price: { coins: 75 },
    stock: 3,
    isSpecialDeal: false,
  });
  
  // Special Deal - Seasonal Egg
  if (Math.random() > 0.5) {
    items.push({
      id: generateId(),
      name: 'Seasonal Egg',
      description: 'A rare seasonal dragon egg!',
      category: 'Egg',
      price: { crystals: 5 },
      stock: 1,
      isSpecialDeal: true,
    });
  }
  
  return items;
};

export const getMerchantState = async (userId: string): Promise<MerchantState | null> => {
  const docRef = doc(db, 'merchant', userId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return docSnap.data() as MerchantState;
  }
  return null;
};

export const initializeMerchant = async (userId: string): Promise<MerchantState> => {
  const nextSpawnTime = getNextMerchantSpawnTime();
  const availableUntil = nextSpawnTime + GAME_CONFIG.MERCHANT_AVAILABILITY_DURATION;
  
  const merchantState: MerchantState = {
    availableUntil,
    items: generateMerchantInventory(),
    lastRefreshTime: Date.now(),
  };
  
  const docRef = doc(db, 'merchant', userId);
  await setDoc(docRef, merchantState);
  
  return merchantState;
};

export const refreshMerchant = async (userId: string): Promise<MerchantState> => {
  return initializeMerchant(userId);
};

export const purchaseItem = async (
  userId: string,
  itemId: string
): Promise<void> => {
  const merchantState = await getMerchantState(userId);
  if (!merchantState) throw new Error('Merchant not initialized');
  
  const itemIndex = merchantState.items.findIndex(item => item.id === itemId);
  if (itemIndex === -1) throw new Error('Item not found');
  
  const item = merchantState.items[itemIndex];
  if (item.stock !== undefined && item.stock <= 0) {
    throw new Error('Item out of stock');
  }
  
  // Decrease stock
  if (item.stock !== undefined) {
    merchantState.items[itemIndex].stock = item.stock - 1;
  }
  
  const docRef = doc(db, 'merchant', userId);
  await setDoc(docRef, merchantState);
};
