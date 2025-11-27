/**
 * In-App Purchase service for handling subscriptions
 * Uses expo-in-app-purchases for App Store and Google Play compliance
 */

import * as InAppPurchases from "expo-in-app-purchases";

// Product IDs - These must match your App Store Connect and Google Play Console products
export const PRODUCT_IDS = {
  basic_monthly: "com.wanxiaohan.vibegen.basic.monthly",
  basic_yearly: "com.wanxiaohan.vibegen.basic.yearly",
  pro_monthly: "com.wanxiaohan.vibegen.pro.monthly",
  pro_yearly: "com.wanxiaohan.vibegen.pro.yearly",
  premium_monthly: "com.wanxiaohan.vibegen.premium.monthly",
  premium_yearly: "com.wanxiaohan.vibegen.premium.yearly",
};

// Backend URL for receipt verification
const BACKEND_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:3000";

/**
 * Initialize IAP connection
 */
export async function initializeIAP(): Promise<boolean> {
  try {
    await InAppPurchases.connectAsync();
    // Check connection status
    const responseCode = await InAppPurchases.getBillingResponseCodeAsync();
    return responseCode === InAppPurchases.IAPResponseCode.OK;
  } catch (error) {
    console.error("Failed to connect to IAP:", error);
    return false;
  }
}

/**
 * Disconnect from IAP
 */
export async function disconnectIAP(): Promise<void> {
  try {
    await InAppPurchases.disconnectAsync();
    purchaseCallback = null;
  } catch (error) {
    console.error("Failed to disconnect from IAP:", error);
  }
}

/**
 * Get available products from the store
 */
export async function getProducts(): Promise<
  InAppPurchases.IAPItemDetails[] | null
> {
  try {
    const productIds = Object.values(PRODUCT_IDS);
    const { responseCode, results } = await InAppPurchases.getProductsAsync(
      productIds
    );

    if (responseCode === InAppPurchases.IAPResponseCode.OK && results) {
      return results;
    }
    return null;
  } catch (error) {
    console.error("Failed to get products:", error);
    return null;
  }
}

// Purchase listener callback - must be set before purchases
let purchaseCallback:
  | ((result: {
      success: boolean;
      purchase?: InAppPurchases.InAppPurchase;
      error?: string;
    }) => void)
  | null = null;

/**
 * Set up purchase listener (call this once on app initialization)
 */
export function setupPurchaseListener(
  callback: (result: {
    success: boolean;
    purchase?: InAppPurchases.InAppPurchase;
    error?: string;
  }) => void
): void {
  purchaseCallback = callback;

  InAppPurchases.setPurchaseListener(({ responseCode, results, errorCode }) => {
    if (responseCode === InAppPurchases.IAPResponseCode.OK && results) {
      // Find unacknowledged purchases
      const unacknowledged = results.filter((p) => !p.acknowledged);
      if (unacknowledged.length > 0 && purchaseCallback) {
        purchaseCallback({
          success: true,
          purchase: unacknowledged[0],
        });
      }
    } else if (responseCode === InAppPurchases.IAPResponseCode.USER_CANCELED) {
      if (purchaseCallback) {
        purchaseCallback({
          success: false,
          error: "User canceled the purchase",
        });
      }
    } else {
      if (purchaseCallback) {
        purchaseCallback({
          success: false,
          error: `Purchase failed: ${errorCode || responseCode}`,
        });
      }
    }
  });
}

/**
 * Purchase a subscription
 * Note: The actual purchase result comes through the purchase listener
 */
export async function purchaseSubscription(
  productId: string,
  userId: string
): Promise<void> {
  try {
    await InAppPurchases.purchaseItemAsync(productId);
    // Purchase result will be handled by purchase listener
  } catch (error: any) {
    console.error("Purchase error:", error);
    if (purchaseCallback) {
      purchaseCallback({
        success: false,
        error: error.message || "Purchase failed",
      });
    }
  }
}

/**
 * Get purchase history
 */
export async function getPurchaseHistory(): Promise<
  InAppPurchases.InAppPurchase[] | null
> {
  try {
    const { responseCode, results } =
      await InAppPurchases.getPurchaseHistoryAsync();

    if (responseCode === InAppPurchases.IAPResponseCode.OK && results) {
      return results;
    }
    return null;
  } catch (error) {
    console.error("Failed to get purchase history:", error);
    return null;
  }
}

/**
 * Verify receipt with backend
 */
export async function verifyReceipt(
  purchase: InAppPurchases.InAppPurchase,
  userId: string
): Promise<void> {
  try {
    const response = await fetch(`${BACKEND_URL}/verify-receipt`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transactionReceipt: purchase.transactionReceipt, // iOS
        purchaseToken: purchase.purchaseToken, // Android
        userId,
        productId: purchase.productId,
        orderId: purchase.orderId,
        packageName: purchase.packageName, // Android
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Receipt verification failed");
    }
  } catch (error: any) {
    console.error("Receipt verification error:", error);
    throw error;
  }
}

/**
 * Finish transaction (acknowledge purchase)
 */
export async function finishTransaction(
  purchase: InAppPurchases.InAppPurchase,
  consumeItem: boolean = false
): Promise<void> {
  try {
    await InAppPurchases.finishTransactionAsync(purchase, consumeItem);
  } catch (error) {
    console.error("Failed to finish transaction:", error);
    throw error;
  }
}

/**
 * Restore purchases
 */
export async function restorePurchases(): Promise<{
  success: boolean;
  restoredPurchases?: InAppPurchases.InAppPurchase[];
  error?: string;
}> {
  try {
    const purchases = await getPurchaseHistory();
    if (purchases && purchases.length > 0) {
      return { success: true, restoredPurchases: purchases };
    }
    return { success: false, error: "No purchases found" };
  } catch (error: any) {
    return { success: false, error: error.message || "Restore failed" };
  }
}
