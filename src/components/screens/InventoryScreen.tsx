import { useState } from 'react';
import { useInventoryStore } from '../../stores/inventoryStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import type { ItemCategory } from '../../types';

interface InventoryScreenProps {
  onBack: () => void;
}

export const InventoryScreen = ({ onBack }: InventoryScreenProps) => {
  const { items } = useInventoryStore();
  const [selectedTab, setSelectedTab] = useState<ItemCategory>('Food');
  
  const tabs: ItemCategory[] = ['Food', 'Decor', 'Habitat', 'Toy', 'Egg'];
  
  const filteredItems = items.filter(item => item.type === selectedTab);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
        <Button onClick={onBack} variant="secondary">← Back</Button>
        <h1 className="text-2xl font-bold text-gray-800">Inventory</h1>
      </div>
      
      <div className="container mx-auto mt-6 px-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow-md mb-4 p-2 flex gap-2 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                selectedTab === tab
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        {filteredItems.length === 0 ? (
          <Card className="text-center py-8">
            <p className="text-xl text-gray-600">No {selectedTab.toLowerCase()} items</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map(item => (
              <Card key={item.id}>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-bold">
                    x{item.quantity}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                {item.effect && (
                  <div className="text-xs bg-green-50 rounded p-2">
                    Effect: +{item.effect.amount} {item.effect.stat}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
