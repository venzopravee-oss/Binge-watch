import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { apiCache } from '../utils/apiCache';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  config.headers['X-Request-Time'] = Date.now().toString()
  return config
})

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const config = error.config as AxiosRequestConfig & { retryCount?: number };
    
    if (!config) {
      return Promise.reject(error);
    }
    
    config.retryCount = config.retryCount || 0;
    
    const shouldRetry = 
      config.retryCount < MAX_RETRIES && 
      (!error.response || error.response.status >= 500 || error.code === 'ECONNABORTED');
    
    if (shouldRetry) {
      config.retryCount += 1;
      const delay = RETRY_DELAY * Math.pow(2, config.retryCount - 1);
      await sleep(delay);
      return api(config);
    }
    
    if (error.response?.status === 401) {
      const errorCode = (error.response.data as { code?: string })?.code;
      
      if (errorCode === 'TOKEN_EXPIRED') {
        try {
          const refreshResponse = await axios.post(
            `${API_URL}/api/auth/refresh`,
            {},
            { withCredentials: true }
          );
          
          const { accessToken } = refreshResponse.data.data;
          localStorage.setItem('token', accessToken);
          
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${accessToken}`;
          return api(config);
        } catch (refreshError) {
          localStorage.removeItem('token');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
)

export async function cachedGet<T>(
  url: string, 
  config?: AxiosRequestConfig,
  cacheTTL?: number
): Promise<T> {
  const cacheKey = `${url}${JSON.stringify(config?.params || {})}`;
  const cached = apiCache.get<T>(cacheKey);
  if (cached) {
    return cached;
  }
  
  const response = await api.get<T>(url, config);
  apiCache.set(cacheKey, response.data, cacheTTL);
  return response.data;
}

export function clearAPICache(): void {
  apiCache.clear();
}

export default api
