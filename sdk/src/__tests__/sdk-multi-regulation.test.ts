/**
 * Tests for SDK Multi-Regulation Support
 * Group 6.1: 2-8 focused tests for SDK functionality
 *
 * Tests cover:
 * - GeolocationDetector API calls and caching
 * - Modal template selection based on regulation type
 * - Regulation-specific modal rendering (GDPR, CCPA)
 */

import { GeolocationDetector } from '../geolocation';
import { getModalTemplate } from '../modal-templates';
import { ConsentModal } from '../modal';

// Mock fetch for geolocation API calls
global.fetch = jest.fn();

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('SDK Multi-Regulation Support', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.clear();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('GeolocationDetector', () => {
    it('should call geolocation API and cache result', async () => {
      const mockResponse = {
        jurisdiction: 'EU-DE',
        regulation_recommended: 'GDPR',
        country: 'DE',
        region: 'Berlin',
        confidence: 'high'
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const detector = new GeolocationDetector('https://api.example.com');
      const result = await detector.detect();

      // Verify API was called
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.example.com/api/v1/geolocation/detect',
        expect.objectContaining({
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        })
      );

      // Verify result matches API response
      expect(result).toEqual(mockResponse);

      // Verify result was cached in localStorage
      const cached = localStorageMock.getItem('tracebase_geo_cache');
      expect(cached).toBeTruthy();
      const parsedCache = JSON.parse(cached!);
      expect(parsedCache.result).toEqual(mockResponse);
      expect(parsedCache.timestamp).toBeLessThanOrEqual(Date.now());
    });

    it('should use cached result if valid (within 24 hours)', async () => {
      const mockCachedResult = {
        jurisdiction: 'US-CA',
        regulation_recommended: 'CCPA',
        country: 'US',
        region: 'CA',
        confidence: 'high'
      };

      // Pre-populate cache with recent timestamp (1 hour ago)
      const oneHourAgo = Date.now() - (60 * 60 * 1000);
      localStorageMock.setItem('tracebase_geo_cache', JSON.stringify({
        result: mockCachedResult,
        timestamp: oneHourAgo
      }));

      const detector = new GeolocationDetector('https://api.example.com');
      const result = await detector.detect();

      // Verify API was NOT called (cache hit)
      expect(global.fetch).not.toHaveBeenCalled();

      // Verify cached result was returned
      expect(result).toEqual(mockCachedResult);
    });

    it('should handle API failures gracefully', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const detector = new GeolocationDetector('https://api.example.com');
      const result = await detector.detect();

      // Verify fallback result is returned
      expect(result).toEqual({
        jurisdiction: 'UNKNOWN',
        regulation_recommended: null,
        country: 'UNKNOWN',
        confidence: 'low'
      });
    });
  });

  describe('Modal Templates', () => {
    it('should return GDPR template for GDPR regulation', () => {
      const template = getModalTemplate('GDPR', {
        privacyPolicyUrl: 'https://example.com/privacy'
      });

      // Verify GDPR-specific content
      expect(template.purposesSectionTitle).toContain('consent');
      expect(template.purposesHelpText).toContain('withdraw');
      expect(template.acceptButtonText).toBe('Accept Selected');
      expect(template.declineButtonText).toBe('Decline All');

      // Verify GDPR-specific custom elements
      expect(template.customElements.legalBasisNotice).toContain('Article 6');
      expect(template.customElements.dataRightsLink).toBeDefined();
      expect(template.customElements.dataRightsLink?.text).toContain('data rights');
      expect(template.customElements.doNotSellToggle).toBeUndefined();
    });

    it('should return CCPA template for CCPA regulation', () => {
      const template = getModalTemplate('CCPA', {
        privacyPolicyUrl: 'https://example.com/privacy',
        gpcEnabled: true
      });

      // Verify CCPA-specific content (without custom title override)
      expect(template.headerText).toContain('Notice');
      expect(template.purposesSectionTitle).toContain('Personal Information');
      expect(template.purposesHelpText).toContain('business purposes');
      expect(template.acceptButtonText).toBe('Acknowledge');

      // Verify CCPA-specific custom elements
      expect(template.customElements.doNotSellToggle).toBe(true);
      expect(template.customElements.gpcNotice).toContain('Global Privacy Control');
      expect(template.customElements.legalBasisNotice).toBeUndefined();
    });

    it('should return LGPD template with Portuguese content', () => {
      const template = getModalTemplate('LGPD', {
        privacyPolicyUrl: 'https://example.com/privacy'
      });

      // Verify Portuguese content
      expect(template.headerText).toContain('Privacidade');
      expect(template.purposesSectionTitle).toContain('consinto');
      expect(template.acceptButtonText).toContain('Aceitar');
      expect(template.declineButtonText).toContain('Recusar');

      // Verify LGPD uses similar structure to GDPR
      expect(template.customElements.legalBasisNotice).toContain('LGPD');
      expect(template.customElements.dataRightsLink).toBeDefined();
    });

    it('should return PIPEDA template for Canadian regulation', () => {
      const template = getModalTemplate('PIPEDA', {
        privacyPolicyUrl: 'https://example.com/privacy'
      });

      // Verify PIPEDA-specific content
      expect(template.headerText).toContain('Privacy');
      expect(template.descriptionText).toContain('PIPEDA');
      expect(template.acceptButtonText).toBe('I Consent');

      // Verify PIPEDA custom elements
      expect(template.customElements.dataRightsLink).toBeDefined();
      expect(template.customElements.dataRightsLink?.text).toContain('PIPEDA');
    });

    it('should respect custom title override while maintaining regulation-specific content', () => {
      const template = getModalTemplate('CCPA', {
        title: 'Custom Title',
        privacyPolicyUrl: 'https://example.com/privacy',
        gpcEnabled: true
      });

      // Custom title should override default
      expect(template.headerText).toBe('Custom Title');

      // But other CCPA-specific content should remain
      expect(template.purposesSectionTitle).toContain('Personal Information');
      expect(template.customElements.doNotSellToggle).toBe(true);
    });
  });
});
