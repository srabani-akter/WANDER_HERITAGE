// =========================================================
// useAsync — run a service call and track loading / error / data.
// Every list in the app uses this so loading, empty and error
// states behave the same everywhere.
// =========================================================
import { useCallback, useEffect, useState } from 'react';

export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ loading: true, error: null, data: null, meta: {} });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((res) => { if (alive) setState({ loading: false, error: null, data: res.data, meta: res.meta || {} }); })
      .catch((err) => { if (alive) setState({ loading: false, error: err.message || 'Something went wrong.', data: null, meta: {} }); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const retry = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, retry };
}
