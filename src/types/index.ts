export type DragonElement = 'Fire' | 'Water' | 'Nature' | 'Air' | 'Crystal' | 'Shadow';

export type DragonPersonality = 'Brave' | 'Shy' | 'Playful' | 'Lazy' | 'Curious';

export type DragonStage = 'Egg' | 'Baby' | 'Teen' | 'Adult';

export type EggType = 'Mystery' | 'Element' | 'Seasonal';

export type EggStatus = 'Owned' | 'Incubating' | 'ReadyToHatch';

export type QuestType = 'Daily' | 'Story';

export type QuestStatus = 'Active' | 'Completed' | 'Claimed';

export type ItemCategory = 'Food' | 'Decor' | 'Habitat' | 'Toy' | 'Egg';

export type ShopItemCategory = 'Food' | 'Decor' | 'Habitat' | 'Toy' | 'Egg';

export interface Player {
  id: string;
  name: string;
  coins: number;
  crystals: number;
  unlockedZones: string[];
  createdAt: number;
  lastLoginAt: number;
  lastDailyResetTime: number;
}

export interface DragonStats {
  hunger: number;
  energy: number;
  cleanliness: number;
  happiness: number;
}

export interface DragonCosmetics {
  hasHorns: boolean;
  hasWings: boolean;
  tailType: 'basic' | 'fancy' | 'spiky';
  color?: string;
}

export interface Dragon {
  id: string;
  name: string;
  element: DragonElement;
  personality: DragonPersonality;
  stage: DragonStage;
  stats: DragonStats;
  bondPoints: number;
  bondLevel: number;
  likes: string[];
  cosmetics: DragonCosmetics;
  trailType: DragonElement;
  createdAt: number;
  lastCareTime: number;
  evolutionProgress: {
    careStreak: number;
    minigamePlays: number;
  };
}

export interface Egg {
  id: string;
  type: EggType;
  element?: DragonElement;
  incubationStart?: number;
  incubationEnd?: number;
  status: EggStatus;
  createdAt: number;
}

export interface QuestObjective {
  type: 'feed' | 'play' | 'collect_coins' | 'minigame' | 'hatch' | 'evolve' | 'customize';
  target: number;
  current: number;
  description: string;
}

export interface QuestReward {
  coins?: number;
  crystals?: number;
  items?: InventoryItem[];
}

export interface Quest {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  objectives: QuestObjective[];
  rewards: QuestReward;
  status: QuestStatus;
  expiresAt?: number;
  completedAt?: number;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: ShopItemCategory;
  price: {
    coins?: number;
    crystals?: number;
  };
  stock?: number;
  isSpecialDeal: boolean;
}

export interface InventoryItem {
  id: string;
  type: ItemCategory;
  name: string;
  description: string;
  quantity: number;
  icon?: string;
  effect?: {
    stat?: keyof DragonStats;
    amount?: number;
  };
}

export interface GardenPlacement {
  id: string;
  itemId: string;
  itemType: 'Decor' | 'Habitat';
  position: { x: number; y: number; z: number };
  rotation: number;
}

export interface GardenZone {
  id: string;
  name: string;
  background: string;
  unlocked: boolean;
  placements: GardenPlacement[];
}

export interface MerchantState {
  availableUntil: number;
  items: ShopItem[];
  lastRefreshTime: number;
}

export interface MinigameResult {
  success: boolean;
  score: number;
  rewards: {
    coins: number;
    bondPoints: number;
    statBonus?: Partial<DragonStats>;
  };
}
