import { useCallback, useEffect, useEffectEvent, useState } from 'react';

const EMPTY = { key: null, data: null, error: null };

/**
 * Loads data and tracks loading and error states.
 * key:     identifies what is being loaded; changing it shows the loader again.
 * version: changing it refreshes quietly while the old data stays on screen.
 */
export default function useFetch(fetcher, key, version = 0) {
  const [state, setState] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);

  const load = useEffectEvent((signal) => fetcher(signal));

  useEffect(() => {
    const controller = new AbortController();

    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ key, data, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        // "Not found" must replace old data; other errors can keep it visible
        const keepData = error.response?.status !== 404;
        setState((previous) => ({
          key,
          data: keepData && previous.key === key ? previous.data : null,
          error,
        }));
      });

    // Cancel outdated requests so an old response never overwrites a newer one
    return () => controller.abort();
  }, [key, version, attempt]);

  const retry = useCallback(() => {
    setState(EMPTY);
    setAttempt((n) => n + 1);
  }, []);

  const isCurrent = state.key === key;

  return {
    data: isCurrent ? state.data : null,
    error: isCurrent ? state.error : null,
    loading: !isCurrent,
    retry,
  };
}
