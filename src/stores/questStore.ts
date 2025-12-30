import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Quest } from '../types';
import { updateQuestProgress, completeQuest, claimQuestReward } from '../services/quest.service';

interface QuestState {
  quests: Quest[];
  
  setQuests: (quests: Quest[]) => void;
  addQuest: (quest: Quest) => void;
  updateProgress: (questId: string, objectiveIndex: number, progress: number, userId: string) => void;
  incrementProgress: (questId: string, objectiveIndex: number, amount: number, userId: string) => void;
  completeQuest: (questId: string, userId: string) => void;
  claimReward: (questId: string, userId: string) => void;
  checkQuestCompletion: (questId: string, userId: string) => void;
}

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      quests: [],
      
      setQuests: (quests) => set({ quests }),
      
      addQuest: (quest) => set((state) => ({
        quests: [...state.quests, quest],
      })),
      
      updateProgress: (questId, objectiveIndex, progress, userId) => {
        set((state) => ({
          quests: state.quests.map(q => {
            if (q.id === questId) {
              const updatedObjectives = [...q.objectives];
              updatedObjectives[objectiveIndex] = {
                ...updatedObjectives[objectiveIndex],
                current: Math.min(progress, updatedObjectives[objectiveIndex].target),
              };
              return { ...q, objectives: updatedObjectives };
            }
            return q;
          }),
        }));
        
        updateQuestProgress(userId, questId, objectiveIndex, progress);
        get().checkQuestCompletion(questId, userId);
      },
      
      incrementProgress: (questId, objectiveIndex, amount, userId) => {
        const { quests, updateProgress } = get();
        const quest = quests.find(q => q.id === questId);
        if (!quest) return;
        
        const currentProgress = quest.objectives[objectiveIndex].current;
        updateProgress(questId, objectiveIndex, currentProgress + amount, userId);
      },
      
      completeQuest: (questId, userId) => {
        set((state) => ({
          quests: state.quests.map(q =>
            q.id === questId
              ? { ...q, status: 'Completed', completedAt: Date.now() }
              : q
          ),
        }));
        
        const quest = get().quests.find(q => q.id === questId);
        if (quest) {
          completeQuest(userId, questId, quest.type);
        }
      },
      
      claimReward: (questId, userId) => {
        set((state) => ({
          quests: state.quests.map(q =>
            q.id === questId ? { ...q, status: 'Claimed' } : q
          ),
        }));
        
        const quest = get().quests.find(q => q.id === questId);
        if (quest) {
          claimQuestReward(userId, questId, quest.type);
        }
      },
      
      checkQuestCompletion: (questId, userId) => {
        const { quests, completeQuest: completeQuestAction } = get();
        const quest = quests.find(q => q.id === questId);
        
        if (!quest || quest.status !== 'Active') return;
        
        const allComplete = quest.objectives.every(obj => obj.current >= obj.target);
        
        if (allComplete) {
          completeQuestAction(questId, userId);
        }
      },
    }),
    {
      name: 'quest-storage',
    }
  )
);
