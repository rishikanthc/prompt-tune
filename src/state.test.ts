import { describe, it, expect, vi } from 'vitest';
import { Store } from './state';

describe('Store', () => {
  it('initializes with default value', () => {
    const store = new Store({ count: 0 });
    expect(store.get()).toEqual({ count: 0 });
  });

  it('updates value with set()', () => {
    const store = new Store({ count: 0 });
    store.set({ count: 5 });
    expect(store.get()).toEqual({ count: 5 });
  });

  it('supports partial updates with update()', () => {
    const store = new Store({ a: 1, b: 2 });
    store.update({ a: 10 });
    expect(store.get()).toEqual({ a: 10, b: 2 });
  });

  it('notifies subscribers on set()', () => {
    const store = new Store({ count: 0 });
    const callback = vi.fn();
    store.subscribe(callback);
    store.set({ count: 1 });
    expect(callback).toHaveBeenCalledWith({ count: 1 });
  });

  it('notifies subscribers on update()', () => {
    const store = new Store({ a: 1, b: 2 });
    const callback = vi.fn();
    store.subscribe(callback);
    store.update({ a: 10 });
    expect(callback).toHaveBeenCalledWith({ a: 10, b: 2 });
  });

  it('unsubscribes correctly', () => {
    const store = new Store({ count: 0 });
    const callback = vi.fn();
    const unsub = store.subscribe(callback);
    unsub();
    store.set({ count: 1 });
    expect(callback).not.toHaveBeenCalled();
  });

  it('does not notify if value is identical reference', () => {
    const value = { count: 0 };
    const store = new Store(value);
    const callback = vi.fn();
    store.subscribe(callback);
    store.set(value);
    expect(callback).not.toHaveBeenCalled();
  });
});
