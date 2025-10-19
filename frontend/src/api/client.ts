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
        // Add token from localStorage if it exists and not already set
        const authToken = token || localStorage.getItem('authToken');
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
        if (error.response) {
          // Handle API error responses
          if (error.response.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('authToken');
            window.location.href = '/login';
          }
          
          // Return the error response for handling by the caller
          return Promise.reject(error.response.data);
        }
        
        // Network errors, server down, etc.
        return Promise.reject({
          message: 'Unable to connect to the server. Please check your internet connection.',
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
    return response.data;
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
    const response = await this.client.post('/api/v1/consents', data);
    return response.data;
  }

  public async getConsent(consentId: string): Promise<ConsentRecord> {
    const response = await this.client.get(`/api/v1/consents/${consentId}`);
    return response.data;
  }

  public async getUserConsents(userId: string): Promise<ConsentRecord[]> {
    const response = await this.client.get(`/api/v1/consents/user/${userId}`);
    return response.data;
  }

  public async getConsents(filters?: { 
    status?: string; 
    policyId?: string; 
    page?: number; 
    limit?: number;
    search?: string;
  }): Promise<{ data: ConsentRecord[]; total: number; page: number; limit: number }> {
    const response = await this.client.get('/api/v1/consents', { params: filters });
    return response.data;
  }

  public async revokeConsent(consentId: string, data: RevokeConsentRequest = {}): Promise<ConsentRecord> {
    const response = await this.client.post(`/api/v1/consents/${consentId}/revoke`, data);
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
    const response = await this.client.post(`/api/v1/verify/${consentId}`);
    return response.data;
  }

  public async verifyConsentByToken(token: string): Promise<{ valid: boolean; consent?: ConsentRecord }> {
    const response = await this.client.get(`/api/v1/verify/token/${token}`);
    return response.data;
  }

  // Analytics APIs
  public async getAnalytics(): Promise<AnalyticsData> {
    const response = await this.client.get('/api/v1/analytics/consents');
    return response.data;
  }
}

// Create and export a singleton instance
const apiClient = new ApiClient(
  import.meta.env.VITE_API_URL || 'http://localhost:8000'
);

export default apiClient;