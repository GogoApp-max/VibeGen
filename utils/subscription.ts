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
 * Format subscription expiration date
 */
export function formatExpirationDate(date: Date | null): string {
  if (!date) {
    return "No active subscription";
  }

  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return "Expired";
  }

  if (diffDays === 0) {
    return "Expires today";
  }

  if (diffDays === 1) {
    return "Expires tomorrow";
  }

  if (diffDays < 7) {
    return `Expires in ${diffDays} days`;
  }

  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `Expires in ${weeks} week${weeks > 1 ? "s" : ""}`;
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
