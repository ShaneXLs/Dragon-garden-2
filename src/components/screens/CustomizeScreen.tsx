import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { useGardenStore } from '../../stores/gardenStore';
import { useInventoryStore } from '../../stores/inventoryStore';

interface CustomizeScreenProps {
  onBack: () => void;
}

export const CustomizeScreen = ({ onBack }: CustomizeScreenProps) => {
  const { addPlacement, getCurrentZone } = useGardenStore();
  const { items } = useInventoryStore();
  
  const handlePlaceItem = (itemId: string, itemType: 'Decor' | 'Habitat') => {
    const randomX = (Math.random() - 0.5) * 10;
    const randomZ = (Math.random() - 0.5) * 10;
    addPlacement(itemId, itemType, { x: randomX, y: 0, z: randomZ });
    alert('Item placed in garden!');
  };
  
  const decorItems = items.filter(i => i.type === 'Decor');
  const habitatItems = items.filter(i => i.type === 'Habitat');
  
  const currentZone = getCurrentZone();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
        <Button onClick={onBack} variant="secondary">← Back</Button>
        <h1 className="text-2xl font-bold text-gray-800">Customize Garden</h1>
      </div>
      
      <div className="container mx-auto mt-6 px-4 max-w-4xl">
        <Card className="mb-6">
          <h2 className="font-bold text-lg mb-2">Current Zone: {currentZone?.name}</h2>
          <p className="text-sm text-gray-600 mb-4">
            Placements: {currentZone?.placements.length || 0}
          </p>
          <p className="text-sm text-gray-500">
            Click on items below to place them in your garden (they will appear at random positions in the 3D view)
          </p>
        </Card>
        
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-3">Decorations</h2>
          {decorItems.length === 0 ? (
            <Card className="text-center py-4">
              <p className="text-gray-600">No decorations available</p>
            </Card>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {decorItems.map(item => (
                <Card key={item.id}>
                  <h3 className="font-bold text-sm mb-2">{item.name}</h3>
                  <p className="text-xs text-gray-600 mb-2">x{item.quantity}</p>
                  <Button
                    onClick={() => handlePlaceItem(item.id, 'Decor')}
                    disabled={item.quantity === 0}
                    className="w-full text-sm py-1"
                  >
                    Place
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
        
        <div>
          <h2 className="text-xl font-bold mb-3">Habitats</h2>
          {habitatItems.length === 0 ? (
            <Card className="text-center py-4">
              <p className="text-gray-600">No habitats available</p>
            </Card>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {habitatItems.map(item => (
                <Card key={item.id}>
                  <h3 className="font-bold text-sm mb-2">{item.name}</h3>
                  <p className="text-xs text-gray-600 mb-2">x{item.quantity}</p>
                  {item.effect && (
                    <p className="text-xs text-green-600 mb-2">
                      +{item.effect.amount} {item.effect.stat}
                    </p>
                  )}
                  <Button
                    onClick={() => handlePlaceItem(item.id, 'Habitat')}
                    disabled={item.quantity === 0}
                    className="w-full text-sm py-1"
                  >
                    Place
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
