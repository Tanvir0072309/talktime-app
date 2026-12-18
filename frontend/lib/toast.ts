import Toast from 'react-native-toast-message';

import type { ErrorContext } from '@/lib/errors/appError';

import { mapApiError } from '@/lib/errors/mapApiError';

export const notifySuccess = (title: string, message?: string) => {
  Toast.show({ text1: title, text2: message, type: 'success', visibilityTime: 2000 });
};

export const notifyInfo = (title: string, message?: string) => {
  Toast.show({ text1: title, text2: message, type: 'info', visibilityTime: 2000 });
};

export const notifyError = (
  errorOrMessage: unknown,
  options?: { title?: string; context?: ErrorContext; fallbackMessage?: string },
) => {
  const title = options?.title || 'Error';
  const context: ErrorContext = {
    action: options?.context?.action || title,
    endpoint: options?.context?.endpoint,
  };

  if (typeof errorOrMessage === 'string') {
    Toast.show({
      text1: title,
      text2: errorOrMessage || options?.fallbackMessage || 'Something went wrong. Please try again.',
      type: 'error',
      visibilityTime: 3000,
    });
    return;
  }

  const appError = mapApiError(errorOrMessage, context);
  Toast.show({
    text1: title,
    text2: appError.message || options?.fallbackMessage || 'Something went wrong. Please try again.',
    type: 'error',
    visibilityTime: 3000,
  });
};
