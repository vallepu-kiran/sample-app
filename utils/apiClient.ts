import { getApiUrl } from '@/constants/Config';

interface ApiClientConfig {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

class ApiClient {
  private config: ApiClientConfig;

  constructor(config: ApiClientConfig = {}) {
    this.config = {
      timeout: 30000, // 30 seconds
      retries: 3,
      retryDelay: 1000, // 1 second
      ...config
    };
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async makeRequest(
    url: string, 
    options: RequestInit = {}, 
    attempt: number = 1
  ): Promise<Response> {
    console.log(`🌐 API Request (attempt ${attempt}):`, {
      url,
      method: options.method || 'GET',
      headers: options.headers
    });

    try {
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      console.log(`📡 Response:`, {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url
      });

      return response;
    } catch (error: any) {
      console.log(`❌ Network error (attempt ${attempt}):`, error);

      // If it's a timeout or network error and we have retries left
      if (attempt < this.config.retries! && this.shouldRetry(error)) {
        console.log(`🔄 Retrying in ${this.config.retryDelay}ms...`);
        await this.delay(this.config.retryDelay!);
        return this.makeRequest(url, options, attempt + 1);
      }

      throw error;
    }
  }

  private shouldRetry(error: any): boolean {
    // Don't retry on rate limiting (429) to avoid making the problem worse
    if (error.message?.includes('Too many requests') || error.status === 429) {
      return false;
    }
    
    // Retry on network errors, timeouts, or server errors
    return (
      error.name === 'AbortError' || // Timeout
      error.name === 'TypeError' || // Network error
      error.message?.includes('Network request failed') ||
      error.message?.includes('fetch')
    );
  }

  async get(endpoint: string, headers?: Record<string, string>): Promise<any> {
    const url = getApiUrl(endpoint);
    const response = await this.makeRequest(url, { 
      method: 'GET',
      headers 
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async post(endpoint: string, data?: any, headers?: Record<string, string>): Promise<any> {
    const url = getApiUrl(endpoint);
    const response = await this.makeRequest(url, {
      method: 'POST',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      // Handle rate limiting specifically
      if (response.status === 429) {
        throw new Error('Too many requests from this IP, please try again later.');
      }
      
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async put(endpoint: string, data?: any, headers?: Record<string, string>): Promise<any> {
    const url = getApiUrl(endpoint);
    const response = await this.makeRequest(url, {
      method: 'PUT',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async delete(endpoint: string, headers?: Record<string, string>): Promise<any> {
    const url = getApiUrl(endpoint);
    const response = await this.makeRequest(url, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    return response.json();
  }
}

export const apiClient = new ApiClient();