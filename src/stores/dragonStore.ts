import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Dragon, DragonStats, DragonStage } from '../types';
import { updateDragon, evolveDragon as evolveInFirestore } from '../services/dragon.service';
import { GAME_CONFIG } from '../utils/constants';
import { clampStat, calculateBondLevel, canEvolveToTeen, canEvolveToAdult } from '../utils/helpers';

interface DragonState {
  dragons: Dragon[];
  activeDragonId: string | null;
  
  setDragons: (dragons: Dragon[]) => void;
  addDragon: (dragon: Dragon) => void;
  setActiveDragon: (dragonId: string) => void;
  getActiveDragon: () => Dragon | null;
  
  updateDragonStats: (dragonId: string, stats: Partial<DragonStats>) => void;
  feed: (dragonId: string, userId: string) => void;
  wash: (dragonId: string, userId: string) => void;
  pet: (dragonId: string, userId: string) => void;
  play: (dragonId: string, userId: string) => void;
  
  addBondPoints: (dragonId: string, points: number, userId: string) => void;
  incrementMinigamePlays: (dragonId: string, userId: string) => void;
  incrementCareStreak: (dragonId: string, userId: string) => void;
  
  evolveDragon: (dragonId: string, userId: string) => Promise<boolean>;
  
  applyStatDecay: (dragonId: string, minutes: number, userId: string) => void;
}

