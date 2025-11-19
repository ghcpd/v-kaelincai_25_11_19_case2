import { useEffect, useState } from 'react';

const moduleCache = {};

export function clearModuleCache() {
  Object.keys(moduleCache).forEach((k) => delete moduleCache[k]);
}

export function useAsyncModule(name, data, delayMs = 0, simulateError = null, cacheEnabled = true) {
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState({ status: 'idle', data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState({ status: 'loading', data: null, error: null });
      if (cacheEnabled && moduleCache[name] !== undefined && !simulateError) {
        setState({ status: 'loaded', data: moduleCache[name], error: null });
        return;
      }
      await new Promise((res) => setTimeout(res, delayMs));
      if (cancelled) return;
      if (simulateError) {
        setState({ status: 'error', data: null, error: simulateError });
        return;
      }
      moduleCache[name] = data;
      setState({ status: 'loaded', data, error: null });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [name, data, delayMs, simulateError, cacheEnabled, nonce]);

  const retry = () => setNonce((n) => n + 1);

  return { ...state, retry };
}
