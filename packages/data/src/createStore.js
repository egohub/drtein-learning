import { useSyncExternalStore } from 'react';

/** A small store that keeps what the page has loaded, so every screen shows the same rows. */
export function createStore(initial) {
  let state = initial();
  const listeners = new Set();
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return {
    get: () => state,
    /** `change` gets the current state and returns the fields to replace. */
    update(change) {
      state = { ...state, ...change(state) };
      listeners.forEach((listener) => listener());
    },
    /** `select` must return a value that stays the same until it changes, such as one field of the state. */
    use: (select) => useSyncExternalStore(subscribe, () => select(state)),
  };
}