export const useDragonStore = create<DragonState>()(
  persist(
    (set, get) => ({
      dragons: [],
      activeDragonId: null,
      
      setDragons: (dragons) => set({ dragons }),
      
      addDragon: (dragon) => set((state) => ({
        dragons: [...state.dragons, dragon],
        activeDragonId: state.activeDragonId || dragon.id,
      })),
      
      setActiveDragon: (dragonId) => set({ activeDragonId: dragonId }),
      
      getActiveDragon: () => {
        const { dragons, activeDragonId } = get();
        return dragons.find(d => d.id === activeDragonId) || null;
      },
      
      updateDragonStats: (dragonId, stats) => {
        set((state) => ({
          dragons: state.dragons.map(d =>
            d.id === dragonId
              ? { ...d, stats: { ...d.stats, ...stats } }
              : d
          ),
        }));
      },
      
      feed: (dragonId, userId) => {
        const { dragons, updateDragonStats } = get();
        const dragon = dragons.find(d => d.id === dragonId);
        if (!dragon) return;
        
        const effects = GAME_CONFIG.CARE_EFFECTS.feed;
        const newStats = {
          hunger: clampStat(dragon.stats.hunger + effects.hunger),
          happiness: clampStat(dragon.stats.happiness + effects.happiness),
        };
        
        updateDragonStats(dragonId, newStats);
        updateDragon(userId, dragonId, { stats: { ...dragon.stats, ...newStats } });
      },
      
      wash: (dragonId, userId) => {
        const { dragons, updateDragonStats } = get();
        const dragon = dragons.find(d => d.id === dragonId);
        if (!dragon) return;
        
        const effects = GAME_CONFIG.CARE_EFFECTS.wash;
        const newStats = {
          cleanliness: clampStat(dragon.stats.cleanliness + effects.cleanliness),
          happiness: clampStat(dragon.stats.happiness + effects.happiness),
        };
        
        updateDragonStats(dragonId, newStats);
        updateDragon(userId, dragonId, { stats: { ...dragon.stats, ...newStats } });
      },
      
      pet: (dragonId, userId) => {
        const { dragons, updateDragonStats, addBondPoints } = get();
        const dragon = dragons.find(d => d.id === dragonId);
        if (!dragon) return;
        
        const effects = GAME_CONFIG.CARE_EFFECTS.pet;
        const newStats = {
          happiness: clampStat(dragon.stats.happiness + effects.happiness),
        };
        
        updateDragonStats(dragonId, newStats);
        addBondPoints(dragonId, effects.bondPoints, userId);
        updateDragon(userId, dragonId, { stats: { ...dragon.stats, ...newStats } });
      },
      
      play: (dragonId, userId) => {
        const { dragons, updateDragonStats, addBondPoints } = get();
        const dragon = dragons.find(d => d.id === dragonId);
        if (!dragon) return;
        
        const effects = GAME_CONFIG.CARE_EFFECTS.play;
        const newStats = {
          happiness: clampStat(dragon.stats.happiness + effects.happiness),
          energy: clampStat(dragon.stats.energy + effects.energy),
        };
        
        updateDragonStats(dragonId, newStats);
        addBondPoints(dragonId, effects.bondPoints, userId);
        updateDragon(userId, dragonId, { stats: { ...dragon.stats, ...newStats } });
      },
      
      addBondPoints: (dragonId, points, userId) => {
        set((state) => ({
          dragons: state.dragons.map(d => {
            if (d.id === dragonId) {
              const newBondPoints = d.bondPoints + points;
              const newBondLevel = calculateBondLevel(newBondPoints);
              const updated = {
                ...d,
                bondPoints: newBondPoints,
                bondLevel: newBondLevel,
              };
              updateDragon(userId, dragonId, { bondPoints: newBondPoints, bondLevel: newBondLevel });
              return updated;
            }
            return d;
          }),
        }));
      },
      
      incrementMinigamePlays: (dragonId, userId) => {
        set((state) => ({
          dragons: state.dragons.map(d => {
            if (d.id === dragonId) {
              const updated = {
                ...d,
                evolutionProgress: {
                  ...d.evolutionProgress,
                  minigamePlays: d.evolutionProgress.minigamePlays + 1,
                },
              };
              updateDragon(userId, dragonId, { evolutionProgress: updated.evolutionProgress });
              return updated;
            }
            return d;
          }),
        }));
      },
      
      incrementCareStreak: (dragonId, userId) => {
        set((state) => ({
          dragons: state.dragons.map(d => {
            if (d.id === dragonId) {
              const updated = {
                ...d,
                evolutionProgress: {
                  ...d.evolutionProgress,
                  careStreak: d.evolutionProgress.careStreak + 1,
                },
              };
              updateDragon(userId, dragonId, { evolutionProgress: updated.evolutionProgress });
              return updated;
            }
            return d;
          }),
        }));
      },
      
      evolveDragon: async (dragonId, userId) => {
        const { dragons } = get();
        const dragon = dragons.find(d => d.id === dragonId);
        if (!dragon) return false;
        
        let newStage: DragonStage | null = null;
        
        if (dragon.stage === 'Baby' && canEvolveToTeen(dragon)) {
          newStage = 'Teen';
        } else if (dragon.stage === 'Teen' && canEvolveToAdult(dragon)) {
          newStage = 'Adult';
        }
        
        if (!newStage) return false;
        
        await evolveInFirestore(userId, dragonId, newStage);
        
        set((state) => ({
          dragons: state.dragons.map(d => {
            if (d.id === dragonId) {
              const cosmetics = newStage === 'Teen'
                ? { hasHorns: true, hasWings: false, tailType: 'fancy' as const }
                : { hasHorns: true, hasWings: true, tailType: 'spiky' as const };
              
              return { ...d, stage: newStage!, cosmetics };
            }
            return d;
          }),
        }));
        
        return true;
      },
      
      applyStatDecay: (dragonId, minutes, userId) => {
        const { dragons, updateDragonStats } = get();
        const dragon = dragons.find(d => d.id === dragonId);
        if (!dragon) return;
        
        const newStats = {
          hunger: clampStat(dragon.stats.hunger - GAME_CONFIG.STAT_DECAY_RATE.hunger * minutes),
          energy: clampStat(dragon.stats.energy - GAME_CONFIG.STAT_DECAY_RATE.energy * minutes),
          cleanliness: clampStat(dragon.stats.cleanliness - GAME_CONFIG.STAT_DECAY_RATE.cleanliness * minutes),
          happiness: clampStat(dragon.stats.happiness - GAME_CONFIG.STAT_DECAY_RATE.happiness * minutes),
        };
        
        updateDragonStats(dragonId, newStats);
        updateDragon(userId, dragonId, { stats: newStats });
      },
    }),
    {
      name: 'dragon-storage',
    }
  )
);
