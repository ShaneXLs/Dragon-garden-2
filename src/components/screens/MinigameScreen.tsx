import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { useDragonStore } from '../../stores/dragonStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useQuestStore } from '../../stores/questStore';

interface MinigameScreenProps {
  dragonId: string;
  type: 'warmth' | 'cleanup';
  onBack: () => void;
}

export const MinigameScreen = ({ dragonId, type, onBack }: MinigameScreenProps) => {
  if (type === 'warmth') {
    return <WarmthMinigame dragonId={dragonId} onBack={onBack} />;
  } else {
    return <CleanupMinigame dragonId={dragonId} onBack={onBack} />;
  }
};

const WarmthMinigame = ({ dragonId, onBack }: { dragonId: string; onBack: () => void }) => {
  const [heat, setHeat] = useState(50);
  const [timeLeft, setTimeLeft] = useState(30);
  const [timeInZone, setTimeInZone] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [showResult, setShowResult] = useState(false);
  
  const { addBondPoints, incrementMinigamePlays } = useDragonStore();
  const { player, addCoins } = usePlayerStore();
  const { quests, incrementProgress } = useQuestStore();
  
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          setShowResult(true);
          return 0;
        }
        return prev - 1;
      });
      
      setHeat(prev => {
        let newHeat = prev;
        if (isHolding) {
          newHeat += 3;
        } else {
          newHeat -= 2;
        }
        return Math.max(0, Math.min(100, newHeat));
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isHolding]);
  
  useEffect(() => {
    if (heat >= 40 && heat <= 70) {
      setTimeInZone(prev => prev + 1);
    }
  }, [heat]);
  
  const handleComplete = () => {
    if (!player?.id) return;
    
    const success = timeInZone >= 20;
    const bondReward = success ? 20 : 5;
    const coinReward = success ? 50 : 10;
    
    addBondPoints(dragonId, bondReward, player.id);
    addCoins(coinReward);
    incrementMinigamePlays(dragonId, player.id);
    
    const minigameQuest = quests.find(q => q.status === 'Active' && q.objectives.some(o => o.type === 'minigame'));
    if (minigameQuest) {
      const objIndex = minigameQuest.objectives.findIndex(o => o.type === 'minigame');
      if (objIndex !== -1) {
        incrementProgress(minigameQuest.id, objIndex, 1, player.id);
      }
    }
    
    setTimeout(() => onBack(), 2000);
  };
  
  if (showResult) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <div className="text-6xl mb-4">{timeInZone >= 20 ? '🎉' : '😅'}</div>
          <h2 className="text-2xl font-bold mb-2">
            {timeInZone >= 20 ? 'Success!' : 'Good Try!'}
          </h2>
          <p className="mb-4">Time in zone: {timeInZone} seconds</p>
          <p className="text-sm text-gray-600 mb-4">
            Rewards: {timeInZone >= 20 ? '🪙 50 + ❤️ 20 Bond' : '🪙 10 + ❤️ 5 Bond'}
          </p>
          <Button onClick={handleComplete} className="w-full">
            Continue
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Egg Warmth</h1>
        <span className="text-xl font-bold">⏱️ {timeLeft}s</span>
      </div>
      
      <div className="container mx-auto mt-6 px-4 max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-6 text-center">
          <div className="text-6xl mb-4">🥚</div>
          <p className="text-gray-600 mb-4">Hold the button to keep the egg warm!</p>
          <p className="text-sm text-gray-500 mb-6">
            Keep the heat in the green zone for 20 seconds
          </p>
          
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span>Heat Level</span>
              <span className="font-bold">{heat}</span>
            </div>
            <div className="relative w-full h-8 bg-gray-200 rounded-lg overflow-hidden">
              <div className="absolute inset-0 flex">
                <div className="w-[40%] bg-blue-300"></div>
                <div className="w-[30%] bg-green-300"></div>
                <div className="w-[30%] bg-red-300"></div>
              </div>
              <div
                className="absolute top-0 left-0 h-full w-2 bg-black transition-all"
                style={{ left: `${heat}%` }}
              />
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span>Too Cold</span>
              <span className="font-bold text-green-600">Sweet Spot</span>
              <span>Too Hot</span>
            </div>
          </div>
          
          <div className="mb-4 text-sm">
            <p>Time in zone: <span className="font-bold">{timeInZone}s / 20s</span></p>
          </div>
          
          <button
            onMouseDown={() => setIsHolding(true)}
            onMouseUp={() => setIsHolding(false)}
            onMouseLeave={() => setIsHolding(false)}
            onTouchStart={() => setIsHolding(true)}
            onTouchEnd={() => setIsHolding(false)}
            className={`w-full py-6 rounded-lg font-bold text-xl transition-all ${
              isHolding ? 'bg-orange-500 text-white scale-95' : 'bg-orange-300 text-gray-800'
            }`}
          >
            {isHolding ? '🔥 Heating...' : '👆 Hold to Warm'}
          </button>
        </div>
      </div>
    </div>
  );
};

