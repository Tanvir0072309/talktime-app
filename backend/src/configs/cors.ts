import type { CorsOptions } from 'cors';

import { envConfig } from './env';

const allowedOrigins = (envConfig.CORS_ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin: string) => origin.trim())
  .filter(Boolean);

const isLocalDevOrigin = (origin: string): boolean =>
  envConfig.NODE_ENV !== 'production' &&
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);

export const corsConfig: CorsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser clients (Expo Go native, curl, Postman) with no Origin header.
    if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-ID'],
  credentials: true,
};
