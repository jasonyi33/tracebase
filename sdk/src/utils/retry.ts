/**
 * Exponential backoff retry utility.
 */

export interface RetryOptions {
  maxRetries?: number;      // default: 3
  baseDelayMs?: number;     // default: 1000
  maxDelayMs?: number;      // default: 30000
  factor?: number;          // default: 2
  retryOn?: (error: Error) => boolean; // default: always retry
}

const DEFAULTS: Required<Omit<RetryOptions, 'retryOn'>> = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  factor: 2,
};

export async function retry<T>(
  fn: () => Promise<T>,
  opts?: RetryOptions,
): Promise<T> {
  const cfg = { ...DEFAULTS, ...opts };
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= cfg.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      if (attempt === cfg.maxRetries) break;
      if (opts?.retryOn && !opts.retryOn(lastError)) break;

      const delay = Math.min(
        cfg.baseDelayMs * Math.pow(cfg.factor, attempt),
        cfg.maxDelayMs,
      );
      // Add jitter: ±25 %
      const jitter = delay * (0.75 + Math.random() * 0.5);
      await new Promise((r) => setTimeout(r, jitter));
    }
  }

  throw lastError;
}