const CleanupMinigame = ({ dragonId, onBack }: { dragonId: string; onBack: () => void }) => {
  const [spots, setSpots] = useState<{ id: number; x: number; y: number; cleaned: boolean }[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showResult, setShowResult] = useState(false);
  
  const { addBondPoints, incrementMinigamePlays, updateDragonStats, dragons } = useDragonStore();
  const { player, addCoins } = usePlayerStore();
  const { quests, incrementProgress } = useQuestStore();
  
  const dragon = dragons.find(d => d.id === dragonId);
  
  useEffect(() => {
    const initialSpots = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10,
      cleaned: false,
    }));
    setSpots(initialSpots);
  }, []);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          setShowResult(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  const handleSpotClick = (spotId: number) => {
    setSpots(prev => prev.map(spot =>
      spot.id === spotId ? { ...spot, cleaned: true } : spot
    ));
  };
  
  const handleComplete = () => {
    if (!player?.id || !dragon) return;
    
    const cleanedCount = spots.filter(s => s.cleaned).length;
    const success = cleanedCount >= 8;
    const bondReward = success ? 20 : Math.floor(cleanedCount * 2);
    const coinReward = success ? 50 : Math.floor(cleanedCount * 5);
    const cleanBonus = success ? 30 : Math.floor(cleanedCount * 3);
    
    addBondPoints(dragonId, bondReward, player.id);
    addCoins(coinReward);
    incrementMinigamePlays(dragonId, player.id);
    updateDragonStats(dragonId, {
      cleanliness: Math.min(100, dragon.stats.cleanliness + cleanBonus),
    });
    
    const minigameQuest = quests.find(q => q.status === 'Active' && q.objectives.some(o => o.type === 'minigame'));
    if (minigameQuest) {
      const objIndex = minigameQuest.objectives.findIndex(o => o.type === 'minigame');
      if (objIndex !== -1) {
        incrementProgress(minigameQuest.id, objIndex, 1, player.id);
      }
    }
    
    setTimeout(() => onBack(), 2000);
  };
  
  if (showResult) {
    const cleanedCount = spots.filter(s => s.cleaned).length;
    const success = cleanedCount >= 8;
    
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <div className="text-6xl mb-4">{success ? '🎉' : '😅'}</div>
          <h2 className="text-2xl font-bold mb-2">
            {success ? 'Sparkling Clean!' : 'Good Effort!'}
          </h2>
          <p className="mb-4">Cleaned: {cleanedCount} / 10 spots</p>
          <p className="text-sm text-gray-600 mb-4">
            Rewards: 🪙 {success ? 50 : cleanedCount * 5} + ❤️ {success ? 20 : cleanedCount * 2} Bond
          </p>
          <Button onClick={handleComplete} className="w-full">
            Continue
          </Button>
        </div>
      </div>
    );
  }
  
  const cleanedCount = spots.filter(s => s.cleaned).length;
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Clean-Up!</h1>
        <span className="text-xl font-bold">⏱️ {timeLeft}s</span>
      </div>
      
      <div className="container mx-auto mt-6 px-4 max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-6 text-center mb-4">
          <p className="text-gray-600 mb-2">Tap the dirty spots to clean!</p>
          <p className="text-lg font-bold">
            Cleaned: {cleanedCount} / 10
          </p>
        </div>
        
        <div className="relative bg-blue-100 rounded-lg aspect-square">
          <div className="absolute inset-0 flex items-center justify-center text-8xl opacity-20">
            🐉
          </div>
          {spots.map(spot => (
            !spot.cleaned && (
              <button
                key={spot.id}
                onClick={() => handleSpotClick(spot.id)}
                className="absolute w-12 h-12 bg-amber-900 rounded-full flex items-center justify-center text-2xl hover:scale-110 transition-transform"
                style={{ left: `${spot.x}%`, top: `${spot.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                💩
              </button>
            )
          ))}
        </div>
      </div>
    </div>
  );
};
