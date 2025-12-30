import { useEffect, useState } from 'react';
import { usePlayerStore } from './stores/playerStore';
import { useDragonStore } from './stores/dragonStore';
import { useEggStore } from './stores/eggStore';
import { useQuestStore } from './stores/questStore';
import { useMerchantStore } from './stores/merchantStore';
import { useInventoryStore } from './stores/inventoryStore';
import { loginAnonymously, onAuthChange } from './services/auth.service';
import { getPlayer, createPlayer } from './services/player.service';
import { getDragons } from './services/dragon.service';
import { getEggs, createEgg } from './services/egg.service';
import { getQuests, generateDailyQuests, initializeStoryQuests } from './services/quest.service';
import { getMerchantState, initializeMerchant } from './services/merchant.service';
import { getInventory } from './services/inventory.service';
import { shouldResetDaily } from './utils/helpers';
import { GardenScreen } from './components/screens/GardenScreen';
import { DragonListScreen } from './components/screens/DragonListScreen';
import { DragonDetailScreen } from './components/screens/DragonDetailScreen';
import { EggScreen } from './components/screens/EggScreen';
import { QuestScreen } from './components/screens/QuestScreen';
import { MerchantScreen } from './components/screens/MerchantScreen';
import { InventoryScreen } from './components/screens/InventoryScreen';
import { CustomizeScreen } from './components/screens/CustomizeScreen';
import { MinigameScreen } from './components/screens/MinigameScreen';

type Screen = 
  | { name: 'garden' }
  | { name: 'dragons' }
  | { name: 'dragon-detail'; data: { dragonId: string } }
  | { name: 'eggs' }
  | { name: 'quests' }
  | { name: 'merchant' }
  | { name: 'inventory' }
  | { name: 'customize' }
  | { name: 'minigame'; data: { dragonId: string; type: 'warmth' | 'cleanup' } };

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>({ name: 'garden' });
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const { setPlayer, updateLastDailyReset } = usePlayerStore();
  const { setDragons } = useDragonStore();
  const { setEggs, addEgg } = useEggStore();
  const { setQuests } = useQuestStore();
  const { setMerchantState } = useMerchantStore();
  const { setItems } = useInventoryStore();
  
  useEffect(() => {
    const initializeApp = async () => {
      try {
        const unsubscribe = onAuthChange(async (user) => {
          if (user && !isInitialized) {
            setIsInitialized(true);
            
            let playerData = await getPlayer(user.uid);
            
            if (!playerData) {
              playerData = await createPlayer(user.uid);
              
              const starterEgg = await createEgg(user.uid, 'Mystery');
              addEgg(starterEgg);
              
              await initializeStoryQuests(user.uid);
            }
            
            setPlayer(playerData);
            
            if (shouldResetDaily(playerData.lastDailyResetTime)) {
              await generateDailyQuests(user.uid);
              updateLastDailyReset();
            }
            
            const [dragons, eggs, quests, merchantState, inventory] = await Promise.all([
              getDragons(user.uid),
              getEggs(user.uid),
              getQuests(user.uid),
              getMerchantState(user.uid),
              getInventory(user.uid),
            ]);
            
            setDragons(dragons);
            setEggs(eggs);
            setQuests(quests);
            setItems(inventory);
            
            if (!merchantState) {
              const newMerchantState = await initializeMerchant(user.uid);
              setMerchantState(newMerchantState);
            } else {
              setMerchantState(merchantState);
            }
            
            setIsLoading(false);
          }
        });
        
        await loginAnonymously();
        
        return () => unsubscribe();
      } catch (error) {
        console.error('Error initializing app:', error);
        setIsLoading(false);
      }
    };
    
    initializeApp();
  }, []);
  
  const handleNavigate = (screen: string, data?: any) => {
    setCurrentScreen({ name: screen, data } as Screen);
  };
  
  const handleBack = () => {
    setCurrentScreen({ name: 'garden' });
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🐉</div>
          <h1 className="text-3xl font-bold text-white mb-2">Dragon Garden</h1>
          <p className="text-white">Loading your garden...</p>
        </div>
      </div>
    );
  }
  
  return (
    <>
      {currentScreen.name === 'garden' && (
        <GardenScreen onNavigate={handleNavigate} />
      )}
      {currentScreen.name === 'dragons' && (
        <DragonListScreen onNavigate={handleNavigate} onBack={handleBack} />
      )}
      {currentScreen.name === 'dragon-detail' && (
        <DragonDetailScreen
          dragonId={currentScreen.data.dragonId}
          onBack={handleBack}
          onNavigate={handleNavigate}
        />
      )}
      {currentScreen.name === 'eggs' && (
        <EggScreen onBack={handleBack} />
      )}
      {currentScreen.name === 'quests' && (
        <QuestScreen onBack={handleBack} />
      )}
      {currentScreen.name === 'merchant' && (
        <MerchantScreen onBack={handleBack} />
      )}
      {currentScreen.name === 'inventory' && (
        <InventoryScreen onBack={handleBack} />
      )}
      {currentScreen.name === 'customize' && (
        <CustomizeScreen onBack={handleBack} />
      )}
      {currentScreen.name === 'minigame' && (
        <MinigameScreen
          dragonId={currentScreen.data.dragonId}
          type={currentScreen.data.type}
          onBack={handleBack}
        />
      )}
    </>
  );
}

export default App;
