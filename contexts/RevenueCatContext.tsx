import { useAuth } from "@/contexts/AuthContext";
import {
  ENTITLEMENT_ID,
  getCustomerInfo,
  getOfferings,
  getSubscriptionStatus,
  hasActiveEntitlement,
  identifyUser,
  initializeRevenueCat,
  resetUser,
  restorePurchases,
  SubscriptionStatus,
} from "@/services/revenuecat";
import { createContext, useContext, useEffect, useState } from "react";
import {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";

interface RevenueCatContextType {
  // State
  isLoading: boolean;
  isPro: boolean;
  subscriptionStatus: SubscriptionStatus | null;
  customerInfo: CustomerInfo | null;
  currentOffering: PurchasesOffering | null;
  packages: PurchasesPackage[];

  // Actions
  refreshCustomerInfo: () => Promise<void>;
  refreshOfferings: () => Promise<void>;
  restoreUserPurchases: () => Promise<void>;
  checkEntitlement: () => Promise<void>;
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
  const [subscriptionStatus, setSubscriptionStatus] =
    useState<SubscriptionStatus | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [currentOffering, setCurrentOffering] =
    useState<PurchasesOffering | null>(null);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);

  // Initialize RevenueCat when user changes
  useEffect(() => {
    const initialize = async () => {
      try {
        setIsLoading(true);

        if (user?.id) {
          // Initialize with user ID
          await initializeRevenueCat(user.id);
          await identifyUser(user.id);
        } else {
          // Initialize without user ID (anonymous)
          await initializeRevenueCat();
        }

        // Load initial data
        await refreshCustomerInfo();
        await refreshOfferings();
      } catch (error) {
        console.error("Error initializing RevenueCat:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, [user?.id]);

  // Reset RevenueCat when user logs out
  useEffect(() => {
    if (!user) {
      const reset = async () => {
        try {
          await resetUser();
          setCustomerInfo(null);
          setSubscriptionStatus(null);
          setIsPro(false);
        } catch (error: any) {
          // Handle rate limit errors gracefully - they're not critical
          if (error?.code === 16 && error?.info?.backendErrorCode === 7638) {
            console.log("Reset already in progress, clearing local state");
            setCustomerInfo(null);
            setSubscriptionStatus(null);
            setIsPro(false);
            return;
          }
          console.error("Error resetting RevenueCat user:", error);
        }
      };
      reset();
    }
  }, [user]);

  const refreshCustomerInfo = async () => {
    try {
      const info = await getCustomerInfo();
      setCustomerInfo(info);

      // Check entitlement
      const hasPro = await hasActiveEntitlement(ENTITLEMENT_ID);
      setIsPro(hasPro);

      // Get subscription status
      const status = await getSubscriptionStatus();
      setSubscriptionStatus(status);
    } catch (error) {
      console.error("Error refreshing customer info:", error);
    }
  };

  const refreshOfferings = async () => {
    try {
      const offering = await getOfferings();
      setCurrentOffering(offering);

      if (offering) {
        setPackages(offering.availablePackages);
      } else {
        setPackages([]);
      }
    } catch (error) {
      console.error("Error refreshing offerings:", error);
    }
  };

  const restoreUserPurchases = async () => {
    try {
      setIsLoading(true);
      const info = await restorePurchases();
      setCustomerInfo(info);
      await refreshCustomerInfo();
    } catch (error) {
      console.error("Error restoring purchases:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const checkEntitlement = async () => {
    try {
      const hasPro = await hasActiveEntitlement(ENTITLEMENT_ID);
      setIsPro(hasPro);
      await refreshCustomerInfo();
    } catch (error) {
      console.error("Error checking entitlement:", error);
    }
  };

  return (
    <RevenueCatContext.Provider
      value={{
        isLoading,
        isPro,
        subscriptionStatus,
        customerInfo,
        currentOffering,
        packages,
        refreshCustomerInfo,
        refreshOfferings,
        restoreUserPurchases,
        checkEntitlement,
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
