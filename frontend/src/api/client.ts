import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { 
  CreateConsentRequest, 
  CreateConsentResponse, 
  ConsentRecord, 
  ConsentPolicy, 
  ApiKey, 
  RevokeConsentRequest,
  AnalyticsData
} from '../types';

export class ApiClient {
  private client: AxiosInstance;
  
  constructor(baseURL: string, token: string | null = null) {
    console.log('API Client initialized with baseURL:', baseURL);
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (token) {
      this.setAuthToken(token);
    }

    // Add request interceptor for authentication
    this.client.interceptors.request.use(
      (config) => {
        // Try to get token from Zustand persist storage first
        let authToken = token;
        if (!authToken) {
          try {
            const stored = localStorage.getItem('tracebase-auth');
            if (stored) {
              const parsed = JSON.parse(stored);
              authToken = parsed.state?.token;
            }
          } catch (e) {
            // Fallback to direct authToken key
            authToken = localStorage.getItem('authToken');
          }
        }
        
        if (authToken && !config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${authToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        // Comprehensive error logging
        console.group('🔴 API Client Error - Full Details');
        console.error('Error Message:', error.message);
        console.error('Error Code:', error.code);
        console.error('Error Name:', error.name);

        // Request details
        if (error.config) {
          console.group('📤 Request Details');
          console.log('Method:', error.config.method?.toUpperCase());
          console.log('URL:', error.config.url);
          console.log('Base URL:', error.config.baseURL);
          console.log('Full URL:', error.config.baseURL ? `${error.config.baseURL}${error.config.url}` : error.config.url);
          console.log('Headers:', error.config.headers);
          console.log('Data:', error.config.data);
          console.groupEnd();
        }

        // Response details
        if (error.response) {
          console.group('📥 Response Details');
          console.log('Status:', error.response.status);
          console.log('Status Text:', error.response.statusText);
          console.log('Headers:', error.response.headers);
          console.log('Data:', error.response.data);
          console.groupEnd();
        } else {
          console.warn('❌ No response received from server');
          console.log('Possible causes:');
          console.log('  1. Server is not running');
          console.log('  2. CORS blocking the request');
          console.log('  3. Network connectivity issue');
          console.log('  4. Request timeout');
          console.log('  5. Proxy misconfiguration');
        }

        // Additional error properties
        console.group('🔍 Additional Error Info');
        console.log('Request:', error.request ? 'Present' : 'Missing');
        console.log('Stack:', error.stack);
        console.log('Is Axios Error:', error.isAxiosError);
        console.log('Error Object:', error);
        console.groupEnd();

        console.groupEnd();

        if (error.response) {
          // Handle API error responses
          if (error.response.status === 401) {
            // Unauthorized - clear auth tokens
            localStorage.removeItem('authToken');
            // Don't redirect here - let React Router handle it via ProtectedRoute
          }

          // Return the error response for handling by the caller
          return Promise.reject(error.response.data);
        }

        // Network errors, server down, etc.
        return Promise.reject({
          message: 'Unable to connect to the server. Please check your internet connection.',
          error: error.message,
          code: error.code,
          details: {
            url: error.config?.url,
            baseURL: error.config?.baseURL,
            method: error.config?.method,
            hasRequest: !!error.request,
            hasResponse: !!error.response,
            isAxiosError: error.isAxiosError,
            errorName: error.name
          }
        });
      }
    );
  }

  public setAuthToken(token: string): void {
    this.client.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('authToken', token);
  }

  public clearAuthToken(): void {
    delete this.client.defaults.headers.common.Authorization;
    localStorage.removeItem('authToken');
  }

  // Authentication APIs
  public async login(email: string, password: string): Promise<{ token: string; user: any }> {
    const response = await this.client.post('/api/v1/auth/login', { email, password });
    // Backend returns: { access_token, token_type, user, company }
    const { access_token, user, company } = response.data;
    return {
      token: access_token,
      user: {
        ...user,
        company_id: company.id
      }
    };
  }

  public async signup(email: string, password: string, companyName: string, fullName?: string): Promise<{ token: string; user: any }> {
    const response = await this.client.post('/api/v1/auth/signup', {
      email,
      password,
      company_name: companyName,
      full_name: fullName
    });
    const { access_token, user, company } = response.data;
    return {
      token: access_token,
      user: {
        ...user,
        company_id: company.id
      }
    };
  }

  public async logout(): Promise<void> {
    await this.client.post('/api/v1/auth/logout');
    this.clearAuthToken();
  }

  public async getProfile(): Promise<any> {
    const response = await this.client.get('/api/v1/auth/profile');
    return response.data;
  }

  // Consent APIs
  public async createConsent(data: CreateConsentRequest): Promise<CreateConsentResponse> {
    const response = await this.client.post('/api/v1/consent', data);
    return response.data;
  }

  public async getConsent(consentId: string): Promise<ConsentRecord> {
    const response = await this.client.get(`/api/v1/consent/${consentId}`);
    return response.data;
  }

  public async getUserConsents(userId: string): Promise<ConsentRecord[]> {
    const response = await this.client.get('/api/v1/consent', {
      params: { user_id: userId }
    });
    return response.data.data || response.data;
  }

  public async getConsents(filters?: {
    status?: string;
    policyId?: string;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ data: ConsentRecord[]; total: number; page: number; limit: number }> {
    // Convert page to offset for the backend
    const offset = filters?.page ? (filters.page - 1) * (filters.limit || 50) : 0;
    const params: any = {
      limit: filters?.limit || 50,
      offset: offset
    };

    if (filters?.status) params.status = filters.status;
    if (filters?.policyId) params.policy_id = filters.policyId;
    if (filters?.search) params.user_id = filters.search;

    const response = await this.client.get('/api/v1/consent', { params });
    return response.data;
  }

  public async revokeConsent(consentId: string, data: RevokeConsentRequest = {}): Promise<ConsentRecord> {
    const response = await this.client.delete(`/api/v1/consent/${consentId}`, { data });
    return response.data;
  }

  // Policy APIs
  public async createPolicy(data: Partial<ConsentPolicy>): Promise<ConsentPolicy> {
    const response = await this.client.post('/api/v1/policies', data);
    return response.data;
  }

  public async getPolicy(policyId: string): Promise<ConsentPolicy> {
    const response = await this.client.get(`/api/v1/policies/${policyId}`);
    return response.data;
  }

  public async listPolicies(): Promise<ConsentPolicy[]> {
    const response = await this.client.get('/api/v1/policies');
    return response.data;
  }

  public async updatePolicy(policyId: string, data: Partial<ConsentPolicy>): Promise<ConsentPolicy> {
    const response = await this.client.put(`/api/v1/policies/${policyId}`, data);
    return response.data;
  }

  // API Key APIs
  public async createApiKey(data: { name: string; type: string; environment: string }): Promise<ApiKey> {
    const response = await this.client.post('/api/v1/api-keys', data);
    return response.data;
  }

  public async listApiKeys(): Promise<ApiKey[]> {
    const response = await this.client.get('/api/v1/api-keys');
    return response.data;
  }

  public async revokeApiKey(keyId: string): Promise<ApiKey> {
    const response = await this.client.post(`/api/v1/api-keys/${keyId}/revoke`);
    return response.data;
  }

  // Verification APIs
  public async verifyConsent(consentId: string): Promise<{ valid: boolean; consent?: ConsentRecord }> {
    const response = await this.client.get(`/api/v1/verify/${consentId}`);
    return response.data;
  }

  public async verifyConsentByToken(token: string): Promise<{ valid: boolean; consent?: ConsentRecord }> {
    const response = await this.client.get(`/api/v1/verify/token/${token}`);
    return response.data;
  }

  // Analytics APIs
  public async getAnalytics(timeRange: string = '30d'): Promise<any> {
    const response = await this.client.get('/api/v1/analytics', {
      params: { time_range: timeRange }
    });
    return response.data;
  }

  public async getDashboardAnalytics(): Promise<any> {
    const response = await this.client.get('/api/v1/analytics/dashboard');
    return response.data;
  }

  // Search APIs
  public async searchConsents(query: string): Promise<{ data: ConsentRecord[] }> {
    const response = await this.client.get('/api/v1/search/consents', {
      params: { q: query }
    });
    return response.data;
  }

  public async searchPolicies(query: string): Promise<{ data: ConsentPolicy[] }> {
    const response = await this.client.get('/api/v1/search/policies', {
      params: { q: query }
    });
    return response.data;
  }

  // Notifications APIs
  public async getNotifications(): Promise<{ data: any[] }> {
    const response = await this.client.get('/api/v1/notifications');
    return response.data;
  }

  public async markNotificationRead(notificationId: string): Promise<void> {
    await this.client.put(`/api/v1/notifications/${notificationId}/read`);
  }

  public async markAllNotificationsRead(): Promise<void> {
    await this.client.put('/api/v1/notifications/read-all');
  }

  // Settings APIs
  public async getCompanySettings(): Promise<any> {
    const response = await this.client.get('/api/v1/settings/company');
    return response.data;
  }

  public async updateCompanySettings(data: any): Promise<any> {
    const response = await this.client.put('/api/v1/settings/company', data);
    return response.data;
  }

  public async getAccountSettings(): Promise<any> {
    const response = await this.client.get('/api/v1/settings/account');
    return response.data;
  }

  public async updateAccountSettings(data: any): Promise<any> {
    const response = await this.client.put('/api/v1/settings/account', data);
    return response.data;
  }
}

// Create and export a singleton instance
// Use empty string for baseURL to use relative paths (goes through Vite proxy)
// Or use the env var if explicitly set for production
const apiClient = new ApiClient(
  import.meta.env.VITE_API_URL || ''
);

export default apiClient;