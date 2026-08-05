import { StorageKey, StorageRecord } from '../types';

export function getItem<T>(key: StorageKey): T | null {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return null;
    const record: StorageRecord<T> = JSON.parse(stored);
    return record.value;
  } catch {
    return null;
  }
}

export function setItem<T>(key: StorageKey, value: T): void {
  try {
    const record: StorageRecord<T> = {
      value,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(record));
  } catch {
    console.error(`Failed to save item for key: ${key}`);
  }
}

export function removeItem(key: StorageKey): void {
  try {
    localStorage.removeItem(key);
  } catch {
    console.error(`Failed to remove item for key: ${key}`);
  }
}

export function getList<T>(key: StorageKey): T[] {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    const record: StorageRecord<T[]> = JSON.parse(stored);
    return record.value;
  } catch {
    return [];
  }
}

export function appendToList<T>(key: StorageKey, item: T): void {
  try {
    const list = getList<T>(key);
    list.push(item);
    setItem(key, list);
  } catch {
    console.error(`Failed to append to list for key: ${key}`);
  }
}

export function removeFromList<T>(
  key: StorageKey,
  predicate: (item: T) => boolean
): void {
  try {
    const list = getList<T>(key);
    const filtered = list.filter((item) => !predicate(item));
    setItem(key, filtered);
  } catch {
    console.error(`Failed to remove from list for key: ${key}`);
  }
}

export function clearAll(): void {
  try {
    localStorage.clear();
  } catch {
    console.error('Failed to clear localStorage');
  }
}
