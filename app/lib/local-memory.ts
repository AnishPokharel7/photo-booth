export interface LocalMemory {
  id: string;
  dataUrl: string;
  caption: string;
  date: string;
  filter: "natural" | "warm" | "bw";
  favorite: boolean;
  albumId: string | null;
  createdAt: string;
}

const STORAGE_KEY = "together-booth.memories";

export function getLocalMemories(): LocalMemory[] {
  if (typeof window === "undefined") return [];
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value ? (JSON.parse(value) as LocalMemory[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalMemory(memory: LocalMemory) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([memory, ...getLocalMemories()]));
}

export function updateLocalMemory(id: string, update: Partial<LocalMemory>) {
  if (typeof window === "undefined") return;
  const memories = getLocalMemories().map((memory) =>
    memory.id === id ? { ...memory, ...update } : memory
  );
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
}

export function deleteLocalMemory(id: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(getLocalMemories().filter((memory) => memory.id !== id))
  );
}
