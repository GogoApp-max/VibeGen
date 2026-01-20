import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

const supabaseUrl =
  Constants.expoConfig?.extra?.supabaseUrl ||
  process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  Constants.expoConfig?.extra?.supabaseAnonKey ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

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
export const supabase = new Proxy({} as ReturnType<typeof createClient>, {
  get(_target, prop) {
    const client = getSupabaseClient();
    if (!client) {
      // Return mock handlers that return rejected promises for async methods
      // This prevents crashes and allows error handling in try-catch blocks
      const mockHandler = {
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
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      };
      
      // If it's a method we have a mock for, return it
      if (prop in mockHandler) {
        return (mockHandler as any)[prop];
      }
      
      // Otherwise return a function that throws
      return () => {
        throw new Error(
          `Supabase client not initialized. Missing environment variables. Attempted to access: ${String(prop)}`
        );
      };
    }
    return client[prop as keyof ReturnType<typeof createClient>];
  },
});
