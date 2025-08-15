import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Get the development server IP from Expo
const getDevServerUrl = () => {
  // Use Expo's built-in method to get the correct development server URL
  if (__DEV__ && Constants.expoConfig?.hostUri) {
    const hostUri = Constants.expoConfig.hostUri;
    
    // Check if using tunnel (exp.direct domain)
    if (hostUri.includes('.exp.direct')) {
      // Extract tunnel host and use port 5000 for backend
      const [tunnelHost] = hostUri.split(':');
      return `http://${tunnelHost}:5000`;
    }
    
    // For regular IP addresses
    const [host] = hostUri.split(':');
    return `http://${host}:5000`;
  }
  return null;
};

// Network configuration helper
export const getBackendUrl = () => {
  // Production backend URLs (update these after deployment)
  const RAILWAY_BACKEND_URL = 'https://local-events-backend-production.up.railway.app';
  const VERCEL_BACKEND_URL = 'https://your-app-name.vercel.app';
  
  console.log('🔧 Platform.OS:', Platform.OS);
  console.log('🔧 __DEV__:', __DEV__);
  
  // Always use production Railway URL for now to debug
  const finalUrl = RAILWAY_BACKEND_URL;
  console.log('🔧 Final backend URL:', finalUrl);
  
  return finalUrl;
};

// Alternative IPs for physical devices
// Uncomment and modify one of these if using a physical device:

// For most home networks (192.x.x.x):
// export const PHYSICAL_DEVICE_IP = 'http://192.168.1.100:5000'; // Replace with your actual IP

// For some networks (10.x.x.x):
// export const PHYSICAL_DEVICE_IP = 'http://10.0.0.100:5000'; // Replace with your actual IP

// For corporate networks (172.x.x.x):
// export const PHYSICAL_DEVICE_IP = 'http://172.16.0.100:5000'; // Replace with your actual IP

export const testConnection = async (): Promise<boolean> => {
  try {
    const url = `${getBackendUrl()}/health`;
    console.log('Testing connection to:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      timeout: 5000,
    } as any);
    
    const isHealthy = response.ok;
    console.log('Connection test result:', isHealthy ? '✅ Success' : '❌ Failed');
    
    if (isHealthy) {
      const data = await response.json();
      console.log('Backend health data:', data);
    }
    
    return isHealthy;
  } catch (error) {
    console.log('❌ Connection test failed:', error);
    return false;
  }
};

// Get user-friendly network info for debugging
export const getNetworkInfo = () => {
  const backendUrl = getBackendUrl();
  return {
    platform: Platform.OS,
    backendUrl: backendUrl,
    backendType: backendUrl.includes('vercel.app') ? 'Vercel' 
                : backendUrl.includes('railway.app') ? 'Railway'
                : backendUrl.includes('localhost') ? 'Local'
                : backendUrl.includes('exp.direct') ? 'Tunnel'
                : 'Unknown',
    isEmulator: Platform.OS === 'android' && backendUrl.includes('10.0.2.2'),
    isSimulator: Platform.OS === 'ios' && backendUrl.includes('localhost'),
    isWeb: Platform.OS === 'web',
    isDevelopment: __DEV__,
  };
};