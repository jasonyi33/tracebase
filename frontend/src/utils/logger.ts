/**
 * Lightweight logger for Tracebase frontend
 * Based on SDK logger pattern
 */

const LOG_ENABLED = import.meta.env.MODE === 'development' || import.meta.env.VITE_DEBUG === 'true';

export const logger = {
  log: (...args: any[]) => {
    if (LOG_ENABLED) {
      console.log('[Tracebase]', ...args);
    }
  },
  
  warn: (...args: any[]) => {
    if (LOG_ENABLED) {
      console.warn('[Tracebase]', ...args);
    }
  },
  
  error: (...args: any[]) => {
    // Always log errors
    console.error('[Tracebase]', ...args);
  },
  
  debug: (...args: any[]) => {
    if (LOG_ENABLED) {
      console.debug('[Tracebase]', ...args);
    }
  }
};
