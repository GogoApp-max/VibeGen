import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

// Safe access to environment variables - prevent Hermes crashes from undefined access
function getEnvVar(key: string): string | undefined {
  try {
    // Try Constants.expoConfig.extra first (from app.config.js)
    const extra = Constants.expoConfig?.extra;
    if (extra && typeof extra === 'object' && key in extra) {
      const value = (extra as any)[key];
      if (typeof value === 'string' && value.length > 0) {
        return value;
      }
    }
    
    // Fallback to process.env (safer access)
    if (typeof process !== 'undefined' && process.env) {
      const value = process.env[key];
      if (typeof value === 'string' && value.length > 0) {
        return value;
      }
    }
    
    return undefined;
  } catch (error) {
    console.error(`Error accessing environment variable ${key}:`, error);
    return undefined;
  }
}

const supabaseUrl = getEnvVar('supabaseUrl') || getEnvVar('EXPO_PUBLIC_SUPABASE_URL');
const supabaseAnonKey = getEnvVar('supabaseAnonKey') || getEnvVar('EXPO_PUBLIC_SUPABASE_ANON_KEY');

// Create a lazy-initialized Supabase client to prevent crashes on module load
let supabaseClient: ReturnType<typeof createClient> | null = null;

function getSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error(
      "❌ Missing Supabase environment variables. Please add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file or app.config.js extra field."
    );
    // Return null instead of throwing to prevent crashes
    return null;
  }

  if (!supabaseClient) {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }

  return supabaseClient;
}

// Create a safe proxy that handles missing client gracefully
// Use try-catch to prevent Hermes crashes from property access
export const supabase = new Proxy({} as ReturnType<typeof createClient>, {
  get(_target, prop) {
    try {
      const client = getSupabaseClient();
      if (!client) {
        // Return mock handlers that return rejected promises for async methods
        // This prevents crashes and allows error handling in try-catch blocks
        const propStr = String(prop);
        const mockHandler: Record<string, any> = {
          getSession: async () => ({
            data: { session: null },
            error: { message: "Supabase client not initialized. Missing environment variables." },
          }),
          signIn: async () => ({
            data: { user: null, session: null },
            error: { message: "Supabase client not initialized. Missing environment variables." },
          }),
          signUp: async () => ({
            data: { user: null, session: null },
            error: { message: "Supabase client not initialized. Missing environment variables." },
          }),
          signOut: async () => ({
            error: { message: "Supabase client not initialized. Missing environment variables." },
          }),
          onAuthStateChange: () => ({ 
            data: { subscription: { unsubscribe: () => {} } } 
          }),
        };
        
        // If it's a method we have a mock for, return it
        if (propStr in mockHandler) {
          return mockHandler[propStr];
        }
        
        // Otherwise return a safe function that doesn't crash
        return () => {
          console.error(`Supabase client not initialized. Attempted to access: ${propStr}`);
          return Promise.reject(new Error("Supabase client not initialized"));
        };
      }
      
      // Safely access the property
      const value = client[prop as keyof ReturnType<typeof createClient>];
      if (value === undefined || value === null) {
        if (__DEV__) {
          console.warn(`Supabase property ${String(prop)} is undefined`);
        }
        return () => Promise.reject(new Error(`Supabase method ${String(prop)} not available`));
      }
      return value;
    } catch (error) {
      console.error(`Error accessing Supabase property ${String(prop)}:`, error);
      // Return a safe fallback function
      return () => Promise.reject(error);
    }
  },
});
