/**
 * Tests for logger.ts
 * Achieves 100% coverage of all branches, functions, lines, and statements
 */

import { logger } from './logger';

describe('logger', () => {
  let consoleLogSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;
  let consoleDebugSpy: jest.SpyInstance;
  let originalNodeEnv: string | undefined;
  let originalTracebaseDebug: string | undefined;

  beforeEach(() => {
    // Mock all console methods
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();

    // Store original env vars
    originalNodeEnv = process.env.NODE_ENV;
    originalTracebaseDebug = process.env.TRACEBASE_DEBUG;
  });

  afterEach(() => {
    // Restore all mocks
    consoleLogSpy.mockRestore();
    consoleWarnSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleDebugSpy.mockRestore();

    // Restore env vars
    if (originalNodeEnv !== undefined) {
      process.env.NODE_ENV = originalNodeEnv;
    } else {
      delete process.env.NODE_ENV;
    }
    if (originalTracebaseDebug !== undefined) {
      process.env.TRACEBASE_DEBUG = originalTracebaseDebug;
    } else {
      delete process.env.TRACEBASE_DEBUG;
    }
  });

  describe('development mode (LOG_ENABLED=true)', () => {
    beforeEach(() => {
      process.env.NODE_ENV = 'development';
      delete process.env.TRACEBASE_DEBUG;
      // Re-import to pick up new env vars
      jest.resetModules();
    });

    test('log() outputs to console with prefix', () => {
      const { logger: devLogger } = require('./logger');
      devLogger.log('test message', 123, { key: 'value' });
      
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'test message',
        123,
        { key: 'value' }
      );
    });

    test('warn() outputs to console with prefix', () => {
      const { logger: devLogger } = require('./logger');
      devLogger.warn('warning message', 'detail');
      
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'warning message',
        'detail'
      );
    });

    test('debug() outputs to console with prefix', () => {
      const { logger: devLogger } = require('./logger');
      devLogger.debug('debug info');
      
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'debug info'
      );
    });

    test('error() outputs to console with prefix', () => {
      const { logger: devLogger } = require('./logger');
      devLogger.error('error message', new Error('test error'));
      
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'error message',
        expect.any(Error)
      );
    });
  });

  describe('production mode (LOG_ENABLED=false)', () => {
    beforeEach(() => {
      process.env.NODE_ENV = 'production';
      delete process.env.TRACEBASE_DEBUG;
      // Re-import to pick up new env vars
      jest.resetModules();
    });

    test('log() does not output in production', () => {
      const { logger: prodLogger } = require('./logger');
      prodLogger.log('test message');
      
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    test('warn() does not output in production', () => {
      const { logger: prodLogger } = require('./logger');
      prodLogger.warn('warning');
      
      expect(consoleWarnSpy).not.toHaveBeenCalled();
    });

    test('debug() does not output in production', () => {
      const { logger: prodLogger } = require('./logger');
      prodLogger.debug('debug');
      
      expect(consoleDebugSpy).not.toHaveBeenCalled();
    });

    test('error() always outputs even in production', () => {
      const { logger: prodLogger } = require('./logger');
      prodLogger.error('critical error');
      
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'critical error'
      );
    });
  });

  describe('TRACEBASE_DEBUG override', () => {
    beforeEach(() => {
      process.env.NODE_ENV = 'production';
      process.env.TRACEBASE_DEBUG = 'true';
      // Re-import to pick up new env vars
      jest.resetModules();
    });

    test('log() outputs when TRACEBASE_DEBUG=true even in production', () => {
      const { logger: debugLogger } = require('./logger');
      debugLogger.log('debug enabled');
      
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'debug enabled'
      );
    });

    test('warn() outputs when TRACEBASE_DEBUG=true', () => {
      const { logger: debugLogger } = require('./logger');
      debugLogger.warn('debug warning');
      
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'debug warning'
      );
    });

    test('debug() outputs when TRACEBASE_DEBUG=true', () => {
      const { logger: debugLogger } = require('./logger');
      debugLogger.debug('debug output');
      
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'debug output'
      );
    });
  });

  describe('edge cases', () => {
    beforeEach(() => {
      process.env.NODE_ENV = 'development';
      jest.resetModules();
    });

    test('logger handles no arguments', () => {
      const { logger: devLogger } = require('./logger');
      devLogger.log();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('[Tracebase SDK]');
    });

    test('logger handles multiple arguments of different types', () => {
      const { logger: devLogger } = require('./logger');
      devLogger.log('string', 123, true, null, undefined, { obj: 'value' }, ['array']);
      
      expect(consoleLogSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'string',
        123,
        true,
        null,
        undefined,
        { obj: 'value' },
        ['array']
      );
    });

    test('error() handles Error objects', () => {
      const { logger: devLogger } = require('./logger');
      const error = new Error('test error');
      error.stack = 'Error: test error\n  at test.js:1:1';
      
      devLogger.error('Error occurred:', error);
      
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Tracebase SDK]',
        'Error occurred:',
        error
      );
    });
  });
});
