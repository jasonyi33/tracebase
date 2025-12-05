/**
 * Simple logger utility for midnight-service
 * 
 * Production: Replace with Winston or Pino for structured logging
 */

export const logger = {
  info: (...args: any[]) => {
    console.log('[INFO]', new Date().toISOString(), ...args);
  },
  
  error: (...args: any[]) => {
    console.error('[ERROR]', new Date().toISOString(), ...args);
  },
  
  warn: (...args: any[]) => {
    console.warn('[WARN]', new Date().toISOString(), ...args);
  },
  
  debug: (...args: any[]) => {
    if (process.env.LOG_LEVEL === 'debug') {
      console.debug('[DEBUG]', new Date().toISOString(), ...args);
    }
  }
};
