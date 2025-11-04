/**
 * Lightweight logger for Tracebase SDK
 * Can be disabled in production builds
 */

const LOG_ENABLED = process.env.NODE_ENV === 'development' || process.env.TRACEBASE_DEBUG === 'true';

export const logger = {
  log: (...args: any[]) => {
    if (LOG_ENABLED) {
      console.log('[Tracebase SDK]', ...args);
    }
  },
  
  warn: (...args: any[]) => {
    if (LOG_ENABLED) {
      console.warn('[Tracebase SDK]', ...args);
    }
  },
  
  error: (...args: any[]) => {
    // Always log errors
    console.error('[Tracebase SDK]', ...args);
  },
  
  debug: (...args: any[]) => {
    if (LOG_ENABLED) {
      console.debug('[Tracebase SDK]', ...args);
    }
  }
};
