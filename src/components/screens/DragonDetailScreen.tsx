import { useDragonStore } from '../../stores/dragonStore';
import { usePlayerStore } from '../../stores/playerStore';
import { Button } from '../ui/Button';
import { StatBar } from '../ui/StatBar';
import { ELEMENT_COLORS, GAME_CONFIG } from '../../utils/constants';
import { useState } from 'react';
import { canEvolveToTeen, canEvolveToAdult } from '../../utils/helpers';

interface DragonDetailScreenProps {
  dragonId: string;
  onBack: () => void;
  onNavigate: (screen: string, data?: any) => void;
}

export const DragonDetailScreen = ({ dragonId, onBack, onNavigate }: DragonDetailScreenProps) => {
  const { dragons, feed, wash, pet, play, evolveDragon } = useDragonStore();
  const { player } = usePlayerStore();
  const [showEvolution, setShowEvolution] = useState(false);
  
  const dragon = dragons.find(d => d.id === dragonId);
  
  if (!dragon || !player) {
    return <div>Dragon not found</div>;
  }
  
  const handleCareAction = (action: 'feed' | 'wash' | 'pet' | 'play') => {
    if (!player.id) return;
    
    switch (action) {
      case 'feed':
        feed(dragonId, player.id);
        break;
      case 'wash':
        wash(dragonId, player.id);
        break;
      case 'pet':
        pet(dragonId, player.id);
        break;
      case 'play':
        play(dragonId, player.id);
        onNavigate('minigame', { dragonId, type: 'cleanup' });
        break;
    }
  };
  
  const handleEvolve = async () => {
    if (!player.id) return;
    
    const success = await evolveDragon(dragonId, player.id);
    if (success) {
      setShowEvolution(true);
      setTimeout(() => setShowEvolution(false), 3000);
    }
  };
  
  const canEvolve = dragon.stage === 'Baby' ? canEvolveToTeen(dragon) : 
                    dragon.stage === 'Teen' ? canEvolveToAdult(dragon) : false;
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
        <Button onClick={onBack} variant="secondary">← Back</Button>
        <h1 className="text-2xl font-bold text-gray-800">{dragon.name}</h1>
      </div>
      
      {showEvolution && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold mb-2">Evolution!</h2>
            <p className="text-xl">Your dragon evolved to {dragon.stage}!</p>
          </div>
        </div>
      )}
      
      <div className="container mx-auto mt-6 px-4 max-w-2xl">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-4">
          <div className="flex items-center gap-6 mb-6">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center text-6xl"
              style={{ backgroundColor: ELEMENT_COLORS[dragon.element] + '40' }}
            >
              🐉
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">{dragon.name}</h2>
              <div className="flex gap-2 mb-2">
                <span className="bg-gray-100 px-3 py-1 rounded-full text-sm">{dragon.element}</span>
                <span className="bg-gray-100 px-3 py-1 rounded-full text-sm">{dragon.stage}</span>
                <span className="bg-gray-100 px-3 py-1 rounded-full text-sm">{dragon.personality}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">❤️</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-red-400 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, (dragon.bondPoints / GAME_CONFIG.BOND_POINTS_PER_LEVEL) * 100)}%` }}
                  />
                </div>
                <span className="text-sm font-bold">Level {dragon.bondLevel}</span>
              </div>
            </div>
          </div>
          
          <div className="mb-6">
            <h3 className="font-bold text-lg mb-3">Stats</h3>
            <StatBar label="Hunger" value={dragon.stats.hunger} maxValue={100} color="#FFB84D" />
            <StatBar label="Energy" value={dragon.stats.energy} maxValue={100} color="#4ECDC4" />
            <StatBar label="Cleanliness" value={dragon.stats.cleanliness} maxValue={100} color="#95E1D3" />
            <StatBar label="Happiness" value={dragon.stats.happiness} maxValue={100} color="#FF6B6B" />
          </div>
          
          <div className="mb-6">
            <h3 className="font-bold text-lg mb-3">Care Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={() => handleCareAction('feed')}>🍎 Feed</Button>
              <Button onClick={() => handleCareAction('wash')}>🛁 Wash</Button>
              <Button onClick={() => handleCareAction('pet')}>🤗 Pet</Button>
              <Button onClick={() => handleCareAction('play')}>🎮 Play</Button>
            </div>
          </div>
          
          {dragon.stage !== 'Adult' && (
            <div className="border-t pt-4">
              <h3 className="font-bold text-lg mb-2">Evolution Progress</h3>
              {dragon.stage === 'Baby' && (
                <div className="text-sm text-gray-600 mb-2">
                  <p>Bond Level: {dragon.bondLevel} / {GAME_CONFIG.EVOLUTION_REQUIREMENTS.BabyToTeen.bondLevel}</p>
                  <p>Care Streak: {dragon.evolutionProgress.careStreak} / {GAME_CONFIG.EVOLUTION_REQUIREMENTS.BabyToTeen.careStreak} days</p>
                </div>
              )}
              {dragon.stage === 'Teen' && (
                <div className="text-sm text-gray-600 mb-2">
                  <p>Bond Level: {dragon.bondLevel} / {GAME_CONFIG.EVOLUTION_REQUIREMENTS.TeenToAdult.bondLevel}</p>
                  <p>Minigames Played: {dragon.evolutionProgress.minigamePlays} / {GAME_CONFIG.EVOLUTION_REQUIREMENTS.TeenToAdult.minigamePlays}</p>
                </div>
              )}
              <Button 
                onClick={handleEvolve} 
                disabled={!canEvolve}
                className="w-full mt-2"
              >
                {canEvolve ? '⭐ Evolve!' : '🔒 Evolution Requirements Not Met'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
