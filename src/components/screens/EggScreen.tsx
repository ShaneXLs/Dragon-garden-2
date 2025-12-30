import { useState, useEffect } from 'react';
import { useEggStore } from '../../stores/eggStore';
import { useDragonStore } from '../../stores/dragonStore';
import { usePlayerStore } from '../../stores/playerStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { createDragon } from '../../services/dragon.service';
import { deleteEgg, determineEggElement } from '../../services/egg.service';
import { formatTime } from '../../utils/helpers';

interface EggScreenProps {
  onBack: () => void;
}

export const EggScreen = ({ onBack }: EggScreenProps) => {
  const { eggs, startIncubating, removeEgg, checkIncubationTimers } = useEggStore();
  const { addDragon } = useDragonStore();
  const { player } = usePlayerStore();
  const [revealedDragon, setRevealedDragon] = useState<any>(null);
  
  useEffect(() => {
    if (player?.id) {
      const interval = setInterval(() => {
        checkIncubationTimers(player.id);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [player?.id, checkIncubationTimers]);
  
  const handleStartIncubation = (eggId: string) => {
    if (!player?.id) return;
    startIncubating(eggId, player.id);
  };
  
  const handleHatch = async (eggId: string) => {
    if (!player?.id) return;
    
    const egg = eggs.find(e => e.id === eggId);
    if (!egg) return;
    
    const element = determineEggElement(egg);
    const newDragon = await createDragon(player.id, element);
    
    addDragon(newDragon);
    setRevealedDragon(newDragon);
    
    await deleteEgg(player.id, eggId);
    removeEgg(eggId);
  };
  
  const getTimeRemaining = (egg: any) => {
    if (!egg.incubationEnd) return '';
    const remaining = egg.incubationEnd - Date.now();
    return remaining > 0 ? formatTime(remaining) : 'Ready!';
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
        <Button onClick={onBack} variant="secondary">← Back</Button>
        <h1 className="text-2xl font-bold text-gray-800">Egg Incubator</h1>
      </div>
      
      <div className="container mx-auto mt-6 px-4">
        {eggs.length === 0 ? (
          <Card className="text-center py-8">
            <p className="text-xl text-gray-600 mb-4">No eggs available</p>
            <p className="text-sm text-gray-500">Visit the merchant to buy eggs!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {eggs.map(egg => (
              <Card key={egg.id} className="text-center">
                <div className="text-6xl mb-4">🥚</div>
                <h3 className="font-bold text-lg mb-2">{egg.type} Egg</h3>
                {egg.element && (
                  <p className="text-sm text-gray-600 mb-2">Element: {egg.element}</p>
                )}
                
                {egg.status === 'Owned' && (
                  <Button onClick={() => handleStartIncubation(egg.id)} className="w-full">
                    Start Incubation
                  </Button>
                )}
                
                {egg.status === 'Incubating' && (
                  <div className="space-y-2">
                    <div className="bg-blue-100 rounded-lg py-3 px-4">
                      <p className="text-sm text-gray-600">Time Remaining</p>
                      <p className="text-xl font-bold">{getTimeRemaining(egg)}</p>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-full rounded-full transition-all"
                        style={{
                          width: `${((Date.now() - (egg.incubationStart || 0)) / ((egg.incubationEnd || 0) - (egg.incubationStart || 0))) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                )}
                
                {egg.status === 'ReadyToHatch' && (
                  <Button onClick={() => handleHatch(egg.id)} className="w-full animate-pulse">
                    🎉 Hatch Now!
                  </Button>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
      
      <Modal
        isOpen={!!revealedDragon}
        onClose={() => setRevealedDragon(null)}
        title="🎉 Congratulations!"
      >
        {revealedDragon && (
          <div className="text-center">
            <div className="text-8xl mb-4">🐉</div>
            <h2 className="text-2xl font-bold mb-2">Your dragon has hatched!</h2>
            <div className="bg-gray-100 rounded-lg p-4 mb-4">
              <p className="text-lg mb-1"><strong>Element:</strong> {revealedDragon.element}</p>
              <p className="text-lg mb-1"><strong>Personality:</strong> {revealedDragon.personality}</p>
              <p className="text-lg"><strong>Stage:</strong> {revealedDragon.stage}</p>
            </div>
            <Button onClick={() => setRevealedDragon(null)} className="w-full">
              Meet Your Dragon!
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
