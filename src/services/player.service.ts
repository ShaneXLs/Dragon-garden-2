import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase.config';
import type { Player } from '../types';
import { GAME_CONFIG } from '../utils/constants';

export const createPlayer = async (userId: string): Promise<Player> => {
  const player: Player = {
    id: userId,
    name: `Dragon Tamer ${userId.slice(0, 6)}`,
    coins: GAME_CONFIG.STARTING_COINS,
    crystals: GAME_CONFIG.STARTING_CRYSTALS,
    unlockedZones: ['meadow'],
    createdAt: Date.now(),
    lastLoginAt: Date.now(),
    lastDailyResetTime: Date.now(),
  };

  await setDoc(doc(db, 'players', userId), player);
  return player;
};

export const getPlayer = async (userId: string): Promise<Player | null> => {
  const docRef = doc(db, 'players', userId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return docSnap.data() as Player;
  }
  return null;
};

export const updatePlayer = async (userId: string, updates: Partial<Player>): Promise<void> => {
  const docRef = doc(db, 'players', userId);
  await updateDoc(docRef, { ...updates, lastLoginAt: Date.now() });
};

export const updatePlayerResources = async (
  userId: string,
  coins: number,
  crystals: number
): Promise<void> => {
  await updatePlayer(userId, { coins, crystals });
};
