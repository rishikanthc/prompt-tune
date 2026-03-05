import { vi } from 'vitest';

// Node.js 25 has built-in localStorage but it's file-backed and restricted.
// We replace it with a proper in-memory mock for tests.
const createLocalStorageMock = () => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = String(value); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
    get length() { return Object.keys(store).length; },
    key: (i: number) => Object.keys(store)[i] ?? null,
  };
};

vi.stubGlobal('localStorage', createLocalStorageMock());
