import AsyncStorage from '@react-native-async-storage/async-storage';

// Adim ilerlemesi TELEFONDA tutulur (Hafta 8): uyelik gerekmez, kisisel veri sunucuya gitmez.
// Bicim: { "<islemId>": [tamamlanan adim id'leri] }
const STORAGE_KEY = 'nereyegit_progress';

export type ProgressMap = Record<string, number[]>;

export async function loadProgress(): Promise<ProgressMap> {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  if (json !== null) {
    return JSON.parse(json) as ProgressMap;
  }
  return {};
}

// State'teki degil, parametre olarak verilen guncel haritayi kaydeder.
export async function saveProgress(newMap: ProgressMap): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newMap));
}

// clear() degil, yalnizca kendi key'imizi sileriz.
export async function clearProgress(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
