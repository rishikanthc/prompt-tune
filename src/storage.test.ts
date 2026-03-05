import { describe, it, expect, vi, beforeEach } from 'vitest';
import { debounce, saveState, loadState } from './storage';

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('delays execution', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);
    debounced();
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledOnce();
  });

  it('resets timer on subsequent calls', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);
    debounced();
    vi.advanceTimersByTime(50);
    debounced();
    vi.advanceTimersByTime(50);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledOnce();
  });
});

describe('saveState / loadState', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and loads state', () => {
    const state = { prompts: { system: 'hello', task: 'world' } };
    saveState(state);
    expect(loadState()).toEqual(state);
  });

  it('returns null for missing state', () => {
    expect(loadState()).toBeNull();
  });

  it('returns null for corrupted state', () => {
    localStorage.setItem('prompt-tune-state', 'not json');
    expect(loadState()).toBeNull();
  });
});
