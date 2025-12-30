import { collection, doc, getDocs, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase.config';
import type { Egg, EggType, DragonElement } from '../types';
import { generateId, randomElement } from '../utils/helpers';
import { GAME_CONFIG } from '../utils/constants';

export const createEgg = async (
  userId: string,
  type: EggType,
  element?: DragonElement
): Promise<Egg> => {
  const eggId = generateId();
  
  const egg: Egg = {
    id: eggId,
    type,
    element,
    status: 'Owned',
    createdAt: Date.now(),
  };

  const docRef = doc(db, `eggs/${userId}/eggs`, eggId);
  await setDoc(docRef, egg);
  
  return egg;
};

export const getEggs = async (userId: string): Promise<Egg[]> => {
  const querySnapshot = await getDocs(collection(db, `eggs/${userId}/eggs`));
  return querySnapshot.docs.map(doc => doc.data() as Egg);
};

export const startIncubation = async (userId: string, eggId: string): Promise<void> => {
  const now = Date.now();
  const incubationEnd = now + GAME_CONFIG.EGG_INCUBATION_TIME;
  
  const docRef = doc(db, `eggs/${userId}/eggs`, eggId);
  await updateDoc(docRef, {
    status: 'Incubating',
    incubationStart: now,
    incubationEnd: incubationEnd,
  });
};

export const markEggReadyToHatch = async (userId: string, eggId: string): Promise<void> => {
  const docRef = doc(db, `eggs/${userId}/eggs`, eggId);
  await updateDoc(docRef, {
    status: 'ReadyToHatch',
  });
};

export const deleteEgg = async (userId: string, eggId: string): Promise<void> => {
  const docRef = doc(db, `eggs/${userId}/eggs`, eggId);
  await deleteDoc(docRef);
};

export const determineEggElement = (egg: Egg): DragonElement => {
  if (egg.element) return egg.element;
  
  const elements: DragonElement[] = ['Fire', 'Water', 'Nature', 'Air', 'Crystal', 'Shadow'];
  return randomElement(elements);
};
