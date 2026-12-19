import { useState, useCallback } from 'react';

import type { ErrorContext } from '@/lib/errors/appError';

import { notifyError } from '@/lib/toast';
import { mapApiError } from '@/lib/errors/mapApiError';

type UseAsyncTaskOptions = {
  toastOnError?: boolean;
  errorContext?: ErrorContext;
  showBlockingSkeleton?: boolean;
};

export function useAsyncTask<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  options: UseAsyncTaskOptions = {},
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBlocking, setIsBlocking] = useState(false);

  const run = useCallback(
    async (...args: TArgs): Promise<TResult> => {
      setLoading(true);
      setError(null);
      setIsBlocking(Boolean(options.showBlockingSkeleton));
      try {
        return await fn(...args);
      } catch (err) {
        const mapped = mapApiError(err, options.errorContext);
        setError(mapped.message);
        if (options.toastOnError !== false) {
          notifyError(err, { context: options.errorContext });
        }
        throw err;
      } finally {
        setLoading(false);
        setIsBlocking(false);
      }
    },
    [fn, options.errorContext, options.showBlockingSkeleton, options.toastOnError],
  );

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setIsBlocking(false);
  }, []);

  return { error, isBlocking, loading, reset, run };
}
