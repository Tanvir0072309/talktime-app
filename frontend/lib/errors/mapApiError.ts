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
  502: { code: 'SERVICE_UNAVAILABLE', message: 'Service temporarily unavailable. Please try again.' },
  503: { code: 'SERVICE_UNAVAILABLE', message: 'Service is not connected or temporarily unavailable.' },
  504: { code: 'TIMEOUT', message: 'Server gateway timed out. Please try again.' },
};

const isGenericAction = (action?: string) =>
  !action || /^(error|failed|request failed|something went wrong)$/i.test(action.trim());

const isGenericServerMessage = (msg?: string) =>
  !msg || /^(internal server error|error|request failed with status code \d+)$/i.test(msg.trim());

const withActionPrefix = (message: string, context?: ErrorContext) => {
  if (isGenericAction(context?.action)) return message;
  const action = context!.action!.trim();
  if (message.toLowerCase().startsWith(action.toLowerCase())) return message;
  return `${action}: ${message}`;
};

const extractServerDetails = (data: any) => {
  const backendCode = typeof data?.code === 'string' ? data.code : undefined;

  const validationDetails = Array.isArray(data?.errors)
    ? (data.errors as { message?: string; path?: string }[])
        .map(e => (e.path ? `${e.path}: ${e.message || 'Invalid value'}` : e.message))
        .filter(Boolean)
        .join(', ')
    : '';

  const dataMessage = typeof data?.message === 'string' ? data.message.trim() : '';
  const dataError = typeof data?.error === 'string' ? data.error.trim() : '';
  const nestedErrorMessage =
    typeof data?.errors?.message === 'string' ? data.errors.message.trim() : '';

  const specificMessage =
    validationDetails ||
    (!isGenericServerMessage(dataMessage) ? dataMessage : '') ||
    dataError ||
    nestedErrorMessage ||
    dataMessage;

  return { backendCode, specificMessage };
};

export const mapApiError = (error: unknown, context?: ErrorContext): AppError => {
  if (typeof error === 'string') {
    return { code: 'UNKNOWN', message: withActionPrefix(error, context), endpoint: context?.endpoint };
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const endpoint = context?.endpoint ?? error.config?.url;
    const data = error.response?.data as any;
    const { backendCode, specificMessage } = extractServerDetails(data);
    const rawMessage =
      specificMessage || (typeof error.message === 'string' ? error.message : undefined);

    if (!error.response) {
      const networkCode = String(error.code || '');
      const timeout = networkCode === 'ECONNABORTED' || /timeout/i.test(String(error.message || ''));
      return {
        code: timeout ? 'TIMEOUT' : 'NETWORK',
        message: withActionPrefix(
          timeout
            ? 'Request timed out. Server took too long to respond.'
            : 'Unable to connect to the server. Check your internet or backend connection.',
          context,
        ),
        status,
        rawMessage,
        endpoint,
      };
    }

    if (backendCode === 'WHATSAPP_NOT_CONNECTED' || backendCode === 'WHATSAPP_API_ERROR') {
      return {
        code: 'WHATSAPP_NOT_CONNECTED',
        message: specificMessage || 'WhatsApp is not connected. Please configure WhatsApp settings first.',
        status,
        rawMessage,
        endpoint,
      };
    }

    if (status && status >= 500) {
      const fallback = byStatus[status]?.message || 'Something went wrong on our side. Please try again.';
      const resolved = !isGenericServerMessage(specificMessage) ? specificMessage : fallback;
      return {
        code: byStatus[status]?.code || 'SERVER',
        message: withActionPrefix(resolved, context),
        status,
        rawMessage,
        endpoint,
      };
    }

    const mapped = status ? byStatus[status] : undefined;
    if (mapped) {
      const resolvedMessage = !isGenericServerMessage(specificMessage) ? specificMessage : mapped.message;
      return {
        code: mapped.code,
        message: withActionPrefix(resolvedMessage, context),
        status,
        rawMessage,
        endpoint,
      };
    }

    return {
      code: 'UNKNOWN',
      message: withActionPrefix(
        !isGenericServerMessage(specificMessage) ? specificMessage : DEFAULT_MESSAGE,
        context,
      ),
      status,
      rawMessage,
      endpoint,
    };
  }

  if (error instanceof Error) {
    return {
      code: 'UNKNOWN',
      message: withActionPrefix(error.message || DEFAULT_MESSAGE, context),
      rawMessage: error.message,
      endpoint: context?.endpoint,
    };
  }

  return { code: 'UNKNOWN', message: withActionPrefix(DEFAULT_MESSAGE, context), endpoint: context?.endpoint };
};
