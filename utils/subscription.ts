import { getSubscriptionTier } from "@/services/revenuecat";

/**
 * Check if user has any active subscription (Basic or Pro)
 */
export async function hasActiveSubscription(): Promise<boolean> {
  try {
    const tier = await getSubscriptionTier();
    return tier !== "FREE";
  } catch (error) {
    console.error("Error checking subscription status:", error);
    return false;
  }
}

/**
 * Format subscription expiration/renewal date
 * Returns relative time or date without prefix (caller adds "Renews" or "Expires")
 * Handles timezone differences and sandbox accelerated subscriptions
 */
export function formatExpirationDate(date: Date | null): string {
  if (!date) {
    return "No active subscription";
  }

  const now = new Date();
  const diffTime = date.getTime() - now.getTime();

  // If expired
  if (diffTime < 0) {
    return "has expired";
  }

  // Calculate differences in various units
  const diffMinutes = Math.floor(diffTime / (1000 * 60));
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  
  // Calculate calendar days difference (accounting for timezones)
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const expDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((expDate.getTime() - nowDate.getTime()) / (1000 * 60 * 60 * 24));

  // For sandbox/testing: show hours/minutes for very short periods
  if (diffHours < 24) {
    if (diffMinutes < 60) {
      return diffMinutes <= 0 ? "soon" : `in ${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""}`;
    }
    return `in ${diffHours} hour${diffHours !== 1 ? "s" : ""}`;
  }

  // For longer periods, use calendar days
  if (diffDays === 0) {
    return "today";
  }

  if (diffDays === 1) {
    return "tomorrow";
  }

  if (diffDays < 7) {
    return `in ${diffDays} days`;
  }

  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `in ${weeks} week${weeks > 1 ? "s" : ""}`;
  }

  // For longer periods, show the actual date
  return `on ${date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })}`;
}
