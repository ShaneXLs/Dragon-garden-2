import { collection, doc, getDocs, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase.config';
import type { Dragon, DragonElement, DragonPersonality, DragonStage } from '../types';
import { generateId, randomElement } from '../utils/helpers';

export const createDragon = async (
  userId: string,
  element: DragonElement,
  personality?: DragonPersonality
): Promise<Dragon> => {
  const dragonId = generateId();
  
  const personalities: DragonPersonality[] = ['Brave', 'Shy', 'Playful', 'Lazy', 'Curious'];
  const selectedPersonality = personality || randomElement(personalities);
  
  const dragon: Dragon = {
    id: dragonId,
    name: `${element} Dragon`,
    element,
    personality: selectedPersonality,
    stage: 'Baby',
    stats: {
      hunger: 80,
      energy: 80,
      cleanliness: 80,
      happiness: 80,
    },
    bondPoints: 0,
    bondLevel: 0,
    likes: [],
    cosmetics: {
      hasHorns: false,
      hasWings: false,
      tailType: 'basic',
    },
    trailType: element,
    createdAt: Date.now(),
    lastCareTime: Date.now(),
    evolutionProgress: {
      careStreak: 0,
      minigamePlays: 0,
    },
  };

  const docRef = doc(db, `dragons/${userId}/dragons`, dragonId);
  await setDoc(docRef, dragon);
  
  return dragon;
};

export const getDragons = async (userId: string): Promise<Dragon[]> => {
  const querySnapshot = await getDocs(collection(db, `dragons/${userId}/dragons`));
  return querySnapshot.docs.map(doc => doc.data() as Dragon);
};

export const updateDragon = async (
  userId: string,
  dragonId: string,
  updates: Partial<Dragon>
): Promise<void> => {
  const docRef = doc(db, `dragons/${userId}/dragons`, dragonId);
  await updateDoc(docRef, updates);
};

export const deleteDragon = async (userId: string, dragonId: string): Promise<void> => {
  const docRef = doc(db, `dragons/${userId}/dragons`, dragonId);
  await deleteDoc(docRef);
};

export const evolveDragon = async (
  userId: string,
  dragonId: string,
  newStage: DragonStage
): Promise<void> => {
  const updates: Partial<Dragon> = {
    stage: newStage,
  };

  // Update cosmetics based on stage
  if (newStage === 'Teen') {
    updates.cosmetics = {
      hasHorns: true,
      hasWings: false,
      tailType: 'fancy',
    };
  } else if (newStage === 'Adult') {
    updates.cosmetics = {
      hasHorns: true,
      hasWings: true,
      tailType: 'spiky',
    };
  }

  await updateDragon(userId, dragonId, updates);
};
