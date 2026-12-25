import { useCallback, useEffect, useState } from 'react';

/** Runs a service call and tracks it: { status: 'loading' | 'ready' | 'error', data, retry }. `request` must be stable. */
export function useRequest(request) {
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState({ status: 'loading' });
    request().then(
      (data) => current && setState({ status: 'ready', data }),
      () => current && setState({ status: 'error' }),
    );
    return () => { current = false; };
  }, [request, attempt]);

  return { ...state, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
