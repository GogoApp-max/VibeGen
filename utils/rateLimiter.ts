/**
 * Rate Limiter Utility
 * Prevents API abuse by limiting requests per user/time period
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
}

interface RateLimitEntry {
  count: number;
  resetAt: number; // Timestamp when limit resets
}

// Rate limit configurations
export const RATE_LIMITS = {
  FREE: {
    maxRequests: 10, // 10 requests per day for free users
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
  },
  PRO: {
    maxRequests: 100, // 100 requests per day for pro users
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
  },
  // Per-minute limits to prevent rapid-fire requests
  PER_MINUTE: {
    maxRequests: 3, // Max 3 requests per minute for all users
    windowMs: 60 * 1000, // 1 minute
  },
} as const;

const STORAGE_KEY_PREFIX = "@vibegen_rate_limit_";
const MINUTE_LIMIT_KEY = "@vibegen_minute_limit";

/**
 * Check if a request should be allowed based on rate limits
 * @param userId - User ID (or 'anonymous' for non-authenticated users)
 * @param isPro - Whether user has pro subscription
 * @returns Object with allowed status and remaining requests
 */
export async function checkRateLimit(
  userId: string | null,
  isPro: boolean = false
): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: number;
  limitType: "daily" | "minute" | null;
}> {
  const userKey = userId || "anonymous";
  const config: RateLimitConfig = isPro ? RATE_LIMITS.PRO : RATE_LIMITS.FREE;

  try {
    // Check per-minute limit first (applies to all users)
    const minuteLimit = await checkMinuteLimit();
    if (!minuteLimit.allowed) {
      return {
        allowed: false,
        remaining: minuteLimit.remaining,
        resetAt: minuteLimit.resetAt,
        limitType: "minute",
      };
    }

    // Check daily limit
    const dailyLimit = await checkDailyLimit(userKey, config);
    if (!dailyLimit.allowed) {
      return {
        allowed: false,
        remaining: dailyLimit.remaining,
        resetAt: dailyLimit.resetAt,
        limitType: "daily",
      };
    }

    // Both limits passed
    return {
      allowed: true,
      remaining: Math.min(minuteLimit.remaining, dailyLimit.remaining),
      resetAt: Math.min(minuteLimit.resetAt, dailyLimit.resetAt),
      limitType: null,
    };
  } catch (error) {
    // On error, allow the request but log it
    console.error("Rate limit check error:", error);
    return {
      allowed: true,
      remaining: config.maxRequests,
      resetAt: Date.now() + config.windowMs,
      limitType: null,
    };
  }
}

/**
 * Check per-minute rate limit
 */
async function checkMinuteLimit(): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: number;
}> {
  const config = RATE_LIMITS.PER_MINUTE;
  const now = Date.now();

  try {
    const stored = await AsyncStorage.getItem(MINUTE_LIMIT_KEY);
    let entry: RateLimitEntry;

    if (stored) {
      entry = JSON.parse(stored);
      // Reset if window has passed
      if (now >= entry.resetAt) {
        entry = { count: 0, resetAt: now + config.windowMs };
      }
    } else {
      entry = { count: 0, resetAt: now + config.windowMs };
    }

    if (entry.count >= config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
      };
    }

    // Increment count
    entry.count += 1;
    await AsyncStorage.setItem(MINUTE_LIMIT_KEY, JSON.stringify(entry));

    return {
      allowed: true,
      remaining: config.maxRequests - entry.count,
      resetAt: entry.resetAt,
    };
  } catch (error) {
    console.error("Minute limit check error:", error);
    return {
      allowed: true,
      remaining: config.maxRequests,
      resetAt: now + config.windowMs,
    };
  }
}

/**
 * Check daily rate limit for a user
 */
