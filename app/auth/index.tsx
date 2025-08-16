import { useEffect } from 'react';
import { router } from 'expo-router';

export default function AuthIndex() {
  useEffect(() => {
    // Redirect to login by default
    router.replace('/auth/login');
  }, []);

  return null;
}