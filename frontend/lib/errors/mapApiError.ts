import axios from 'axios';

import type { AppError, AppErrorCode, ErrorContext } from './appError';

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

const byStatus: Record<number, { code: AppErrorCode; message: string }> = {
  400: { code: 'VALIDATION', message: 'Please check your input and try again.' },
  401: { code: 'UNAUTHORIZED', message: 'Your session expired. Please log in again.' },
  403: { code: 'FORBIDDEN', message: 'You do not have permission to do this action.' },
  404: { code: 'NOT_FOUND', message: 'Requested data was not found.' },
  409: { code: 'CONFLICT', message: 'This data already exists or conflicts with current state.' },
  422: { code: 'VALIDATION', message: 'Please check your input and try again.' },
  429: { code: 'RATE_LIMIT', message: 'Too many attempts. Please wait and try again.' },
};

const withActionPrefix = (message: string, context?: ErrorContext) => {
  if (!context?.action) return message;
  return `${context.action}: ${message}`;
};

export const mapApiError = (error: unknown, context?: ErrorContext): AppError => {
  if (typeof error === 'string') {
    return { code: 'UNKNOWN', endpoint: context?.endpoint, message: withActionPrefix(error, context) };
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const endpoint = context?.endpoint ?? error.config?.url;
    const rawMessage =
      typeof error.response?.data?.message === 'string'
        ? error.response.data.message
        : typeof error.message === 'string'
          ? error.message
          : undefined;

    if (!error.response) {
      const networkCode = String(error.code || '');
      const timeout = networkCode === 'ECONNABORTED' || /timeout/i.test(String(error.message || ''));
      return {
        code: timeout ? 'TIMEOUT' : 'NETWORK',
        endpoint,
        message: withActionPrefix('Unable to connect. Check your internet and try again.', context),
        rawMessage,
        status,
      };
    }

    if (status && status >= 500) {
      return {
        code: 'SERVER',
        endpoint,
        message: withActionPrefix('Something went wrong on our side. Please try again.', context),
        rawMessage,
        status,
      };
    }

    const mapped = status ? byStatus[status] : undefined;
    if (mapped) {
      return {
        code: mapped.code,
        endpoint,
        message: withActionPrefix(mapped.message, context),
        rawMessage,
        status,
      };
    }

    return {
      code: 'UNKNOWN',
      endpoint,
      message: withActionPrefix(DEFAULT_MESSAGE, context),
      rawMessage,
      status,
    };
  }

  if (error instanceof Error) {
    return {
      code: 'UNKNOWN',
      endpoint: context?.endpoint,
      message: withActionPrefix(DEFAULT_MESSAGE, context),
      rawMessage: error.message,
    };
  }

  return { code: 'UNKNOWN', endpoint: context?.endpoint, message: withActionPrefix(DEFAULT_MESSAGE, context) };
};
