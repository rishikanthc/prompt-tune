type Listener<T> = (value: T) => void;

export class Store<T extends Record<string, unknown>> {
  private value: T;
  private listeners: Set<Listener<T>> = new Set();

  constructor(initialValue: T) {
    this.value = initialValue;
  }

  get(): T {
    return this.value;
  }

  set(newValue: T): void {
    if (newValue === this.value) return;
    this.value = newValue;
    this.notify();
  }

  update(partial: Partial<T>): void {
    this.value = { ...this.value, ...partial };
    this.notify();
  }

  subscribe(listener: Listener<T>): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.value);
    }
  }
}

// --- Application Stores ---

export interface PromptState {
  system: string;
  task: string;
}

export interface ParamState {
  temperature: number;
  top_p: number;
  min_p: number;
  top_k: number;
  repeat_last_n: number;
  frequency_penalty: number;
  presence_penalty: number;
  repeat_penalty: number;
  dry_multiplier: number;
  dry_base: number;
  dry_allowed_length: number;
}

export interface SettingsState {
  serverUrl: string;
  apiMode: 'chat' | 'completion';
  modelId: string;
}

export interface UiState {
  isGenerating: boolean;
  thinkingExpanded: boolean;
}

export const DEFAULT_PARAMS: ParamState = {
  temperature: 0.8,
  top_p: 0.95,
  min_p: 0.05,
  top_k: 40,
  repeat_last_n: 64,
  frequency_penalty: 0.0,
  presence_penalty: 0.0,
  repeat_penalty: 1.1,
  dry_multiplier: 0.0,
  dry_base: 1.75,
  dry_allowed_length: 2,
};

export const DEFAULT_SETTINGS: SettingsState = {
  serverUrl: 'http://localhost:8080',
  apiMode: 'chat',
  modelId: '',
};

export const promptStore = new Store<PromptState>({ system: '', task: '' });
export const paramStore = new Store<ParamState>({ ...DEFAULT_PARAMS });
export const settingsStore = new Store<SettingsState>({ ...DEFAULT_SETTINGS });
export const uiStore = new Store<UiState>({ isGenerating: false, thinkingExpanded: false });
