// Sentry configuration for frontend application
import { useEffect, type ReactNode } from 'react';
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/browser';

export const initSentry = () => {
  // Only initialize if SENTRY_DSN is provided in environment
  if (!import.meta.env.VITE_SENTRY_DSN) {
    console.warn('Sentry DSN not found in environment variables. Error tracking is disabled.');
    return;
  }

  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    integrations: [
      new BrowserTracing({
        // Set sampling rate for performance monitoring
        tracePropagationTargets: ['localhost', 'tracebase.app', /^\//],
      }),
      // Add React integration
      new Sentry.ReactRouterV6Integration(),
    ],
    // Capture 10% of transactions for performance monitoring
    tracesSampleRate: 0.1,
    // Set environment based on environment variable
    environment: import.meta.env.VITE_ENVIRONMENT || 'development',
    // Set release version if available
    release: import.meta.env.VITE_VERSION || 'dev',
    // Disable in development unless explicitly enabled
    enabled: import.meta.env.PROD || import.meta.env.VITE_ENABLE_SENTRY === 'true',
    // Ensure we don't collect PII automatically
    sendDefaultPii: false,
    // Only show errors in console during development
    beforeSend: (event) => {
      if (import.meta.env.DEV) {
        console.error('Sentry event:', event);
      }
      return event;
    },
  });

  // Set tags for better filtering in Sentry dashboard
  Sentry.setTag('app', 'tracebase-frontend');
};

/**
 * Hook to set user context in Sentry when user is authenticated
 * @param user - The authenticated user object or null if not authenticated
 */
export const useSentryUser = (user: { id: string; companyId?: string } | null) => {
  useEffect(() => {
    if (user) {
      Sentry.setUser({
        id: user.id,
        // Set additional context that helps with debugging
        company_id: user.companyId,
      });
    } else {
      // Clear user context when user logs out
      Sentry.setUser(null);
    }
  }, [user]);
};

/**
 * Capture an exception with additional context
 * @param error - The error object to capture
 * @param context - Additional context for the error
 */
export const captureException = (error: Error, context?: Record<string, any>) => {
  Sentry.withScope((scope) => {
    if (context) {
      // Add additional context to the error
      Object.entries(context).forEach(([key, value]) => {
        scope.setExtra(key, value);
      });
    }
    Sentry.captureException(error);
  });
};

/**
 * Manually capture a message with specified severity
 * @param message - The message to capture
 * @param level - The severity level of the message
 * @param context - Additional context for the message
 */
export const captureMessage = (
  message: string,
  level: Sentry.SeverityLevel = 'info',
  context?: Record<string, any>
) => {
  Sentry.withScope((scope) => {
    scope.setLevel(level);
    if (context) {
      Object.entries(context).forEach(([key, value]) => {
        scope.setExtra(key, value);
      });
    }
    Sentry.captureMessage(message);
  });
};

/**
 * Set the current transaction name
 * @param name - The transaction name
 */
export const setTransactionName = (name: string) => {
  const transaction = Sentry.startTransaction({ name });
  Sentry.configureScope((scope) => {
    scope.setSpan(transaction);
  });
  return transaction;
};

/**
 * Error boundary component to capture React rendering errors
 */
export const SentryErrorBoundary = ({ children }: { children: ReactNode }) => {
  return (
    <Sentry.ErrorBoundary
      fallback={({ error, resetError }) => (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>{error.message || 'An unexpected error occurred'}</p>
          <button onClick={resetError}>Try again</button>
        </div>
      )}
    >
      {children}
    </Sentry.ErrorBoundary>
  );
};