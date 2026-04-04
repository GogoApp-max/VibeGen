import Constants from "expo-constants";
import Purchases, {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";

// RevenueCat API Key
function getRevenueCatApiKey(): string | null {
  try {
    let apiKey: string | undefined;
    
    const extra = Constants.expoConfig?.extra;
    if (extra && typeof extra === 'object' && 'revenueCatApiKey' in extra) {
      const value = (extra as any).revenueCatApiKey;
      if (typeof value === 'string' && value.length > 0) {
        apiKey = value;
      }
    }
    
    if (!apiKey && typeof process !== 'undefined' && process.env) {
      apiKey = __DEV__ 
        ? process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_DEV
        : process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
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

// Entitlement identifier - both Monthly and Yearly subscriptions grant "pro_access"
export const ENTITLEMENTS = {
  PRO: "pro_access",
} as const;

// Legacy support
export const ENTITLEMENT_ID = ENTITLEMENTS.PRO;

// Package identifiers for backward compatibility (used by existing UI components)
// Note: RevenueCat automatically identifies monthly/annual packages via offerings.current.monthly/annual
export const PACKAGE_IDS = {
  PRO_MONTHLY: __DEV__ ? "pro_monthly" : "Monthly",
  PRO_YEARLY: __DEV__ ? "pro_yearly" : "yearly",
} as const;

// Offering identifier
export const OFFERING_ID = "default";

// Subscription tier type - only FREE and PRO exist (no BASIC tier)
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

    await Purchases.configure({
      apiKey,
      appUserID: userId || undefined,
    });

    if (userId) {
      await Purchases.logIn(userId);
    }

    if (__DEV__) {
      console.log("RevenueCat initialized successfully");
    }
  } catch (error) {
    console.error("Error initializing RevenueCat:", error);
    throw error;
  }
}

// Track if getCustomerInfo is in progress to prevent concurrent calls
let isGettingCustomerInfo = false;

/**
 * Get current customer info
 */
export async function getCustomerInfo(): Promise<CustomerInfo> {
  if (isGettingCustomerInfo) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (isGettingCustomerInfo) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  try {
    isGettingCustomerInfo = true;
    return await Purchases.getCustomerInfo();
  } catch (error: any) {
    // Handle rate limit error (429) gracefully
    if (error?.code === 16 && error?.info?.backendErrorCode === 7638) {
      if (__DEV__) {
        console.log("Customer info request already in progress, retrying...");
      }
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
 * Get user's subscription tier - only PRO or FREE
 * Both Monthly and Yearly subscriptions grant PRO tier
 */
export async function getSubscriptionTier(): Promise<SubscriptionTier> {
  try {
    const customerInfo = await getCustomerInfo();
    const hasPro = customerInfo.entitlements.active[ENTITLEMENTS.PRO] !== undefined;
    return hasPro ? "PRO" : "FREE";
  } catch (error) {
    console.error("Error getting subscription tier:", error);
    return "FREE";
  }
}

/**
 * Get requests per month based on subscription tier
 */
export function getRequestsPerMonth(tier: SubscriptionTier): number {
  return tier === "PRO" ? -1 : 3; // -1 represents unlimited
}

/**
 * Get subscription status - checks if user has pro_access entitlement
 * Both Monthly and Yearly subscriptions grant the same PRO tier
 */
export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  try {
    const customerInfo = await getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENTS.PRO];

    if (!entitlement) {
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

    return {
      isActive: true,
      tier: "PRO",
      entitlementId: entitlement.identifier,
      expirationDate: entitlement.expirationDate
        ? new Date(entitlement.expirationDate)
        : null,
      productIdentifier: entitlement.productIdentifier || null,
      willRenew: entitlement.willRenew || false,
      requestsPerMonth: -1, // Unlimited for PRO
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
 * Returns the "default" offering if available, otherwise current offering
 */
export async function getOfferings(): Promise<PurchasesOffering | null> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.all[OFFERING_ID] || offerings.current;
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
    return offering?.availablePackages || [];
  } catch (error) {
    console.error("Error getting packages:", error);
    return [];
  }
}

/**
 * Filter packages by tier - only PRO packages exist now
 * Kept for backward compatibility with existing UI components
 */
export function filterPackagesByTier(
  packages: PurchasesPackage[],
  tier: "basic" | "pro"
): PurchasesPackage[] {
  if (tier !== "pro") {
    return [];
  }
  return packages.filter((pkg) =>
    pkg.identifier.toLowerCase().includes("pro")
  );
}

/**
 * Purchase a package
 * Works the same for both Monthly and Yearly - RevenueCat handles the subscription group switching automatically
 */
export async function purchasePackage(
  packageToPurchase: PurchasesPackage
): Promise<CustomerInfo> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
    return customerInfo;
  } catch (error: any) {
    if (error.userCancelled) {
      throw new Error("Purchase cancelled by user");
    }
    console.error("Error purchasing package:", error);
    throw error;
  }
}

/**
 * Restore purchases
 */
export async function restorePurchases(): Promise<CustomerInfo> {
  try {
    return await Purchases.restorePurchases();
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
  if (isResetting) {
    if (__DEV__) {
      console.log("Reset already in progress, skipping...");
    }
    return;
  }

  try {
    isResetting = true;
    await Purchases.logOut();
  } catch (error: any) {
    // Handle rate limit error (429) gracefully
    if (error?.code === 16 && error?.info?.backendErrorCode === 7638) {
      if (__DEV__) {
        console.log("Reset request already in progress, ignoring duplicate call");
      }
      return;
    }
    console.error("Error resetting user:", error);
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
 */
export async function presentCustomerCenter(): Promise<void> {
  try {
    await Purchases.presentCodeRedemptionSheet();
  } catch (error) {
    console.error("Error presenting Customer Center:", error);
    throw error;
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

  // Check for yearly/annual patterns first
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

/**
 * Find package by identifier - kept for backward compatibility
 */
export function findPackageByIdentifier(
  packages: PurchasesPackage[],
  identifier: string
): PurchasesPackage | undefined {
  return packages.find(
    (pkg) => pkg.identifier.toLowerCase() === identifier.toLowerCase()
  );
}
