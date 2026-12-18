export type AppErrorCode =
  | 'NETWORK'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION'
  | 'RATE_LIMIT'
  | 'WHATSAPP_NOT_CONNECTED'
  | 'SERVICE_UNAVAILABLE'
  | 'SERVER'
  | 'UNKNOWN';

export type AppError = {
  code: AppErrorCode;
  message: string;
  status?: number;
  rawMessage?: string;
  endpoint?: string;
};

export type ErrorContext = {
  endpoint?: string;
  action?: string;
};
