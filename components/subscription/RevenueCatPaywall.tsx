import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { getProductInfo, purchasePackage } from "@/services/revenuecat";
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

export function RevenueCatPaywall({
  visible,
  onClose,
  onPurchaseComplete,
}: RevenueCatPaywallProps) {
  const insets = useSafeAreaInsets();
  const { currentOffering, refreshCustomerInfo } = useRevenueCat();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const handlePurchase = async (packageToPurchase: PurchasesPackage) => {
    try {
      setIsPurchasing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      await purchasePackage(packageToPurchase);
      await refreshCustomerInfo();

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

      if (error.message === "Purchase cancelled by user") {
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

  if (!currentOffering) {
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
              Upgrade to VibeGen Pro
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="p-2"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              disabled={isPurchasing}
            >
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 16 }}
          >
            <Text className="text-lg font-semibold text-gray-900 mb-4 text-center">
              Choose Your Plan
            </Text>
            {currentOffering.availablePackages.map((pkg) => {
              const productInfo = getProductInfo(pkg);
              const isMonthly =
                pkg.identifier.toLowerCase().includes("monthly") ||
                pkg.identifier.toLowerCase().includes("month");

              return (
                <TouchableOpacity
                  key={pkg.identifier}
                  onPress={() => handlePurchase(pkg)}
                  disabled={isPurchasing}
                  className="bg-white border-2 border-gray-200 rounded-2xl p-6 mb-4"
                  activeOpacity={0.7}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-xl font-bold text-gray-900">
                      {isMonthly ? "Monthly" : "Yearly"}
                    </Text>
                    <Text className="text-2xl font-bold text-tab-active">
                      {productInfo.priceString}
                    </Text>
                  </View>
                  <Text className="text-sm text-gray-600 mb-4">
                    {isMonthly ? "Billed monthly" : "Billed annually"}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handlePurchase(pkg)}
                    disabled={isPurchasing}
                    className="bg-tab-active rounded-xl py-3 px-4 flex-row items-center justify-center"
                    activeOpacity={0.8}
                  >
                    {isPurchasing ? (
                      <>
                        <ActivityIndicator size="small" color="#FFFFFF" />
                        <Text className="text-white font-semibold text-base ml-2">
                          Processing...
                        </Text>
                      </>
                    ) : (
                      <Text className="text-white font-semibold text-base">
                        Subscribe
                      </Text>
                    )}
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}
            <Text className="text-xs text-gray-500 text-center mt-4">
              Subscriptions automatically renew unless cancelled at least 24
              hours before the end of the current period.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
