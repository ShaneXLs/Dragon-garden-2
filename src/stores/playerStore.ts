import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Player } from '../types';
import { updatePlayer, updatePlayerResources } from '../services/player.service';

interface PlayerState {
  player: Player | null;
  isLoading: boolean;
  
  setPlayer: (player: Player) => void;
  updateCoins: (amount: number) => void;
  updateCrystals: (amount: number) => void;
  addCoins: (amount: number) => void;
  addCrystals: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  spendCrystals: (amount: number) => boolean;
  updateLastDailyReset: () => void;
  syncToFirestore: () => Promise<void>;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      player: null,
      isLoading: false,
      
      setPlayer: (player) => set({ player }),
      
      updateCoins: (amount) => {
        const { player } = get();
        if (!player) return;
        
        const updatedPlayer = { ...player, coins: Math.max(0, amount) };
        set({ player: updatedPlayer });
        
        if (player.id) {
          updatePlayerResources(player.id, updatedPlayer.coins, updatedPlayer.crystals);
        }
      },
      
      updateCrystals: (amount) => {
        const { player } = get();
        if (!player) return;
        
        const updatedPlayer = { ...player, crystals: Math.max(0, amount) };
        set({ player: updatedPlayer });
        
        if (player.id) {
          updatePlayerResources(player.id, updatedPlayer.coins, updatedPlayer.crystals);
        }
      },
      
      addCoins: (amount) => {
        const { player, updateCoins } = get();
        if (!player) return;
        updateCoins(player.coins + amount);
      },
      
      addCrystals: (amount) => {
        const { player, updateCrystals } = get();
        if (!player) return;
        updateCrystals(player.crystals + amount);
      },
      
      spendCoins: (amount) => {
        const { player, updateCoins } = get();
        if (!player || player.coins < amount) return false;
        updateCoins(player.coins - amount);
        return true;
      },
      
      spendCrystals: (amount) => {
        const { player, updateCrystals } = get();
        if (!player || player.crystals < amount) return false;
        updateCrystals(player.crystals - amount);
        return true;
      },
      
      updateLastDailyReset: () => {
        const { player } = get();
        if (!player) return;
        
        const updatedPlayer = { ...player, lastDailyResetTime: Date.now() };
        set({ player: updatedPlayer });
        
        if (player.id) {
          updatePlayer(player.id, { lastDailyResetTime: Date.now() });
        }
      },
      
      syncToFirestore: async () => {
        const { player } = get();
        if (!player || !player.id) return;
        
        await updatePlayer(player.id, player);
      },
    }),
    {
      name: 'player-storage',
    }
  )
);