async function checkDailyLimit(
  userKey: string,
  config: RateLimitConfig
): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: number;
}> {
  const now = Date.now();
  const storageKey = `${STORAGE_KEY_PREFIX}${userKey}`;

  try {
    const stored = await AsyncStorage.getItem(storageKey);
    let entry: RateLimitEntry;

    if (stored) {
      entry = JSON.parse(stored);
      // Reset if window has passed
      if (now >= entry.resetAt) {
        entry = { count: 0, resetAt: now + config.windowMs };
      }
    } else {
      entry = { count: 0, resetAt: now + config.windowMs };
    }

    if (entry.count >= config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetAt,
      };
    }

    // Increment count
    entry.count += 1;
    await AsyncStorage.setItem(storageKey, JSON.stringify(entry));

    return {
      allowed: true,
      remaining: config.maxRequests - entry.count,
      resetAt: entry.resetAt,
    };
  } catch (error) {
    console.error("Daily limit check error:", error);
    return {
      allowed: true,
      remaining: config.maxRequests,
      resetAt: now + config.windowMs,
    };
  }
}

/**
 * Reset rate limit for a user (useful for testing or admin actions)
 */
export async function resetRateLimit(userId: string | null): Promise<void> {
  const userKey = userId || "anonymous";
  const storageKey = `${STORAGE_KEY_PREFIX}${userKey}`;
  try {
    await AsyncStorage.removeItem(storageKey);
    await AsyncStorage.removeItem(MINUTE_LIMIT_KEY);
  } catch (error) {
    console.error("Error resetting rate limit:", error);
  }
}

/**
 * Get current rate limit status without incrementing
 */
export async function getRateLimitStatus(
  userId: string | null,
  isPro: boolean = false
): Promise<{
  remaining: number;
  resetAt: number;
  limit: number;
  limitType: "daily" | "minute";
}> {
  const userKey = userId || "anonymous";
  const config: RateLimitConfig = isPro ? RATE_LIMITS.PRO : RATE_LIMITS.FREE;
  const now = Date.now();

  try {
    // Check minute limit
    const minuteStored = await AsyncStorage.getItem(MINUTE_LIMIT_KEY);
    let minuteEntry: RateLimitEntry | null = null;
    if (minuteStored) {
      minuteEntry = JSON.parse(minuteStored);
      if (minuteEntry && now >= minuteEntry.resetAt) {
        minuteEntry = null;
      }
    }

    // Check daily limit
    const storageKey = `${STORAGE_KEY_PREFIX}${userKey}`;
    const dailyStored = await AsyncStorage.getItem(storageKey);
    let dailyEntry: RateLimitEntry | null = null;
    if (dailyStored) {
      dailyEntry = JSON.parse(dailyStored);
      if (dailyEntry && now >= dailyEntry.resetAt) {
        dailyEntry = null;
      }
    }

    // Return the most restrictive limit
    const minuteRemaining = minuteEntry
      ? RATE_LIMITS.PER_MINUTE.maxRequests - minuteEntry.count
      : RATE_LIMITS.PER_MINUTE.maxRequests;
    const minuteResetAt = minuteEntry
      ? minuteEntry.resetAt
      : now + RATE_LIMITS.PER_MINUTE.windowMs;

    const dailyRemaining = dailyEntry
      ? config.maxRequests - dailyEntry.count
      : config.maxRequests;
    const dailyResetAt = dailyEntry
      ? dailyEntry.resetAt
      : now + config.windowMs;

    // Return the most restrictive (lowest remaining)
    if (minuteRemaining < dailyRemaining) {
      return {
        remaining: minuteRemaining,
        resetAt: minuteResetAt,
        limit: RATE_LIMITS.PER_MINUTE.maxRequests,
        limitType: "minute",
      };
    }

    return {
      remaining: dailyRemaining,
      resetAt: dailyResetAt,
      limit: config.maxRequests,
      limitType: "daily",
    };
  } catch (error) {
    console.error("Error getting rate limit status:", error);
    return {
      remaining: config.maxRequests,
      resetAt: now + config.windowMs,
      limit: config.maxRequests,
      limitType: "daily",
    };
  }
}

