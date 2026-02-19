/**
 * tests for geolocation detector module
 */

import { GeolocationDetector } from '../src/geolocation';

// mock fetch
global.fetch = jest.fn();

// mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock
});

describe('GeolocationDetector', () => {
  let detector: GeolocationDetector;
  const apiEndpoint = 'https://api.tracebase.io';

  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
    localStorageMock.clear();
    detector = new GeolocationDetector(apiEndpoint);
  });

  describe('detect()', () => {
    it('should detect EU jurisdiction and recommend GDPR', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'DE',
          suggested_regulation: 'GDPR',
          region: 'Berlin',
          city: 'Berlin'
        })
      });

      const result = await detector.detect();

      expect(result.regulation_recommended).toBe('GDPR');
      expect(result.country).toBe('DE');
      expect(result.region).toBe('Berlin');
      expect(result.confidence).toBe('high');
    });

    it('should detect California and recommend CCPA', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'US',
          suggested_regulation: 'CCPA',
          region: 'California',
          city: 'San Francisco'
        })
      });

      const result = await detector.detect();

      expect(result.regulation_recommended).toBe('CCPA');
      expect(result.country).toBe('US');
      expect(result.region).toBe('California');
    });

    it('should detect Brazil and recommend LGPD', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'BR',
          suggested_regulation: 'LGPD',
          region: 'São Paulo',
          city: 'São Paulo'
        })
      });

      const result = await detector.detect();

      expect(result.regulation_recommended).toBe('LGPD');
      expect(result.country).toBe('BR');
    });

    it('should detect Canada and recommend PIPEDA', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'CA',
          suggested_regulation: 'PIPEDA',
          region: 'Ontario',
          city: 'Toronto'
        })
      });

      const result = await detector.detect();

      expect(result.regulation_recommended).toBe('PIPEDA');
      expect(result.country).toBe('CA');
    });

    it('should cache results and reuse them', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'DE',
          suggested_regulation: 'GDPR'
        })
      });

      const result1 = await detector.detect();
      expect(fetch).toHaveBeenCalledTimes(1);

      // Second call should use cache
      const result2 = await detector.detect();
      expect(fetch).toHaveBeenCalledTimes(1); // no additional fetch
      expect(result2).toEqual(result1);
    });

    it('should persist cache to localStorage', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'DE',
          suggested_regulation: 'GDPR'
        })
      });

      await detector.detect();

      const cached = localStorageMock.getItem('tracebase_geo_cache');
      expect(cached).toBeTruthy();
      
      const parsedCache = JSON.parse(cached!);
      expect(parsedCache.result.regulation_recommended).toBe('GDPR');
    });

    it('should load from localStorage on initialization', async () => {
      const cachedData = {
        result: {
          jurisdiction: 'DE',
          regulation_recommended: 'GDPR' as const,
          country: 'DE',
          confidence: 'high' as const
        },
        timestamp: Date.now()
      };

      localStorageMock.setItem('tracebase_geo_cache', JSON.stringify(cachedData));

      const newDetector = new GeolocationDetector(apiEndpoint);
      const result = await newDetector.detect();

      expect(fetch).not.toHaveBeenCalled(); // should use cached data
      expect(result.regulation_recommended).toBe('GDPR');
    });

    it('should return fallback on api failure', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('network error'));

      const result = await detector.detect();

      expect(result.jurisdiction).toBe('UNKNOWN');
      expect(result.regulation_recommended).toBeNull();
      expect(result.confidence).toBe('low');
    });

    it('should handle unknown jurisdictions gracefully', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'XX',
          suggested_regulation: null
        })
      });

      const result = await detector.detect();

      expect(result.regulation_recommended).toBeNull();
      expect(result.country).toBe('XX');
    });
  });

  describe('clearCache()', () => {
    it('should clear cached data', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'DE',
          suggested_regulation: 'GDPR'
        })
      });

      await detector.detect();
      expect(fetch).toHaveBeenCalledTimes(1);

      detector.clearCache();

      // next call should fetch again
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'DE',
          suggested_regulation: 'GDPR'
        })
      });

      await detector.detect();
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('should remove from localStorage', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'DE',
          suggested_regulation: 'GDPR'
        })
      });

      await detector.detect();
      expect(localStorageMock.getItem('tracebase_geo_cache')).toBeTruthy();

      detector.clearCache();
      expect(localStorageMock.getItem('tracebase_geo_cache')).toBeNull();
    });
  });

  describe('refresh()', () => {
    it('should bypass cache and fetch new data', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'DE',
          suggested_regulation: 'GDPR'
        })
      });

      await detector.detect();
      expect(fetch).toHaveBeenCalledTimes(1);

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          country_code: 'US',
          suggested_regulation: 'CCPA'
        })
      });

      const result = await detector.refresh();
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(result.regulation_recommended).toBe('CCPA');
    });
  });
});
