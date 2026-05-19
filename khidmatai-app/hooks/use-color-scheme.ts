import { useColorScheme as useSystemColorScheme } from 'react-native';
import { useState, useEffect } from 'react';
import { userStore } from '@/services/store';

export function useColorScheme(): 'light' | 'dark' {
  const systemScheme = useSystemColorScheme();
  const [pref, setPref] = useState(userStore.getThemePreference());

  useEffect(() => {
    // Initial fetch to avoid stale state on mount
    setPref(userStore.getThemePreference());
    
    const unsubscribe = userStore.subscribe(() => {
      setPref(userStore.getThemePreference());
    });
    return unsubscribe;
  }, []);

  if (pref === 'system') {
    return systemScheme || 'light';
  }
  return pref;
}
