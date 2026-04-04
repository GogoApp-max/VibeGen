import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@dategen_exclude_recent_results";

export const EXCLUDE_RECENT_DAYS = 7;

export async function getExcludeRecentPreference(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEY);
    // Default to true — exclude recent results by default
    return value === null ? true : value === "true";
  } catch {
    return true;
  }
}

export async function setExcludeRecentPreference(
  enabled: boolean,
): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // silent — preference loss is not critical
  }
}
