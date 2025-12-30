import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GardenZone, GardenPlacement } from '../types';
import { generateId } from '../utils/helpers';

interface GardenState {
  currentZone: string;
  zones: GardenZone[];
  isCustomizing: boolean;
  
  setZones: (zones: GardenZone[]) => void;
  setCurrentZone: (zoneId: string) => void;
  toggleCustomizeMode: () => void;
  
  addPlacement: (itemId: string, itemType: 'Decor' | 'Habitat', position: { x: number; y: number; z: number }) => void;
  removePlacement: (placementId: string) => void;
  updatePlacement: (placementId: string, updates: Partial<GardenPlacement>) => void;
  
  getCurrentZone: () => GardenZone | null;
}

export const useGardenStore = create<GardenState>()(
  persist(
    (set, get) => ({
      currentZone: 'meadow',
      zones: [
        {
          id: 'meadow',
          name: 'Meadow',
          background: '/meadow-bg.jpg',
          unlocked: true,
          placements: [],
        },
      ],
      isCustomizing: false,
      
      setZones: (zones) => set({ zones }),
      
      setCurrentZone: (zoneId) => set({ currentZone: zoneId }),
      
      toggleCustomizeMode: () => set((state) => ({ isCustomizing: !state.isCustomizing })),
      
      addPlacement: (itemId, itemType, position) => {
        const { currentZone, zones } = get();
        const placement: GardenPlacement = {
          id: generateId(),
          itemId,
          itemType,
          position,
          rotation: 0,
        };
        
        set({
          zones: zones.map(zone =>
            zone.id === currentZone
              ? { ...zone, placements: [...zone.placements, placement] }
              : zone
          ),
        });
      },
      
      removePlacement: (placementId) => {
        const { currentZone, zones } = get();
        
        set({
          zones: zones.map(zone =>
            zone.id === currentZone
              ? {
                  ...zone,
                  placements: zone.placements.filter(p => p.id !== placementId),
                }
              : zone
          ),
        });
      },
      
      updatePlacement: (placementId, updates) => {
        const { currentZone, zones } = get();
        
        set({
          zones: zones.map(zone =>
            zone.id === currentZone
              ? {
                  ...zone,
                  placements: zone.placements.map(p =>
                    p.id === placementId ? { ...p, ...updates } : p
                  ),
                }
              : zone
          ),
        });
      },
      
      getCurrentZone: () => {
        const { zones, currentZone } = get();
        return zones.find(z => z.id === currentZone) || null;
      },
    }),
    {
      name: 'garden-storage',
    }
  )
);
