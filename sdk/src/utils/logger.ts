/**
 * Simple leveled logger for the Tracebase SDK.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export class Logger {
  private level: number;
  private prefix: string;

  constructor(level: LogLevel = 'info', prefix = '[tracebase]') {
    this.level = LEVELS[level];
    this.prefix = prefix;
  }

  debug(msg: string, ...args: unknown[]): void {
    if (this.level <= LEVELS.debug) {
      console.debug(`${this.prefix} ${msg}`, ...args);
    }
  }

  info(msg: string, ...args: unknown[]): void {
    if (this.level <= LEVELS.info) {
      console.info(`${this.prefix} ${msg}`, ...args);
    }
  }

  warn(msg: string, ...args: unknown[]): void {
    if (this.level <= LEVELS.warn) {
      console.warn(`${this.prefix} ${msg}`, ...args);
    }
  }

  error(msg: string, ...args: unknown[]): void {
    if (this.level <= LEVELS.error) {
      console.error(`${this.prefix} ${msg}`, ...args);
    }
  }
}
