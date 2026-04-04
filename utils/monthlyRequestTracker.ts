/**
 * Monthly Request Tracker
 * Tracks AI recommendation requests per user per month based on subscription tier
 * Uses AsyncStorage for local tracking
 * Supports FREE (3 requests/month) and PRO (unlimited) tiers
 */

import { getRequestsPerMonth, SubscriptionTier } from "@/services/revenuecat";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface MonthlyRequestEntry {
  count: number;
  monthYear: string; // Format: "YYYY-MM" (e.g., "2024-12")
  resetAt: number; // Timestamp when limit resets (end of month)
}

const STORAGE_KEY_PREFIX = "@vibegen_monthly_requests_";

/**
 * Get current month-year string (e.g., "2024-12")
 */
function getCurrentMonthYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Get timestamp for end of current month
 */
function getEndOfMonthTimestamp(): number {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  // Get first day of next month, then subtract 1ms to get end of current month
  const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);
  return endOfMonth.getTime();
}

/**
 * Check if user can make a request (monthly limit)
 * @param userId - User ID (or null for anonymous users)
 * @param tier - Subscription tier (FREE, PRO)
 * @returns Object with allowed status and remaining requests
 */
export async function checkMonthlyRequestLimit(
  userId: string | null,
  tier: SubscriptionTier
): Promise<{
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
}> {
  const limit = getRequestsPerMonth(tier);

  // PRO tier has unlimited requests
  if (limit === -1) {
    return {
      allowed: true,
      remaining: -1, // -1 represents unlimited
      limit: -1,
      resetAt: getEndOfMonthTimestamp(),
    };
  }

  const userKey = userId || "anonymous";
  const storageKey = `${STORAGE_KEY_PREFIX}${userKey}`;
  const now = Date.now();
  const currentMonthYear = getCurrentMonthYear();

  try {
    const stored = await AsyncStorage.getItem(storageKey);
    let entry: MonthlyRequestEntry;

    if (stored) {
      entry = JSON.parse(stored);
      // Check if we're in a new month
      if (entry.monthYear !== currentMonthYear || now >= entry.resetAt) {
        // Reset for new month
        entry = {
          count: 0,
          monthYear: currentMonthYear,
          resetAt: getEndOfMonthTimestamp(),
        };
      }
    } else {
      // First time tracking for this user
      entry = {
        count: 0,
        monthYear: currentMonthYear,
        resetAt: getEndOfMonthTimestamp(),
      };
    }

    const remaining = Math.max(0, limit - entry.count);
    const allowed = entry.count < limit;

    return {
      allowed,
      remaining,
      limit,
      resetAt: entry.resetAt,
    };
  } catch (error) {
    console.error("Error checking monthly request limit:", error);
    // On error, allow the request but log it
    return {
      allowed: true,
      remaining: limit,
      limit,
      resetAt: getEndOfMonthTimestamp(),
    };
  }
}

/**
 * Increment request count for user (call this AFTER successful request)
 * @param userId - User ID (or null for anonymous users)
 * @param tier - Subscription tier (to check if unlimited)
 */
export async function incrementMonthlyRequestCount(
  userId: string | null,
  tier?: SubscriptionTier
): Promise<void> {
  // PRO tier has unlimited requests, no need to track
  if (tier && getRequestsPerMonth(tier) === -1) {
    return;
  }

  const userKey = userId || "anonymous";
  const storageKey = `${STORAGE_KEY_PREFIX}${userKey}`;
  const currentMonthYear = getCurrentMonthYear();
  const now = Date.now();

  try {
    const stored = await AsyncStorage.getItem(storageKey);
    let entry: MonthlyRequestEntry;

    if (stored) {
      entry = JSON.parse(stored);
      // Check if we're in a new month
      if (entry.monthYear !== currentMonthYear || now >= entry.resetAt) {
        // Reset for new month
        entry = {
          count: 1,
          monthYear: currentMonthYear,
          resetAt: getEndOfMonthTimestamp(),
        };
      } else {
        // Increment count for current month
        entry.count += 1;
      }
    } else {
      // First request for this user
      entry = {
        count: 1,
        monthYear: currentMonthYear,
        resetAt: getEndOfMonthTimestamp(),
      };
    }

    await AsyncStorage.setItem(storageKey, JSON.stringify(entry));
  } catch (error) {
    console.error("Error incrementing monthly request count:", error);
  }
}

/**
 * Get current monthly request status without incrementing
 * @param userId - User ID (or null for anonymous users)
 * @param tier - Subscription tier (FREE, PRO)
 */
export async function getMonthlyRequestStatus(
  userId: string | null,
  tier: SubscriptionTier
): Promise<{
  used: number;
  remaining: number;
  limit: number;
  resetAt: number;
}> {
  const limit = getRequestsPerMonth(tier);

  // PRO tier has unlimited requests
  if (limit === -1) {
    return {
      used: 0,
      remaining: -1, // -1 represents unlimited
      limit: -1,
      resetAt: getEndOfMonthTimestamp(),
    };
  }

  const userKey = userId || "anonymous";
  const storageKey = `${STORAGE_KEY_PREFIX}${userKey}`;
  const now = Date.now();
  const currentMonthYear = getCurrentMonthYear();

  try {
    const stored = await AsyncStorage.getItem(storageKey);
    let entry: MonthlyRequestEntry | null = null;

    if (stored) {
      entry = JSON.parse(stored);
      // Check if we're in a new month
      if (entry && (entry.monthYear !== currentMonthYear || now >= entry.resetAt)) {
        entry = null; // Month has reset
      }
    }

    const used = entry?.count || 0;
    const remaining = Math.max(0, limit - used);
    const resetAt = entry?.resetAt || getEndOfMonthTimestamp();

    return {
      used,
      remaining,
      limit,
      resetAt,
    };
  } catch (error) {
    console.error("Error getting monthly request status:", error);
    return {
      used: 0,
      remaining: limit,
      limit,
      resetAt: getEndOfMonthTimestamp(),
    };
  }
}

/**
 * Reset monthly request count for a user (useful for testing)
 */
export async function resetMonthlyRequestCount(
  userId: string | null
): Promise<void> {
  const userKey = userId || "anonymous";
  const storageKey = `${STORAGE_KEY_PREFIX}${userKey}`;
  try {
    await AsyncStorage.removeItem(storageKey);
  } catch (error) {
    console.error("Error resetting monthly request count:", error);
  }
}

