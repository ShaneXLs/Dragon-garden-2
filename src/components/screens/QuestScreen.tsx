import { useQuestStore } from '../../stores/questStore';
import { usePlayerStore } from '../../stores/playerStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface QuestScreenProps {
  onBack: () => void;
}

export const QuestScreen = ({ onBack }: QuestScreenProps) => {
  const { quests, claimReward } = useQuestStore();
  const { player, addCoins, addCrystals } = usePlayerStore();
  
  const handleClaimReward = (questId: string) => {
    if (!player?.id) return;
    
    const quest = quests.find(q => q.id === questId);
    if (!quest) return;
    
    if (quest.rewards.coins) addCoins(quest.rewards.coins);
    if (quest.rewards.crystals) addCrystals(quest.rewards.crystals);
    
    claimReward(questId, player.id);
  };
  
  const activeQuests = quests.filter(q => q.status === 'Active');
  const completedQuests = quests.filter(q => q.status === 'Completed');
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-200 pb-8">
      <div className="bg-white shadow-md px-4 py-3 flex items-center gap-4">
        <Button onClick={onBack} variant="secondary">← Back</Button>
        <h1 className="text-2xl font-bold text-gray-800">Quest Log</h1>
      </div>
      
      <div className="container mx-auto mt-6 px-4 max-w-4xl">
        {activeQuests.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3">Active Quests</h2>
            <div className="space-y-3">
              {activeQuests.map(quest => (
                <Card key={quest.id}>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg">{quest.title}</h3>
                      <p className="text-sm text-gray-600">{quest.description}</p>
                      {quest.type === 'Daily' && quest.expiresAt && (
                        <p className="text-xs text-red-500 mt-1">
                          Expires in {Math.floor((quest.expiresAt - Date.now()) / (1000 * 60 * 60))} hours
                        </p>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${quest.type === 'Daily' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                      {quest.type}
                    </span>
                  </div>
                  
                  {quest.objectives.map((obj, idx) => (
                    <div key={idx} className="mt-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span>{obj.description}</span>
                        <span className="font-bold">{obj.current}/{obj.target}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-full rounded-full transition-all"
                          style={{ width: `${(obj.current / obj.target) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  
                  <div className="mt-3 text-sm text-gray-600">
                    Rewards: 
                    {quest.rewards.coins && <span className="ml-2">🪙 {quest.rewards.coins}</span>}
                    {quest.rewards.crystals && <span className="ml-2">💎 {quest.rewards.crystals}</span>}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {completedQuests.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3">Completed Quests</h2>
            <div className="space-y-3">
              {completedQuests.map(quest => (
                <Card key={quest.id} className="bg-green-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-lg">{quest.title}</h3>
                      <p className="text-sm text-gray-600">
                        Rewards: 
                        {quest.rewards.coins && <span className="ml-2">🪙 {quest.rewards.coins}</span>}
                        {quest.rewards.crystals && <span className="ml-2">💎 {quest.rewards.crystals}</span>}
                      </p>
                    </div>
                    <Button onClick={() => handleClaimReward(quest.id)}>
                      Claim
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {activeQuests.length === 0 && completedQuests.length === 0 && (
          <Card className="text-center py-8">
            <p className="text-xl text-gray-600">No active quests</p>
          </Card>
        )}
      </div>
    </div>
  );
};
