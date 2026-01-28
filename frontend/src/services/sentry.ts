/**
 * Sentry Error Tracking Configuration for Frontend
 */
import * as Sentry from '@sentry/react'

/**
 * Initialize Sentry SDK for error tracking and performance monitoring
 */
export function initializeSentry() {
  const sentryDsn = import.meta.env.VITE_SENTRY_DSN
  const environment = import.meta.env.VITE_ENVIRONMENT || 'development'
  const version = import.meta.env.VITE_VERSION || '0.1.0'

  // Only initialize Sentry if DSN is provided
  if (!sentryDsn || sentryDsn === '<YOUR_SENTRY_DSN>') {
    console.log('Sentry DSN not configured, skipping initialization')
    return
  }

  Sentry.init({
    dsn: sentryDsn,
    environment,
    release: `tracebase-frontend@${version}`,

    // Performance Monitoring
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],

    // Set tracesSampleRate to 1.0 to capture 100%
    // of transactions for performance monitoring.
    // We recommend adjusting this value in production
    tracesSampleRate: environment === 'production' ? 0.2 : 1.0,

    // Capture Replay for 10% of all sessions,
    // plus for 100% of sessions with an error
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Ignore common errors
    ignoreErrors: [
      // Network errors
      'NetworkError',
      'Failed to fetch',
      'Load failed',
      // Browser extensions
      'Extension context invalidated',
      // Non-actionable errors
      'ResizeObserver loop limit exceeded',
    ],

    beforeSend(event, _hint) {
      // Filter out events in development
      if (environment === 'development') {
        console.log('Sentry event (dev mode):', event)
        return null
      }

      // Don't send events for non-errors
      if (event.level === 'info' || event.level === 'warning') {
        return null
      }

      return event
    },
  })

  console.log(`Sentry initialized for ${environment} environment`)
}

/**
 * Set user context for Sentry events
 */
export function setUserContext(userId: string, email?: string, companyId?: string) {
  Sentry.setUser({
    id: userId,
    email,
    company_id: companyId,
  })
}

/**
 * Clear user context
 */
export function clearUserContext() {
  Sentry.setUser(null)
}

/**
 * Capture a custom message
 */
export function captureMessage(message: string, level: Sentry.SeverityLevel = 'info') {
  Sentry.captureMessage(message, level)
}

/**
 * Capture an exception with context
 */
export function captureException(error: Error, context?: Record<string, any>) {
  Sentry.captureException(error, {
    extra: context,
  })
}

/**
 * Add breadcrumb for debugging
 */
export function addBreadcrumb(
  message: string,
  category: string,
  data?: Record<string, any>
) {
  Sentry.addBreadcrumb({
    message,
    category,
    data,
    level: 'info',
  })
}
