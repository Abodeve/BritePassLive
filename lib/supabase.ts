import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

const createAsyncStorageAdapter = (): Storage => {
  return {
    getItem: async (key) => {
      try {
        if (isWeb) {
          return localStorage.getItem(key);
        }
        return await AsyncStorage.getItem(key);
      } catch (error) {
        console.error('getItem error:', error);
        return null;
      }
    },
    setItem: async (key, value) => {
      try {
        if (isWeb) {
          localStorage.setItem(key, value);
        } else {
          await AsyncStorage.setItem(key, value);
        }
      } catch (error) {
        console.error('setItem error:', error);
      }
    },
    removeItem: async (key) => {
      try {
        if (isWeb) {
          localStorage.removeItem(key);
        } else {
          await AsyncStorage.removeItem(key);
        }
      } catch (error) {
        console.error('removeItem error:', error);
      }
    },
  };
};

// Access environment variables from .env
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env file.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: !isWeb,
    storage: createAsyncStorageAdapter(),
    flowType: 'pkce',
    cookieOptions: {
      secure: !__DEV__,
      lifetime: 60 * 60 * 24 * 7,
    },
    // Set debug to false
    debug: false,
  },
  global: {
    headers: {
      'X-Client-Info': 'BritePass-App',
    },
    logger: {
      debug: () => {},   // Silence all debug logs
      log: () => {},     // Silence general logs
      info: () => {},    // Silence info logs
      warn: console.warn, // Keep warnings
      error: console.error, // Keep errors
    },
  },
});

// Session heartbeat
const startSessionHeartbeat = () => {
  setInterval(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      console.log('💓 Session heartbeat');
      await supabase.auth.refreshSession();
    }
  }, 4 * 60 * 1000); // Every 4 minutes
};

startSessionHeartbeat();

// Listen for auth state changes
supabase.auth.onAuthStateChange((event, session) => {
  console.log('🔄 Auth state change:', event, session?.user?.id);
});