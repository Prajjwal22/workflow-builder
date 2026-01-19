export const STORAGE_KEY = "tax_poc_workflow_record_v1";

export function saveJSON(key: string, value: any) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadJSON<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  return JSON.parse(raw) as T;
}
