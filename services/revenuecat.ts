import Constants from "expo-constants";
import Purchases, {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";

// RevenueCat API Key
// Note: In Expo, environment variables must be prefixed with EXPO_PUBLIC_ to be accessible in client-side code
function getRevenueCatApiKey(): string | null {
  try {
    // Safe access to prevent Hermes crashes
    let apiKey: string | undefined;
    
    // Try Constants.expoConfig.extra first
    const extra = Constants.expoConfig?.extra;
    if (extra && typeof extra === 'object' && 'revenueCatApiKey' in extra) {
      const value = (extra as any).revenueCatApiKey;
      if (typeof value === 'string' && value.length > 0) {
        apiKey = value;
      }
    }
    
    // Fallback to process.env
    if (!apiKey && typeof process !== 'undefined' && process.env) {
      if(__DEV__) {
        apiKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_DEV;
      } else {
        apiKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
      }
    }

    if (!apiKey || typeof apiKey !== 'string' || apiKey.length === 0) {
      console.error(
        "❌ REVENUECAT_API_KEY is not set. Please add EXPO_PUBLIC_REVENUECAT_API_KEY to your .env file or app.config.js extra field."
      );
      return null;
    }

    return apiKey;
  } catch (error) {
    console.error("Error getting RevenueCat API key:", error);
    return null;
  }
}

// Entitlement identifiers - must match RevenueCat dashboard exactly
export const ENTITLEMENTS = {
  PRO: "pro_access", // Unlimited requests/month
} as const;

// Legacy support - keeping for backward compatibility
export const ENTITLEMENT_ID = ENTITLEMENTS.PRO;

// Package identifiers - must match RevenueCat dashboard exactly
// Production product identifiers:
// - pro_access: VibeGen_Pro_Monthly, VibeGen_Pro_Yearly
export const PACKAGE_IDS = {
  PRO_MONTHLY: __DEV__ ? "pro_monthly" : "Monthly",
  PRO_YEARLY: __DEV__ ? "pro_yearly" : "yearly",
} as const;

// Offering identifier
export const OFFERING_ID = "default";

// Subscription tier type
export type SubscriptionTier = "FREE" | "PRO";

export interface SubscriptionStatus {
  isActive: boolean;
  tier: SubscriptionTier;
  entitlementId: string | null;
  expirationDate: Date | null;
  productIdentifier: string | null;
  willRenew: boolean;
  requestsPerMonth: number;
}

/**
 * Initialize RevenueCat SDK
 */
export async function initializeRevenueCat(userId?: string): Promise<void> {
  try {
    const apiKey = getRevenueCatApiKey();
    
    if (!apiKey) {
      if (__DEV__) {
        console.warn("⚠️ RevenueCat API key not found. Skipping RevenueCat initialization.");
      }
      return;
    }

    // Configure RevenueCat
    await Purchases.configure({
      apiKey,
      appUserID: userId || undefined,
    });

    // Set user ID if provided
    if (userId) {
      await Purchases.logIn(userId);
    }

    // Only log in development
    if (__DEV__) {
      console.log("RevenueCat initialized successfully");
    }
  } catch (error) {
    console.error("Error initializing RevenueCat:", error);
    throw error;
  }
}

// Track if getCustomerInfo is in progress
let isGettingCustomerInfo = false;

/**
 * Get current customer info
 */
export async function getCustomerInfo(): Promise<CustomerInfo> {
  // Prevent concurrent calls
  if (isGettingCustomerInfo) {
    // Wait a bit and retry
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (isGettingCustomerInfo) {
      // Still in progress, retry once more
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  try {
    isGettingCustomerInfo = true;
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo;
  } catch (error: any) {
    // Handle rate limit error (429) gracefully
    if (error?.code === 16 && error?.info?.backendErrorCode === 7638) {
      // Only log in development
      if (__DEV__) {
        console.log("Customer info request already in progress, retrying...");
      }
      // Wait and retry once
      await new Promise((resolve) => setTimeout(resolve, 500));
      try {
        return await Purchases.getCustomerInfo();
      } catch (retryError) {
        console.error("Error getting customer info on retry:", retryError);
        throw retryError;
      }
    }
    console.error("Error getting customer info:", error);
    throw error;
  } finally {
    isGettingCustomerInfo = false;
  }
}

/**
 * Check if user has active entitlement
 */
export async function hasActiveEntitlement(
  entitlementId: string = ENTITLEMENTS.PRO
): Promise<boolean> {
  try {
    const customerInfo = await getCustomerInfo();
    return customerInfo.entitlements.active[entitlementId] !== undefined;
  } catch (error) {
    console.error("Error checking entitlement:", error);
    return false;
  }
}

/**
 * Get user's subscription tier based on entitlements
 * Only PRO and FREE tiers are supported
 */
export async function getSubscriptionTier(): Promise<SubscriptionTier> {
  try {
    const customerInfo = await getCustomerInfo();
    const activeEntitlements = customerInfo.entitlements.active;

    // Check for PRO entitlement
    if (activeEntitlements[ENTITLEMENTS.PRO]) {
      return "PRO";
    }

    // No active subscription
    return "FREE";
  } catch (error) {
    console.error("Error getting subscription tier:", error);
    return "FREE";
  }
}

/**
 * Get requests per month based on subscription tier
 */
export function getRequestsPerMonth(tier: SubscriptionTier): number {
  switch (tier) {
    case "PRO":
      return -1; // -1 represents unlimited
    case "BASIC":
      // Legacy BASIC tier - treat as FREE for backward compatibility
      return 3;
    case "FREE":
      return 3;
    default:
      return 3;
  }
}

/**
 * Get subscription status with tier information
 */
export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  try {
    const customerInfo = await getCustomerInfo();
    const tier = await getSubscriptionTier();
    const activeEntitlements = customerInfo.entitlements.active;

    // Get PRO entitlement
    const entitlement = activeEntitlements[ENTITLEMENTS.PRO];

    if (!entitlement || tier === "FREE") {
      return {
        isActive: false,
        tier: "FREE",
        entitlementId: null,
        expirationDate: null,
        productIdentifier: null,
        willRenew: false,
        requestsPerMonth: getRequestsPerMonth("FREE"),
      };
    }

    return {
      isActive: true,
      tier,
      entitlementId: entitlement.identifier,
      expirationDate: entitlement.expirationDate
        ? new Date(entitlement.expirationDate)
        : null,
      productIdentifier: entitlement.productIdentifier || null,
      willRenew: entitlement.willRenew || false,
      requestsPerMonth: getRequestsPerMonth(tier),
    };
  } catch (error) {
    console.error("Error getting subscription status:", error);
    return {
      isActive: false,
      tier: "FREE",
      entitlementId: null,
      expirationDate: null,
      productIdentifier: null,
      willRenew: false,
      requestsPerMonth: 3,
    };
  }
}

/**
 * Get available offerings
 * Returns the "default" offering if available
 */
export async function getOfferings(): Promise<PurchasesOffering | null> {
  try {
    const offerings = await Purchases.getOfferings();

    // Try to get the "default" offering first
    if (offerings.all[OFFERING_ID]) {
      return offerings.all[OFFERING_ID];
    }

    // Fallback to current offering
    return offerings.current;
  } catch (error) {
    console.error("Error getting offerings:", error);
    return null;
  }
}

/**
 * Get available packages from current offering
 */
export async function getPackages(): Promise<PurchasesPackage[]> {
  try {
    const offering = await getOfferings();
    if (!offering) {
      return [];
    }
    return offering.availablePackages;
  } catch (error) {
    console.error("Error getting packages:", error);
    return [];
  }
}

/**
 * Filter packages by tier (Pro only)
 */
export function filterPackagesByTier(
  packages: PurchasesPackage[],
  tier: "basic" | "pro"
): PurchasesPackage[] {
  // Only PRO packages are supported now
  if (tier !== "pro") {
    return [];
  }
  return packages.filter((pkg) =>
    pkg.identifier.toLowerCase().includes("pro")
  );
}

/**
 * Find package by identifier
 */
export function findPackageByIdentifier(
  packages: PurchasesPackage[],
  identifier: string
): PurchasesPackage | undefined {
  return packages.find(
    (pkg) => pkg.identifier.toLowerCase() === identifier.toLowerCase()
  );
}

/**
 * Purchase a package
 */
export async function purchasePackage(
  packageToPurchase: PurchasesPackage
): Promise<CustomerInfo> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
    return customerInfo;
  } catch (error: any) {
    // Handle user cancellation
    if (error.userCancelled) {
      throw new Error("Purchase cancelled by user");
    }
    // Handle other errors
    console.error("Error purchasing package:", error);
    throw error;
  }
}

