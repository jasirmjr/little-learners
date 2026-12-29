import { useCallback, useEffect, useState } from 'react';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Errors worth retrying: no answer at all (server asleep / network blip) or a 5xx from the host.
const retryable = (err) => !err.status || err.status >= 500;

/**
 * Runs an async loader on mount (and when deps change). Returns { data, error, loading, reload, setData }.
 * Options:
 *   initialData - shown immediately (e.g. a cached copy) while the fresh data loads.
 *   retryFor    - keep retrying failed loads for this many ms (the free server can take ~1 min to wake up).
 */
export function useFetch(loader, deps = [], { initialData = null, retryFor = 0 } = {}) {
  const [data, setData] = useState(initialData);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    const giveUpAt = Date.now() + retryFor;
    for (let delay = 1500; ; delay = Math.min(delay * 1.6, 8000)) {
      try {
        setData(await run());
        break;
      } catch (err) {
        if (!retryable(err) || Date.now() + delay > giveUpAt) {
          setError(err.message);
          break;
        }
        await wait(delay);
      }
    }
    setLoading(false);
  }, [run, retryFor]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, loading, reload, setData };
}
