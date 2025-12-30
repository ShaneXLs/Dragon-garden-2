import type { DragonStats, Dragon } from '../types';
import { GAME_CONFIG } from './constants';

export const clampStat = (value: number): number => {
  return Math.max(0, Math.min(GAME_CONFIG.MAX_STAT_VALUE, value));
};

export const calculateBondLevel = (bondPoints: number): number => {
  return Math.floor(bondPoints / GAME_CONFIG.BOND_POINTS_PER_LEVEL);
};

export const applyStatDecay = (stats: DragonStats, minutesElapsed: number): DragonStats => {
  return {
    hunger: clampStat(stats.hunger - GAME_CONFIG.STAT_DECAY_RATE.hunger * minutesElapsed),
    energy: clampStat(stats.energy - GAME_CONFIG.STAT_DECAY_RATE.energy * minutesElapsed),
    cleanliness: clampStat(stats.cleanliness - GAME_CONFIG.STAT_DECAY_RATE.cleanliness * minutesElapsed),
    happiness: clampStat(stats.happiness - GAME_CONFIG.STAT_DECAY_RATE.happiness * minutesElapsed),
  };
};

export const canEvolveToBaby = (dragon: Dragon): boolean => {
  return dragon.stage === 'Egg';
};

export const canEvolveToTeen = (dragon: Dragon): boolean => {
  if (dragon.stage !== 'Baby') return false;
  const req = GAME_CONFIG.EVOLUTION_REQUIREMENTS.BabyToTeen;
  return dragon.bondLevel >= req.bondLevel && dragon.evolutionProgress.careStreak >= req.careStreak;
};

export const canEvolveToAdult = (dragon: Dragon): boolean => {
  if (dragon.stage !== 'Teen') return false;
  const req = GAME_CONFIG.EVOLUTION_REQUIREMENTS.TeenToAdult;
  return dragon.bondLevel >= req.bondLevel && dragon.evolutionProgress.minigamePlays >= req.minigamePlays;
};

export const formatTime = (ms: number): string => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};

export const getTimeUntilNextDay = (): number => {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setUTCHours(GAME_CONFIG.DAILY_QUEST_RESET_HOUR, 0, 0, 0);
  
  if (tomorrow <= now) {
    tomorrow.setDate(tomorrow.getDate() + 1);
  }
  
  return tomorrow.getTime() - now.getTime();
};

export const shouldResetDaily = (lastResetTime: number): boolean => {
  const now = Date.now();
  const lastResetDate = new Date(lastResetTime);
  const currentDate = new Date(now);
  
  lastResetDate.setUTCHours(GAME_CONFIG.DAILY_QUEST_RESET_HOUR, 0, 0, 0);
  currentDate.setUTCHours(GAME_CONFIG.DAILY_QUEST_RESET_HOUR, 0, 0, 0);
  
  return currentDate > lastResetDate;
};

export const getNextMerchantSpawnTime = (): number => {
  const now = new Date();
  const nextSpawn = new Date(now);
  nextSpawn.setUTCHours(GAME_CONFIG.MERCHANT_SPAWN_HOUR, 0, 0, 0);
  
  if (nextSpawn <= now) {
    nextSpawn.setDate(nextSpawn.getDate() + 1);
  }
  
  return nextSpawn.getTime();
};

export const isMerchantAvailable = (merchantState: { availableUntil: number }): boolean => {
  return Date.now() < merchantState.availableUntil;
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const randomElement = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

export const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};
