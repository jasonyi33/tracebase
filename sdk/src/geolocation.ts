/**
 * geolocation module for detecting user jurisdiction
 * automatically detects regulation based on ip address
 */

export interface GeolocationResult {
  jurisdiction: string;
  regulation_recommended: 'GDPR' | 'CCPA' | 'CPRA' | 'LGPD' | 'PIPEDA' | null;
  country: string;
  region?: string;
  city?: string;
  confidence: 'high' | 'medium' | 'low';
}

interface GeolocationCache {
  result: GeolocationResult;
  timestamp: number;
}

/**
 * geolocation detector for automatically determining user jurisdiction
 * and suggesting appropriate privacy regulation
 * 
 * caches results for 24 hours to minimize api calls
 * 
 * @example
 * ```typescript
 * const detector = new GeolocationDetector('https://api.tracebase.io');
 * const location = await detector.detect();
 * console.log('suggested regulation:', location.regulation_recommended);
 * ```
 */
export class GeolocationDetector {
  private apiEndpoint: string;
  private cache: GeolocationCache | null = null;
  private cacheExpiry: number = 24 * 60 * 60 * 1000; // 24 hours

  constructor(apiEndpoint: string) {
    this.apiEndpoint = apiEndpoint;
    this.loadFromStorage();
  }

  /**
   * detect user jurisdiction based on ip address
   * uses cached result if available and not expired
   * 
   * @returns geolocation result with regulation recommendation
   */
  async detect(): Promise<GeolocationResult> {
    // check cache first
    if (this.cache && this.isCacheValid()) {
      return this.cache.result;
    }

    try {
      // call backend geolocation api
      const response = await fetch(`${this.apiEndpoint}/api/v1/geo/detect`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'omit' // no auth needed for geolocation
      });

      if (!response.ok) {
        throw new Error(`geolocation api returned ${response.status}`);
      }

      const data = await response.json();
      
      // map to standard format
      const result: GeolocationResult = {
        jurisdiction: data.country_code || 'UNKNOWN',
        regulation_recommended: data.suggested_regulation || null,
        country: data.country_code || 'UNKNOWN',
        region: data.region,
        city: data.city,
        confidence: 'high'
      };

      // cache the result
      this.cacheResult(result);

      return result;
    } catch (error) {
      console.error('geolocation detection failed:', error);

      // fallback to default (no regulation recommendation)
      return {
        jurisdiction: 'UNKNOWN',
        regulation_recommended: null,
        country: 'UNKNOWN',
        confidence: 'low'
      };
    }
  }

  /**
   * clear cached geolocation data
   * useful for testing or when user changes location
   */
  clearCache(): void {
    this.cache = null;
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('tracebase_geo_cache');
    }
  }

  /**
   * force refresh geolocation from api
   * bypasses cache
   */
  async refresh(): Promise<GeolocationResult> {
    this.clearCache();
    return this.detect();
  }

  private isCacheValid(): boolean {
    if (!this.cache) return false;
    const now = Date.now();
    return (now - this.cache.timestamp) < this.cacheExpiry;
  }

  private cacheResult(result: GeolocationResult): void {
    this.cache = {
      result,
      timestamp: Date.now()
    };

    // persist to localStorage
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('tracebase_geo_cache', JSON.stringify(this.cache));
      } catch (e) {
        console.warn('failed to cache geolocation in localStorage:', e);
      }
    }
  }

  private loadFromStorage(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        const cached = localStorage.getItem('tracebase_geo_cache');
        if (cached) {
          this.cache = JSON.parse(cached);
        }
      } catch (e) {
        console.warn('failed to load cached geolocation:', e);
      }
    }
  }
}