/**
 * Restore purchases
 */
export async function restorePurchases(): Promise<CustomerInfo> {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo;
  } catch (error) {
    console.error("Error restoring purchases:", error);
    throw error;
  }
}

/**
 * Identify user with RevenueCat
 */
export async function identifyUser(userId: string): Promise<CustomerInfo> {
  try {
    const { customerInfo } = await Purchases.logIn(userId);
    return customerInfo;
  } catch (error) {
    console.error("Error identifying user:", error);
    throw error;
  }
}

// Track if reset is in progress to prevent concurrent calls
let isResetting = false;

/**
 * Reset user (logout)
 */
export async function resetUser(): Promise<void> {
  // Prevent concurrent reset calls
  if (isResetting) {
    // Only log in development
    if (__DEV__) {
      console.log("Reset already in progress, skipping...");
    }
    return;
  }

  try {
    isResetting = true;
    await Purchases.logOut();
  } catch (error: any) {
    // Handle rate limit error (429) gracefully - this happens when another request is in flight
    if (error?.code === 16 && error?.info?.backendErrorCode === 7638) {
      // Only log in development
      if (__DEV__) {
        console.log("Reset request already in progress, ignoring duplicate call");
      }
      return;
    }
    console.error("Error resetting user:", error);
    // Don't throw for concurrent request errors
    if (
      error?.underlyingErrorMessage?.includes("429") ||
      error?.underlyingErrorMessage?.includes("7638")
    ) {
      return;
    }
    throw error;
  } finally {
    isResetting = false;
  }
}

