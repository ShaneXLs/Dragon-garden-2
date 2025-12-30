import { useMerchantStore } from '../../stores/merchantStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useEggStore } from '../../stores/eggStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { createEgg } from '../../services/egg.service';
import { formatTime } from '../../utils/helpers';

interface MerchantScreenProps {
  onBack: () => void;
}

export const MerchantScreen = ({ onBack }: MerchantScreenProps) => {
  const { items, availableUntil, isAvailable, purchaseItem } = useMerchantStore();
  const { player, spendCoins, spendCrystals } = usePlayerStore();
  const { addEgg } = useEggStore();
  const { addItem } = useInventoryStore();
  
  const merchantAvailable = isAvailable();
  
  const handlePurchase = async (item: any) => {
    if (!player?.id) return;
    
    let canAfford = true;
    if (item.price.coins && !spendCoins(item.price.coins)) canAfford = false;
    if (item.price.crystals && !spendCrystals(item.price.crystals)) canAfford = false;
    
    if (!canAfford) {
      alert('Not enough resources!');
      return;
    }
    
    await purchaseItem(item.id, player.id);
    
    if (item.category === 'Egg') {
      const eggType = item.name.includes('Mystery') ? 'Mystery' :
                     item.name.includes('Seasonal') ? 'Seasonal' : 'Element';
      const newEgg = await createEgg(player.id, eggType);
      addEgg(newEgg);
    } else {
      addItem({
        id: item.id,
        type: item.category,
        name: item.name,
        description: item.description,
      }, 1, player.id);
    }
    
    alert(`Purchased ${item.name}!`);
  };
  
  if (!merchantAvailable) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
        <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
          <Button onClick={onBack} variant="secondary">← Back</Button>
          <h1 className="text-2xl font-bold text-gray-800">Wandering Merchant</h1>
        </div>
        
        <div className="container mx-auto mt-6 px-4 max-w-4xl">
          <Card className="text-center py-12">
            <div className="text-6xl mb-4">🏪</div>
            <h2 className="text-2xl font-bold mb-2">The merchant is not here</h2>
            <p className="text-gray-600">Come back later!</p>
          </Card>
        </div>
      </div>
    );
  }
  
  const timeRemaining = formatTime(availableUntil - Date.now());
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
        <Button onClick={onBack} variant="secondary">← Back</Button>
        <h1 className="text-2xl font-bold text-gray-800">Wandering Merchant</h1>
      </div>
      
      <div className="container mx-auto mt-6 px-4 max-w-4xl">
        <Card className="mb-6 bg-yellow-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Merchant available for:</p>
              <p className="text-xl font-bold">{timeRemaining}</p>
            </div>
            <div className="text-5xl">🏪</div>
          </div>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(item => (
            <Card key={item.id} className={item.isSpecialDeal ? 'border-2 border-yellow-400' : ''}>
              {item.isSpecialDeal && (
                <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded mb-2 inline-block">
                  ⭐ SPECIAL DEAL
                </div>
              )}
              <h3 className="font-bold text-lg mb-1">{item.name}</h3>
              <p className="text-sm text-gray-600 mb-3">{item.description}</p>
              
              <div className="flex justify-between items-center">
                <div className="text-sm">
                  {item.price.coins && <span className="mr-2">🪙 {item.price.coins}</span>}
                  {item.price.crystals && <span>💎 {item.price.crystals}</span>}
                </div>
                {item.stock !== undefined && (
                  <span className="text-xs text-gray-500">Stock: {item.stock}</span>
                )}
              </div>
              
              <Button
                onClick={() => handlePurchase(item)}
                disabled={item.stock === 0}
                className="w-full mt-3"
              >
                {item.stock === 0 ? 'Out of Stock' : 'Buy'}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
