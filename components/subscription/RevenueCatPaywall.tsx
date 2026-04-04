import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { PACKAGE_IDS } from "@/services/revenuecat";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface RevenueCatPaywallProps {
  visible: boolean;
  onClose: () => void;
  onPurchaseComplete?: () => void;
}

interface PurchaseButtonProps {
  pkg: PurchasesPackage | undefined;
  currentPlan: boolean;
  onPress: (pkg: PurchasesPackage) => Promise<void>;
  label: string;
  isPurchasing: boolean;
  isLoading: boolean;
}

function PurchaseButton({
  pkg,
  currentPlan,
  onPress,
  label,
  isPurchasing,
  isLoading,
}: PurchaseButtonProps) {
  if (!pkg) return null;

  const isDisabled = currentPlan || isPurchasing || isLoading;

  return (
    <TouchableOpacity
      onPress={() => onPress(pkg)}
      disabled={isDisabled}
      className={`rounded-xl py-4 px-6 mb-3 ${
        isDisabled
          ? "bg-gray-300"
          : "bg-tab-active active:opacity-80"
      }`}
      activeOpacity={0.8}
    >
      {isPurchasing || isLoading ? (
        <View className="flex-row items-center justify-center">
          <ActivityIndicator size="small" color="#FFFFFF" />
          <Text className="text-white font-semibold text-base ml-2">
            Processing...
          </Text>
        </View>
      ) : (
        <Text
          className={`font-semibold text-base text-center ${
            isDisabled ? "text-gray-600" : "text-white"
          }`}
        >
          {label} - {pkg.product.priceString}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function RevenueCatPaywall({
  visible,
  onClose,
  onPurchaseComplete,
}: RevenueCatPaywallProps) {
  const insets = useSafeAreaInsets();
  const {
    packages,
    isPro,
    handlePurchase,
    restoreUserPurchases,
    isLoading,
  } = useRevenueCat();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  // Helper to find package by identifier patterns
  const getPackage = (
    patterns: string[]
  ): PurchasesPackage | undefined => {
    return packages.find((pkg) => {
      const pkgId = pkg.identifier.toLowerCase();
      return patterns.some(
        (pattern) =>
          pkgId === pattern.toLowerCase() ||
          pkgId.includes(pattern.toLowerCase())
      );
    });
  };

  // Helper to check if package is monthly or yearly
  const isMonthlyPackage = (pkg: PurchasesPackage): boolean => {
    const id = pkg.identifier.toLowerCase();
    return (
      id.includes("monthly") ||
      id.includes("month") ||
      (!id.includes("yearly") && !id.includes("year") && !id.includes("annual"))
    );
  };

  // Helper to check if package is pro tier
  const isProPackage = (pkg: PurchasesPackage): boolean => {
    const id = pkg.identifier.toLowerCase();
    return (
      id.includes("pro") ||
      id.includes(PACKAGE_IDS.PRO_MONTHLY.toLowerCase()) ||
      id.includes(PACKAGE_IDS.PRO_YEARLY.toLowerCase())
    );
  };

  // Find PRO packages by period - try multiple identifier patterns
  let proMonthly = getPackage([
    "pro_monthly",
    PACKAGE_IDS.PRO_MONTHLY,
    "vibegen_pro_monthly",
    "$rc_monthly",
  ]);
  let proYearly = getPackage([
    "pro_yearly",
    PACKAGE_IDS.PRO_YEARLY,
    "vibegen_pro_yearly",
    "$rc_annual",
  ]);

  // Fallback: if packages not found by identifier, try to find from PRO packages
  if (!proMonthly || !proYearly) {
    const proPackages = packages.filter(isProPackage);

    if (!proMonthly && proPackages.length > 0) {
      proMonthly = proPackages.find(isMonthlyPackage);
    }

    if (!proYearly && proPackages.length > 0) {
      proYearly = proPackages.find((pkg) => !isMonthlyPackage(pkg));
    }
  }

  const handlePurchaseClick = async (packageToPurchase: PurchasesPackage) => {
    try {
      setIsPurchasing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      await handlePurchase(packageToPurchase);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success!", "Your subscription is now active.", [
        {
          text: "OK",
          onPress: () => {
            onPurchaseComplete?.();
            onClose();
          },
        },
      ]);
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      if (error.userCancelled || error.message === "Purchase cancelled by user") {
        return;
      }

      Alert.alert(
        "Purchase Failed",
        error.message || "An error occurred during purchase. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleRestore = async () => {
    try {
      setIsRestoring(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      await restoreUserPurchases();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Restored", "Your purchases have been restored.");
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Error",
        error.message || "Failed to restore purchases. Please try again."
      );
    } finally {
      setIsRestoring(false);
    }
  };

  if (isLoading && packages.length === 0) {
    return (
      <Modal visible={visible} animationType="slide" transparent>
        <View className="flex-1 bg-black/50" style={{ paddingTop: insets.top }}>
          <View className="flex-1 bg-white rounded-t-3xl mt-auto">
            <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
              <Text className="text-xl font-bold text-gray-900">
                Subscription Plans
              </Text>
              <TouchableOpacity
                onPress={onClose}
                className="p-2"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={24} color="#000000" />
              </TouchableOpacity>
            </View>
            <View className="flex-1 items-center justify-center p-8">
              <ActivityIndicator size="large" color="#4A90E2" />
              <Text className="text-gray-600 mt-4 text-center">
                Loading subscription plans...
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50" style={{ paddingTop: insets.top }}>
        <View className="flex-1 bg-white rounded-t-3xl mt-auto">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              Choose Your Plan
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="p-2"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              disabled={isPurchasing || isRestoring}
            >
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 20 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Current Status Indicator */}
            <View className="mb-6 p-4 bg-gray-100 rounded-xl">
              <Text className="text-center font-semibold text-base text-gray-900">
                Current Status:{" "}
                {isPro ? "PRO User 🌟" : "Free User"}
              </Text>
            </View>

            {/* PRO TIER SECTION */}
            <View className="mb-6 border border-gray-300 rounded-2xl p-5 bg-white">
              <View className="mb-3">
                <Text className="text-2xl font-bold text-gray-900 mb-1">
                  PRO (Best Value)
                </Text>
                <Text className="text-gray-600 text-base">
                  Unlimited AI recommendations and all premium features
                </Text>
              </View>

              <PurchaseButton
                pkg={proMonthly}
                currentPlan={isPro}
                onPress={handlePurchaseClick}
                label="Pro Monthly"
                isPurchasing={isPurchasing}
                isLoading={isLoading}
              />
              <PurchaseButton
                pkg={proYearly}
                currentPlan={isPro}
                onPress={handlePurchaseClick}
                label="Pro Yearly (Save 16%)"
                isPurchasing={isPurchasing}
                isLoading={isLoading}
              />
            </View>

            {/* Restore Purchases Button */}
            <TouchableOpacity
              onPress={handleRestore}
              disabled={isRestoring || isLoading}
              className="py-4 px-6 items-center mb-4"
              activeOpacity={0.7}
            >
              {isRestoring ? (
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="#4A90E2" />
                  <Text className="text-tab-active font-semibold text-base ml-2">
                    Restoring...
                  </Text>
                </View>
              ) : (
                <Text className="text-tab-active font-semibold text-base">
                  Restore Purchases
                </Text>
              )}
            </TouchableOpacity>

            {/* Terms Text */}
            <Text className="text-xs text-gray-500 text-center mb-4">
              Subscriptions automatically renew unless cancelled at least 24
              hours before the end of the current period.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
