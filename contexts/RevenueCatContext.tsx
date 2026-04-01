import { useAuth } from "@/contexts/AuthContext";
import {
  ENTITLEMENTS,
  getRequestsPerMonth,
  identifyUser,
  initializeRevenueCat,
  resetUser,
  SubscriptionStatus,
  SubscriptionTier
} from "@/services/revenuecat";
import { createContext, useContext, useEffect, useState } from "react";
import Purchases, {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";

interface RevenueCatContextType {
  isLoading: boolean;
  isPro: boolean;
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: SubscriptionStatus | null;
  packages: PurchasesPackage[];
  currentOffering: PurchasesOffering | null;
  customerInfo: CustomerInfo | null;
  refreshCustomerInfo: () => Promise<void>;
  refreshOfferings: () => Promise<void>;
  handlePurchase: (packageToBuy: PurchasesPackage) => Promise<void>;
  restoreUserPurchases: () => Promise<void>;
}

const RevenueCatContext = createContext<RevenueCatContextType | undefined>(
  undefined
);

export function RevenueCatProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [subscriptionTier, setSubscriptionTier] =
    useState<SubscriptionTier>("FREE");
  const [subscriptionStatus, setSubscriptionStatus] =
    useState<SubscriptionStatus | null>(null);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [currentOffering, setCurrentOffering] =
    useState<PurchasesOffering | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);

  const updateAccessState = async (info: CustomerInfo) => {
    const activeEntitlements = info.entitlements.active;
    const entitlement = activeEntitlements[ENTITLEMENTS.PRO];
    
    // Validate entitlement - must exist and have a productIdentifier (indicates real purchase)
    // This prevents false positives in sandbox where entitlements may exist without purchases
    const hasPro = entitlement !== undefined && 
                   entitlement !== null &&
                   entitlement.productIdentifier !== undefined &&
                   entitlement.productIdentifier !== null &&
                   entitlement.productIdentifier.length > 0;

    setIsPro(hasPro);

    // Determine tier: PRO or FREE
    const tier: SubscriptionTier = hasPro ? "PRO" : "FREE";
    setSubscriptionTier(tier);

    // Use the customerInfo passed in directly to avoid stale data
    // This is especially important after purchases when RevenueCat might not have synced yet
    setSubscriptionStatus({
      isActive: tier !== "FREE",
      tier,
      entitlementId: entitlement?.identifier || null,
      expirationDate: entitlement?.expirationDate ? new Date(entitlement.expirationDate) : null,
      productIdentifier: entitlement?.productIdentifier || null,
      willRenew: entitlement?.willRenew || false,
      requestsPerMonth: getRequestsPerMonth(tier),
    });

    setCustomerInfo(info);
  };

  const loadOfferings = async () => {
    try {
      const offeringsData = await Purchases.getOfferings();
      if (
        offeringsData.current &&
        offeringsData.current.availablePackages.length !== 0
      ) {
        setCurrentOffering(offeringsData.current);
        setPackages(offeringsData.current.availablePackages);
      } else {
        setCurrentOffering(null);
        setPackages([]);
      }
    } catch (error) {
      console.error("Error fetching offerings:", error);
      setCurrentOffering(null);
      setPackages([]);
    }
  };

  const refreshCustomerInfo = async () => {
    try {
      const info = await Purchases.getCustomerInfo();
      await updateAccessState(info);
    } catch (error) {
      console.error("Error refreshing customer info:", error);
    }
  };

  // Initialize RevenueCat when user changes
  useEffect(() => {
    const setup = async () => {
      try {
        setIsLoading(true);

        if (user?.id) {
          await initializeRevenueCat(user.id);
          await identifyUser(user.id);
        } else {
          await initializeRevenueCat();
        }

        // Load offerings and check access
        await loadOfferings();
        await refreshCustomerInfo();
      } catch (error) {
        console.error("Error initializing RevenueCat:", error);
      } finally {
        setIsLoading(false);
      }
    };

    setup();

    // Listen for external updates (e.g., renewals, restores)
    Purchases.addCustomerInfoUpdateListener((info) => {
      updateAccessState(info);
    });
  }, [user?.id]);

  // Reset RevenueCat when user logs out
  useEffect(() => {
    if (!user) {
      const reset = async () => {
        try {
          await resetUser();
          setIsPro(false);
          setSubscriptionTier("FREE");
          setSubscriptionStatus(null);
          setCustomerInfo(null);
          setCurrentOffering(null);
          setPackages([]);
        } catch (error: any) {
          // Handle rate limit errors gracefully
          if (error?.code === 16 && error?.info?.backendErrorCode === 7638) {
            if (__DEV__) {
              console.log("Reset already in progress, clearing local state");
            }
            setIsPro(false);
            setSubscriptionTier("FREE");
            setSubscriptionStatus(null);
            setCustomerInfo(null);
            setCurrentOffering(null);
            setPackages([]);
            return;
          }
          console.error("Error resetting RevenueCat user:", error);
        }
      };
      reset();
    }
  }, [user]);

  const handlePurchase = async (packageToBuy: PurchasesPackage) => {
    setIsLoading(true);
    try {
      const { customerInfo } = await Purchases.purchasePackage(packageToBuy);
      await updateAccessState(customerInfo);
    } catch (error: any) {
      if (!error.userCancelled) {
        console.error("Purchase error:", error);
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const restoreUserPurchases = async () => {
    setIsLoading(true);
    try {
      const info = await Purchases.restorePurchases();
      
      // Validate that restore actually found a valid purchase
      const entitlement = info.entitlements.active[ENTITLEMENTS.PRO];
      if (!entitlement || !entitlement.productIdentifier) {
        if (__DEV__) {
          console.log("Restore completed but no valid PRO entitlement found");
        }
      }
      
      await updateAccessState(info);
    } catch (error) {
      console.error("Error restoring purchases:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <RevenueCatContext.Provider
      value={{
        isLoading,
        isPro,
        subscriptionTier,
        subscriptionStatus,
        packages,
        currentOffering,
        customerInfo,
        refreshCustomerInfo,
        refreshOfferings: loadOfferings,
        handlePurchase,
        restoreUserPurchases,
      }}
    >
      {children}
    </RevenueCatContext.Provider>
  );
}

export function useRevenueCat() {
  const context = useContext(RevenueCatContext);
  if (context === undefined) {
    throw new Error("useRevenueCat must be used within a RevenueCatProvider");
  }
  return context;
}
