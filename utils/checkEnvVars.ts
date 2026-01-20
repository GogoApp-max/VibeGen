/**
 * Debug utility to check if environment variables are available
 * Use this to verify your build has the required API keys
 */
import Constants from "expo-constants";

export function checkEnvironmentVariables(): {
  supabaseUrl: boolean;
  supabaseAnonKey: boolean;
  revenueCatApiKey: boolean;
  geminiApiKey: boolean;
  googleMapsApiKey: boolean;
  allPresent: boolean;
} {
  const supabaseUrl =
    !!Constants.expoConfig?.extra?.supabaseUrl ||
    !!process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    !!Constants.expoConfig?.extra?.supabaseAnonKey ||
    !!process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  const revenueCatApiKey =
    !!Constants.expoConfig?.extra?.revenueCatApiKey ||
    !!process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
  const geminiApiKey =
    !!Constants.expoConfig?.extra?.geminiApiKey ||
    !!process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  // Google Maps API key is optional - falls back to Gemini API key
  const googleMapsApiKey =
    !!Constants.expoConfig?.extra?.googleMapsApiKey ||
    !!process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    !!geminiApiKey; // Falls back to Gemini key

  const allPresent =
    supabaseUrl &&
    supabaseAnonKey &&
    revenueCatApiKey &&
    geminiApiKey; // googleMapsApiKey not required (uses geminiApiKey as fallback)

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

  return {
    supabaseUrl,
    supabaseAnonKey,
    revenueCatApiKey,
    geminiApiKey,
    googleMapsApiKey,
    allPresent,
  };
}

