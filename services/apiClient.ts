import { getApiUrl, DEV_CONFIG } from '@/constants/Config';
import { mockApiService } from './mockApi';

// Enhanced API client with error handling and fallback
class ApiClient {
  private async makeRequest(url: string, options: RequestInit = {}): Promise<any> {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('API request failed:', error);
      
      // In development mode, you can enable mock API as fallback
      if (DEV_CONFIG.MOCK_API) {
        return this.handleMockFallback(url, options);
      }
      
      throw error;
    }
  }

  private async handleMockFallback(url: string, options: RequestInit): Promise<any> {
    console.log('Using mock API fallback for:', url);
    
    // Simple URL-based routing for mock responses
    if (url.includes('/auth/login') && options.method === 'POST') {
      const body = JSON.parse(options.body as string);
      return mockApiService.login(body);
    }
    
    if (url.includes('/auth/register') && options.method === 'POST') {
      const body = JSON.parse(options.body as string);
      return mockApiService.register(body);
    }
    
    if (url.includes('/events') && options.method === 'GET') {
      return mockApiService.getEvents();
    }
    
    if (url.includes('/notifications') && options.method === 'GET') {
      return mockApiService.getNotifications();
    }
    
    // Default fallback
    throw new Error('Mock API fallback not implemented for this endpoint');
  }

  // Auth methods
  async login(credentials: { email: string; password: string }) {
    return this.makeRequest(getApiUrl('/api/auth/login'), {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: any) {
    return this.makeRequest(getApiUrl('/api/auth/register'), {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getProfile(token: string) {
    return this.makeRequest(getApiUrl('/api/auth/profile'), {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  // Events methods
  async getEvents(params: any = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString 
      ? `${getApiUrl('/api/events')}?${queryString}`
      : getApiUrl('/api/events');
    
    return this.makeRequest(url);
  }

  async createEvent(eventData: any, token: string) {
    return this.makeRequest(getApiUrl('/api/events'), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(eventData),
    });
  }

  // Add more methods as needed...
}

export const apiClient = new ApiClient();