import { useCallback, useLayoutEffect, useRef } from 'react';

// Keep subscriptions stable while invoking the latest committed handler.
export function useEventCallback<Args extends unknown[], R>(handler: (...args: Args) => R) {
  const latest = useRef(handler);
  useLayoutEffect(() => {
    latest.current = handler;
  }, [handler]);
  return useCallback((...args: Args) => latest.current(...args), []);
}
