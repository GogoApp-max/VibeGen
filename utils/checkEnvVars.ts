/**
 * Debug utility to check if environment variables are available
 * Use this to verify your build has the required API keys
 */
import Constants from "expo-constants";

// Safe helper to check if env var exists
function hasEnvVar(key: string): boolean {
  try {
    const extra = Constants.expoConfig?.extra;
    if (extra && typeof extra === 'object' && key in extra) {
      const value = (extra as any)[key];
      if (typeof value === 'string' && value.length > 0) {
        return true;
      }
    }
    
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      const value = process.env[key];
      if (typeof value === 'string' && value.length > 0) {
        return true;
      }
    }
    
    return false;
  } catch (error) {
    return false;
  }
}

export function checkEnvironmentVariables(): {
  supabaseUrl: boolean;
  supabaseAnonKey: boolean;
  revenueCatApiKey: boolean;
  geminiApiKey: boolean;
  googleMapsApiKey: boolean;
  allPresent: boolean;
} {
  const supabaseUrl = hasEnvVar('supabaseUrl') || hasEnvVar('EXPO_PUBLIC_SUPABASE_URL');
  const supabaseAnonKey = hasEnvVar('supabaseAnonKey') || hasEnvVar('EXPO_PUBLIC_SUPABASE_ANON_KEY');
  const revenueCatApiKey = hasEnvVar('revenueCatApiKey') || hasEnvVar('EXPO_PUBLIC_REVENUECAT_API_KEY');
  const geminiApiKey = hasEnvVar('geminiApiKey') || hasEnvVar('EXPO_PUBLIC_GEMINI_API_KEY');
  // Google Maps API key is optional - falls back to Gemini API key
  const googleMapsApiKey = hasEnvVar('googleMapsApiKey') || 
                          hasEnvVar('EXPO_PUBLIC_GOOGLE_MAPS_API_KEY') || 
                          geminiApiKey; // Falls back to Gemini key

  const allPresent =
    supabaseUrl &&
    supabaseAnonKey &&
    revenueCatApiKey &&
    geminiApiKey; // googleMapsApiKey not required (uses geminiApiKey as fallback)

  // Only log in development - remove for production
  if (__DEV__) {
    console.log("🔍 Environment Variables Check:", {
      supabaseUrl,
      supabaseAnonKey,
      revenueCatApiKey,
      geminiApiKey,
      googleMapsApiKey,
      allPresent,
      source: Constants.expoConfig?.extra
        ? "Constants.expoConfig.extra"
        : "process.env",
    });
  }

  return {
    supabaseUrl,
    supabaseAnonKey,
    revenueCatApiKey,
    geminiApiKey,
    googleMapsApiKey,
    allPresent,
  };
}