/**
 * Present Customer Center for subscription management
 * Note: RevenueCat UI provides Customer Center functionality
 * This is a placeholder - actual implementation should use RevenueCat UI
 */
export async function presentCustomerCenter(): Promise<void> {
  try {
    // RevenueCat UI Customer Center should be presented via the UI component
    // For now, we'll use the code redemption sheet as a fallback
    // In production, use RevenueCatUI.presentCustomerCenter() from react-native-purchases-ui
    await Purchases.presentCodeRedemptionSheet();
  } catch (error) {
    console.error("Error presenting Customer Center:", error);
    throw error;
  }
}

/**
 * Get product info for a package
 */
export function getProductInfo(packageToGet: PurchasesPackage): {
  identifier: string;
  price: string;
  priceString: string;
  currencyCode: string;
  period: string;
  periodUnit: string;
} {
  const product = packageToGet.product;
  const period = product.subscriptionPeriod as any;

  return {
    identifier: packageToGet.identifier,
    price: product.price.toString(),
    priceString: product.priceString,
    currencyCode: product.currencyCode,
    period: period?.unit || "",
    periodUnit: period?.unit || "",
  };
}

/**
 * Format subscription period for display
 */
export function formatSubscriptionPeriod(
  packageToFormat: PurchasesPackage
): string {
  const product = packageToFormat.product;
  const period = product.subscriptionPeriod as any;

  if (!period || !period.unit) {
    return "";
  }

  const unit = period.unit;
  const value = period.value || 1;

  switch (unit) {
    case "MONTH":
      return value === 1 ? "month" : `${value} months`;
    case "YEAR":
      return value === 1 ? "year" : `${value} years`;
    case "WEEK":
      return value === 1 ? "week" : `${value} weeks`;
    case "DAY":
      return value === 1 ? "day" : `${value} days`;
    default:
      return "";
  }
}

/**
 * Detect billing period from product identifier
 * Returns "monthly", "yearly", or null if cannot determine
 */
export function getBillingPeriodFromProductId(
  productId: string | null | undefined
): "monthly" | "yearly" | null {
  if (!productId) {
    return null;
  }

  const id = productId.toLowerCase();

  // Check for yearly/annual patterns first (more specific)
  if (
    id.includes("yearly") ||
    id.includes("annual") ||
    id.includes("year") ||
    id === "yearly"
  ) {
    return "yearly";
  }

  // Check for monthly patterns
  if (
    id.includes("monthly") ||
    id.includes("month") ||
    id === "monthly"
  ) {
    return "monthly";
  }

  return null;
}
