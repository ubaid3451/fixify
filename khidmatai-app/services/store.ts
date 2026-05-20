import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Safe wrapper around AsyncStorage that falls back to in-memory store if the native module is null or throws
const memoryStorage: Record<string, string> = {};

const SafeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
      return await AsyncStorage.getItem(key);
    } catch (err: any) {
      console.warn(`[SafeStorage] AsyncStorage.getItem failed for key: ${key}, falling back to memory.`);
      return memoryStorage[key] || null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
      await AsyncStorage.setItem(key, value);
    } catch (err: any) {
      console.warn(`[SafeStorage] AsyncStorage.setItem failed for key: ${key}, saving in memory.`);
      memoryStorage[key] = value;
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
      await AsyncStorage.removeItem(key);
    } catch (err: any) {
      console.warn(`[SafeStorage] AsyncStorage.removeItem failed for key: ${key}, removing from memory.`);
      delete memoryStorage[key];
    }
  }
};


// Simple reactive memory store for sharing current logged in user state, registered accounts, and service requests
export interface UserState {
  name: string;
  email: string;
  cnic: string;
  phone: string;
  password?: string;
  role: string;
  location?: string;
  serviceFee?: string;
}

export interface ServiceRequest {
  id: string;
  providerId: string;
  providerName: string;
  customerName: string;
  customerPhone: string;
  service: string;
  location: string;
  quote: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  createdAt: string;
}

// Initial registered users list to support unique checks and login verification
let registeredUsersList: UserState[] = [];

let requestsList: ServiceRequest[] = [];
let currentUser: UserState | null = null;
let themePreference: 'system' | 'light' | 'dark' = 'system';
const listeners = new Set<() => void>();

const STORAGE_KEYS = {
  USERS: 'fixify_registered_users',
  REQUESTS: 'fixify_service_requests',
  CURRENT_USER: 'fixify_current_user',
  THEME_PREF: 'fixify_theme_preference'
};

// Asynchronous write helpers
async function saveUsers() {
  try {
    await SafeStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(registeredUsersList));
  } catch (err) {
    console.warn('Failed to save users', err);
  }
}

async function saveRequests() {
  try {
    await SafeStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requestsList));
  } catch (err) {
    console.warn('Failed to save requests', err);
  }
}

async function saveCurrentUser() {
  try {
    if (currentUser) {
      await SafeStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    } else {
      await SafeStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  } catch (err) {
    console.warn('Failed to save current user', err);
  }
}

async function saveThemePreference() {
  try {
    await SafeStorage.setItem(STORAGE_KEYS.THEME_PREF, themePreference);
  } catch (err) {
    console.warn('Failed to save theme preference', err);
  }
}

// Immediately load persisted data on startup
async function loadPersistedData() {
  try {
    const savedUsers = await SafeStorage.getItem(STORAGE_KEYS.USERS);
    if (savedUsers) {
      const parsed = JSON.parse(savedUsers);
      if (Array.isArray(parsed)) {
        registeredUsersList = parsed;
      }
    }

    const savedRequests = await SafeStorage.getItem(STORAGE_KEYS.REQUESTS);
    if (savedRequests) {
      const parsed = JSON.parse(savedRequests);
      if (Array.isArray(parsed)) {
        requestsList = parsed;
      }
    }

    const savedCurrentUser = await SafeStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedCurrentUser) {
      currentUser = JSON.parse(savedCurrentUser);
    }

    const savedTheme = await SafeStorage.getItem(STORAGE_KEYS.THEME_PREF);
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
      themePreference = savedTheme;
    }

    // Trigger UI updates
    listeners.forEach(listener => listener());
  } catch (err) {
    console.warn('Failed to load persisted Fixify data', err);
  }
}

// Call load immediately on startup
loadPersistedData();

export const userStore = {
  getUser: () => currentUser,
  setUser: (user: UserState | null) => {
    currentUser = user;
    saveCurrentUser();
    listeners.forEach(listener => listener());
  },
  getThemePreference: () => themePreference,
  setThemePreference: (theme: 'system' | 'light' | 'dark') => {
    themePreference = theme;
    saveThemePreference();
    listeners.forEach(listener => listener());
  },
  getRegisteredUsers: () => registeredUsersList,
  registerUser: (user: UserState): { success: boolean; error?: string } => {
    // Unique CNIC check
    const cnicExists = registeredUsersList.some(u => u.cnic === user.cnic);
    if (cnicExists) {
      return { success: false, error: 'CNIC number is already registered' };
    }

    // Unique Phone check
    const phoneExists = registeredUsersList.some(u => u.phone === user.phone);
    if (phoneExists) {
      return { success: false, error: 'Phone number is already registered' };
    }

    // Unique Email check
    const emailExists = registeredUsersList.some(u => u.email === user.email);
    if (emailExists) {
      return { success: false, error: 'Email address is already registered' };
    }

    registeredUsersList.push(user);
    currentUser = user;
    saveUsers();
    saveCurrentUser();
    listeners.forEach(listener => listener());
    return { success: true };
  },

  // ─── Service Requests state management ─────────────────────────────────────
  getRequests: () => requestsList,
  
  addRequest: (req: Omit<ServiceRequest, 'id' | 'status' | 'createdAt'> & { id?: string }): ServiceRequest => {
    const newReq: ServiceRequest = {
      ...req,
      id: req.id || `BKG-20260517-${Math.floor(Math.random() * 9000) + 1000}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    requestsList.push(newReq);
    saveRequests();
    listeners.forEach(listener => listener());
    return newReq;
  },

  updateRequestStatus: (id: string, status: 'accepted' | 'declined' | 'completed') => {
    const req = requestsList.find(r => r.id === id);
    if (req) {
      req.status = status;
      saveRequests();
      listeners.forEach(listener => listener());
    }
  },

  getPendingRequestForProvider: (cnic: string): ServiceRequest | undefined => {
    const provId = `prov-${cnic}`;
    return requestsList.find(r => r.providerId === provId && r.status === 'pending');
  },

  getActiveRequestForCustomer: (customerName: string): ServiceRequest | undefined => {
    return requestsList.find(r => r.customerName === customerName && r.status !== 'completed');
  },

  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }
};
