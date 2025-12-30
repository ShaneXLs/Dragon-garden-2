import { Garden3DScene } from '../three/Garden3DScene';
import { useDragonStore } from '../../stores/dragonStore';
import { usePlayerStore } from '../../stores/playerStore';
import { Button } from '../ui/Button';

interface GardenScreenProps {
  onNavigate: (screen: string) => void;
}

export const GardenScreen = ({ onNavigate }: GardenScreenProps) => {
  const { dragons } = useDragonStore();
  const { player } = usePlayerStore();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200">
      {/* Header with resources */}
      <div className="bg-white shadow-md px-4 py-3 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Dragon Garden</h1>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1 rounded-lg">
            <span className="text-xl">🪙</span>
            <span className="font-bold">{player?.coins || 0}</span>
          </div>
          <div className="flex items-center gap-2 bg-purple-100 px-3 py-1 rounded-lg">
            <span className="text-xl">💎</span>
            <span className="font-bold">{player?.crystals || 0}</span>
          </div>
        </div>
      </div>
      
      {/* 3D Garden Scene */}
      <div className="container mx-auto mt-4">
        <Garden3DScene dragons={dragons} />
      </div>
      
      {/* Navigation Buttons */}
      <div className="container mx-auto mt-6 px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button onClick={() => onNavigate('dragons')} className="py-4">
            🐉 Dragons
          </Button>
          <Button onClick={() => onNavigate('eggs')} className="py-4">
            🥚 Eggs
          </Button>
          <Button onClick={() => onNavigate('quests')} className="py-4">
            📋 Quests
          </Button>
          <Button onClick={() => onNavigate('merchant')} className="py-4">
            🏪 Shop
          </Button>
          <Button onClick={() => onNavigate('inventory')} className="py-4">
            🎒 Inventory
          </Button>
          <Button onClick={() => onNavigate('customize')} variant="secondary" className="py-4">
            🎨 Customize
          </Button>
        </div>
      </div>
      
      {/* Welcome message for new players */}
      {dragons.length === 0 && (
        <div className="container mx-auto mt-6 px-4">
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Welcome to Dragon Garden! 🐲</h2>
            <p className="text-gray-600 mb-4">
              Start your adventure by hatching your first dragon egg!
            </p>
            <Button onClick={() => onNavigate('eggs')}>
              Hatch an Egg
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
