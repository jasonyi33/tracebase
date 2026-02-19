type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const PREFIX = '[Tracebase Agent]'

let currentLevel: LogLevel = 'info'

export function setLogLevel(level: LogLevel): void {
  currentLevel = level
}

export function getLogLevel(): LogLevel {
  return currentLevel
}

function shouldLog(level: LogLevel): boolean {
  return LEVELS[level] >= LEVELS[currentLevel]
}

export const logger = {
  debug(...args: unknown[]): void {
    if (shouldLog('debug')) console.debug(PREFIX, ...args) // eslint-disable-line no-console
  },
  info(...args: unknown[]): void {
    if (shouldLog('info')) console.info(PREFIX, ...args) // eslint-disable-line no-console
  },
  warn(...args: unknown[]): void {
    if (shouldLog('warn')) console.warn(PREFIX, ...args) // eslint-disable-line no-console
  },
  error(...args: unknown[]): void {
    if (shouldLog('error')) console.error(PREFIX, ...args) // eslint-disable-line no-console
  },
}
