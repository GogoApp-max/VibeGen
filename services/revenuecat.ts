import Purchases, {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";

// RevenueCat API Key
const REVENUECAT_API_KEY = "test_jQDPSOlfQZSNZAAsbAUWwVirHaK";

// Entitlement identifier
export const ENTITLEMENT_ID = "VibeGen Pro";

// Product identifiers - these should match your RevenueCat dashboard
export const PRODUCT_IDS = {
  MONTHLY: "monthly",
  YEARLY: "yearly",
};

export interface SubscriptionStatus {
  isActive: boolean;
  entitlementId: string | null;
  expirationDate: Date | null;
  productIdentifier: string | null;
  willRenew: boolean;
}

/**
 * Initialize RevenueCat SDK
 */
export async function initializeRevenueCat(userId?: string): Promise<void> {
  try {
    // Configure RevenueCat
    await Purchases.configure({
      apiKey: REVENUECAT_API_KEY,
      appUserID: userId || undefined,
    });

    // Set user ID if provided
    if (userId) {
      await Purchases.logIn(userId);
    }

    console.log("RevenueCat initialized successfully");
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
      console.log("Customer info request already in progress, retrying...");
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
  entitlementId: string = ENTITLEMENT_ID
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
 * Get subscription status
 */
export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  try {
    const customerInfo = await getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

    if (!entitlement) {
      return {
        isActive: false,
        entitlementId: null,
        expirationDate: null,
        productIdentifier: null,
        willRenew: false,
      };
    }

    return {
      isActive: true,
      entitlementId: entitlement.identifier,
      expirationDate: entitlement.expirationDate
        ? new Date(entitlement.expirationDate)
        : null,
      productIdentifier: entitlement.productIdentifier || null,
      willRenew: entitlement.willRenew || false,
    };
  } catch (error) {
    console.error("Error getting subscription status:", error);
    return {
      isActive: false,
      entitlementId: null,
      expirationDate: null,
      productIdentifier: null,
      willRenew: false,
    };
  }
}

/**
 * Get available offerings
 */
export async function getOfferings(): Promise<PurchasesOffering | null> {
  try {
    const offerings = await Purchases.getOfferings();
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
    console.log("Reset already in progress, skipping...");
    return;
  }

  try {
    isResetting = true;
    await Purchases.logOut();
  } catch (error: any) {
    // Handle rate limit error (429) gracefully - this happens when another request is in flight
    if (error?.code === 16 && error?.info?.backendErrorCode === 7638) {
      console.log("Reset request already in progress, ignoring duplicate call");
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
