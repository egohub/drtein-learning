import { useSyncExternalStore } from 'react';

/**
 * A small store kept in localStorage. It stands in for the database until Phase 8. Both apps are served
 * from one origin, so a change made in the admin app reaches an open student page, and the reverse.
 */
export function createStore(key, initial) {
  const read = () => {
    try {
      return { ...initial(), ...JSON.parse(localStorage.getItem(key)) };
    } catch {
      return initial();
    }
  };
  let state = read();
  const listeners = new Set();
  const notify = () => listeners.forEach((listener) => listener());
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const get = () => state;

  // Another tab changed something. Without this, the older tab would overwrite it.
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    state = read();
    notify();
  });

  return {
    get,
    /** `change` gets the current state and returns the fields to replace. */
    update(change) {
      state = { ...state, ...change(state) };
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        // Without storage the sample lasts for this visit only.
      }
      notify();
    },
    /** `select` must return a value that stays the same until it changes, such as one field of the state. */
    use: (select) => useSyncExternalStore(subscribe, () => select(state)),
  };
}
