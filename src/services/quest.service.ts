import { collection, doc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase.config';
import type { Quest, QuestType, QuestStatus } from '../types';
import { generateId } from '../utils/helpers';
import { DAILY_QUEST_TEMPLATES, STORY_QUESTS } from '../utils/constants';

export const generateDailyQuests = async (userId: string): Promise<Quest[]> => {
  // Select 3 random daily quests
  const selectedTemplates = [];
  const availableTemplates = [...DAILY_QUEST_TEMPLATES];
  
  for (let i = 0; i < 3 && availableTemplates.length > 0; i++) {
    const index = Math.floor(Math.random() * availableTemplates.length);
    selectedTemplates.push(availableTemplates.splice(index, 1)[0]);
  }
  
  const quests: Quest[] = selectedTemplates.map(template => ({
    id: generateId(),
    type: 'Daily' as QuestType,
    title: template.title,
    description: template.description,
    objectives: [
      {
        ...template.objective,
        current: 0,
        description: template.description,
      },
    ],
    rewards: template.rewards,
    status: 'Active' as QuestStatus,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  }));
  
  // Save to Firestore
  for (const quest of quests) {
    const docRef = doc(db, `quests/${userId}/daily`, quest.id);
    await setDoc(docRef, quest);
  }
  
  return quests;
};

export const getQuests = async (userId: string): Promise<Quest[]> => {
  const dailySnapshot = await getDocs(collection(db, `quests/${userId}/daily`));
  const storySnapshot = await getDocs(collection(db, `quests/${userId}/story`));
  
  const dailyQuests = dailySnapshot.docs.map(doc => doc.data() as Quest);
  const storyQuests = storySnapshot.docs.map(doc => doc.data() as Quest);
  
  return [...dailyQuests, ...storyQuests];
};

export const updateQuestProgress = async (
  userId: string,
  questId: string,
  objectiveIndex: number,
  progress: number
): Promise<void> => {
  const questRef = doc(db, `quests/${userId}/daily`, questId);
  const storyRef = doc(db, `quests/${userId}/story`, questId);
  
  // Try to update in daily quests
  try {
    await updateDoc(questRef, {
      [`objectives.${objectiveIndex}.current`]: progress,
    });
  } catch (error) {
    // If not found in daily, try story quests
    await updateDoc(storyRef, {
      [`objectives.${objectiveIndex}.current`]: progress,
    });
  }
};

export const completeQuest = async (
  userId: string,
  questId: string,
  type: QuestType
): Promise<void> => {
  const collectionName = type === 'Daily' ? 'daily' : 'story';
  const docRef = doc(db, `quests/${userId}/${collectionName}`, questId);
  
  await updateDoc(docRef, {
    status: 'Completed',
    completedAt: Date.now(),
  });
};

export const claimQuestReward = async (
  userId: string,
  questId: string,
  type: QuestType
): Promise<void> => {
  const collectionName = type === 'Daily' ? 'daily' : 'story';
  const docRef = doc(db, `quests/${userId}/${collectionName}`, questId);
  
  await updateDoc(docRef, {
    status: 'Claimed',
  });
};

export const initializeStoryQuests = async (userId: string): Promise<void> => {
  for (const template of STORY_QUESTS) {
    const quest: Quest = {
      id: template.id,
      type: 'Story',
      title: template.title,
      description: template.description,
      objectives: template.objectives.map(obj => ({
        ...obj,
        current: 0,
      })),
      rewards: template.rewards,
      status: 'Active',
    };
    
    const docRef = doc(db, `quests/${userId}/story`, quest.id);
    await setDoc(docRef, quest);
  }
};
