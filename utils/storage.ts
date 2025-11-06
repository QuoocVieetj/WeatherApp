import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'weather.search.history.v1';

export async function getHistory(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr as string[];
    return [];
  } catch {
    return [];
  }
}

export async function pushHistory(query: string, limit = 8): Promise<string[]> {
  const current = await getHistory();
  const next = [query, ...current.filter((q) => q.toLowerCase() !== query.toLowerCase())].slice(0, limit);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export async function removeHistory(query: string): Promise<string[]> {
  const current = await getHistory();
  const next = current.filter((q) => q.toLowerCase() !== query.toLowerCase());
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}


