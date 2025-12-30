import { useDragonStore } from '../../stores/dragonStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ELEMENT_COLORS } from '../../utils/constants';

interface DragonListScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const DragonListScreen = ({ onNavigate, onBack }: DragonListScreenProps) => {
  const { dragons } = useDragonStore();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
        <Button onClick={onBack} variant="secondary">← Back</Button>
        <h1 className="text-2xl font-bold text-gray-800">My Dragons</h1>
      </div>
      
      <div className="container mx-auto mt-6 px-4">
        {dragons.length === 0 ? (
          <Card className="text-center py-8">
            <p className="text-xl text-gray-600 mb-4">You don't have any dragons yet!</p>
            <Button onClick={() => onNavigate('eggs')}>Hatch Your First Egg</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dragons.map(dragon => (
              <Card
                key={dragon.id}
                onClick={() => onNavigate('dragon-detail', { dragonId: dragon.id })}
                className="hover:scale-105 transition-transform"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
                    style={{ backgroundColor: ELEMENT_COLORS[dragon.element] + '40' }}
                  >
                    🐉
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{dragon.name}</h3>
                    <div className="flex gap-2 text-sm text-gray-600">
                      <span className="bg-gray-100 px-2 py-1 rounded">{dragon.element}</span>
                      <span className="bg-gray-100 px-2 py-1 rounded">{dragon.stage}</span>
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span>❤️</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-red-400 h-full rounded-full"
                            style={{ width: `${(dragon.bondLevel / 50) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs">Lvl {dragon.bondLevel}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-3 grid grid-cols-4 gap-1 text-xs">
                  <div className="text-center">
                    <div className="text-gray-500">Hunger</div>
                    <div className="font-bold">{Math.round(dragon.stats.hunger)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500">Energy</div>
                    <div className="font-bold">{Math.round(dragon.stats.energy)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500">Clean</div>
                    <div className="font-bold">{Math.round(dragon.stats.cleanliness)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500">Happy</div>
                    <div className="font-bold">{Math.round(dragon.stats.happiness)}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
