/**
 * Geolocation module for detecting user jurisdiction
 *
 * Automatically detects user's geographical location based on IP address
 * to recommend appropriate privacy regulation (GDPR, CCPA, LGPD, PIPEDA).
 *
 * Features:
 * - Calls backend geolocation API
 * - Caches results in localStorage for 24 hours
 * - Graceful fallback on API failures
 *
 * @example
 * ```typescript
 * const detector = new GeolocationDetector('https://api.tracebase.io');
 * const result = await detector.detect();
 *
 * if (result.regulation_recommended === 'GDPR') {
 *   // Show GDPR-compliant consent modal
 * }
 * ```
 */

export interface GeolocationResult {
  jurisdiction: string
  regulation_recommended: 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA' | null
  country: string
  region?: string
  city?: string
  confidence: 'high' | 'medium' | 'low'
}

interface GeolocationCache {
  result: GeolocationResult
  timestamp: number
}

/**
 * GeolocationDetector handles IP-based jurisdiction detection with caching
 */
export class GeolocationDetector {
  private apiEndpoint: string
  private cache: GeolocationCache | null = null
  private cacheExpiry: number = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
  private cacheKey: string = 'tracebase_geo_cache'

  /**
   * Create a new GeolocationDetector
   *
   * @param apiEndpoint - Base URL of the Tracebase API (e.g., 'https://api.tracebase.io')
   */
  constructor(apiEndpoint: string) {
    this.apiEndpoint = apiEndpoint
    this.loadFromStorage()
  }

  /**
   * Detect user jurisdiction based on IP address
   *
   * Uses cached result if available and not expired (within 24 hours).
   * Otherwise, calls the backend geolocation API.
   *
   * @returns Promise resolving to GeolocationResult with jurisdiction and regulation recommendation
   *
   * @example
   * ```typescript
   * const result = await detector.detect();
   * console.log(result.jurisdiction); // "EU-DE"
   * console.log(result.regulation_recommended); // "GDPR"
   * ```
   */
  async detect(): Promise<GeolocationResult> {
    // Check cache first
    if (this.cache && this.isCacheValid()) {
      return this.cache.result
    }

    try {
      // Call backend geolocation API
      const response = await fetch(
        `${this.apiEndpoint}/api/v1/geolocation/detect`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error(`Geolocation API returned ${response.status}`)
      }

      const result: GeolocationResult = await response.json()

      // Cache the result
      this.cacheResult(result)

      return result
    } catch (error) {
      console.error('Geolocation detection failed:', error)

      // Fallback to default (no regulation recommendation)
      return {
        jurisdiction: 'UNKNOWN',
        regulation_recommended: null,
        country: 'UNKNOWN',
        confidence: 'low',
      }
    }
  }

  /**
   * Clear cache and perform a fresh geolocation detection
   *
   * @returns Promise resolving to fresh GeolocationResult
   */
  async refresh(): Promise<GeolocationResult> {
    this.clearCache()
    return this.detect()
  }

  /**
   * Clear cached geolocation data
   *
   * Forces a fresh geolocation lookup on the next detect() call.
   * Useful for testing or when user changes location.
   *
   * @example
   * ```typescript
   * detector.clearCache();
   * const freshResult = await detector.detect(); // Will call API
   * ```
   */
  clearCache(): void {
    this.cache = null
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(this.cacheKey)
      } catch (e) {
        console.warn('Failed to clear geolocation cache from localStorage:', e)
      }
    }
  }

  /**
   * Check if the cached result is still valid (within 24 hours)
   *
   * @returns true if cache exists and is not expired
   * @private
   */
  private isCacheValid(): boolean {
    if (!this.cache) return false
    const now = Date.now()
    return now - this.cache.timestamp < this.cacheExpiry
  }

  /**
   * Cache a geolocation result in memory and localStorage
   *
   * @param result - GeolocationResult to cache
   * @private
   */
  private cacheResult(result: GeolocationResult): void {
    this.cache = {
      result,
      timestamp: Date.now(),
    }

    // Persist to localStorage
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(this.cacheKey, JSON.stringify(this.cache))
      } catch (e) {
        console.warn('Failed to cache geolocation in localStorage:', e)
      }
    }
  }

  /**
   * Load cached geolocation from localStorage on initialization
   *
   * @private
   */
  private loadFromStorage(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        const cached = localStorage.getItem(this.cacheKey)
        if (cached) {
          this.cache = JSON.parse(cached)
        }
      } catch (e) {
        console.warn('Failed to load cached geolocation:', e)
      }
    }
  }
}
