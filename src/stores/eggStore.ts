import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Egg } from '../types';
import { startIncubation, markEggReadyToHatch } from '../services/egg.service';

interface EggState {
  eggs: Egg[];
  
  setEggs: (eggs: Egg[]) => void;
  addEgg: (egg: Egg) => void;
  removeEgg: (eggId: string) => void;
  startIncubating: (eggId: string, userId: string) => void;
  markReady: (eggId: string, userId: string) => void;
  checkIncubationTimers: (userId: string) => void;
}

export const useEggStore = create<EggState>()(
  persist(
    (set, get) => ({
      eggs: [],
      
      setEggs: (eggs) => set({ eggs }),
      
      addEgg: (egg) => set((state) => ({
        eggs: [...state.eggs, egg],
      })),
      
      removeEgg: (eggId) => set((state) => ({
        eggs: state.eggs.filter(e => e.id !== eggId),
      })),
      
      startIncubating: (eggId, userId) => {
        const { eggs } = get();
        const egg = eggs.find(e => e.id === eggId);
        if (!egg || egg.status !== 'Owned') return;
        
        startIncubation(userId, eggId);
        
        set((state) => ({
          eggs: state.eggs.map(e =>
            e.id === eggId
              ? {
                  ...e,
                  status: 'Incubating',
                  incubationStart: Date.now(),
                  incubationEnd: Date.now() + 2 * 60 * 1000,
                }
              : e
          ),
        }));
      },
      
      markReady: (eggId, userId) => {
        markEggReadyToHatch(userId, eggId);
        
        set((state) => ({
          eggs: state.eggs.map(e =>
            e.id === eggId ? { ...e, status: 'ReadyToHatch' } : e
          ),
        }));
      },
      
      checkIncubationTimers: (userId) => {
        const { eggs, markReady } = get();
        const now = Date.now();
        
        eggs.forEach(egg => {
          if (egg.status === 'Incubating' && egg.incubationEnd && now >= egg.incubationEnd) {
            markReady(egg.id, userId);
          }
        });
      },
    }),
    {
      name: 'egg-storage',
    }
  )
);
