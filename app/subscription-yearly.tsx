import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import {
  findPackageByIdentifier,
  PACKAGE_IDS,
} from "@/services/revenuecat";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TERMS_OF_SERVICE_URL =
  "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"; // Apple's Standard End User License Agreement

const PRIVACY_POLICY_URL =
  Constants.expoConfig?.extra?.privacyPolicyUrl ||
  "https://gogoapp-max.github.io/VibeGen-terms/privacy-policy.html";

interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: 2.99,
    yearlyPrice: 29.99,
    features: [
      "Unlimited AI recommendations",
      "Unlimited location searches",
      "Save unlimited favorites",
      "Priority support",
      "Share recommendations",
    ],
    icon: "diamond-outline",
    iconColor: "#FFB347",
    popular: true,
  },
];

export default function SubscriptionYearly() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isLoading: authLoading } = useAuth();
  const {
    packages,
    refreshCustomerInfo,
    refreshOfferings,
    subscriptionTier,
    isLoading: revenueCatLoading,
    handlePurchase,
  } = useRevenueCat();
  const [purchasingPackageId, setPurchasingPackageId] = useState<string | null>(
    null
  );

  // Redirect to signin if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/signin");
    }
  }, [user, authLoading, router]);

  // Re-fetch offerings on mount if packages didn't load at startup
  useEffect(() => {
    if (!revenueCatLoading && packages.length === 0) {
      refreshOfferings();
    }
  }, [revenueCatLoading]);

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-dategen-bg">
        <ActivityIndicator size="large" color="#E8739A" />
      </View>
    );
  }

  // Redirect if not authenticated
  if (!user) {
    return <Redirect href="/signin" />;
  }

  const handleBack = () => {
    try {
      router.back();
    } catch (error) {
      if (__DEV__) {
        console.warn("Navigation error:", error);
      }
    }
  };

  const handleViewMonthly = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace("/subscription");
  };

  const handleSubscribe = async (plan: Plan) => {
    if (!user) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Alert.alert("Sign In Required", "Please sign in to subscribe");
      return;
    }

    // Proceed directly with purchase
    proceedWithPurchase(plan);
  };

  const proceedWithPurchase = async (plan: Plan) => {
    if (!user) {
      return;
    }

    // Find yearly PRO package — try exact ID first
    let matchingPackage = findPackageByIdentifier(packages, PACKAGE_IDS.PRO_YEARLY);

    // Fallback 1: any package with "yearly", "year", or "annual" in the identifier
    if (!matchingPackage) {
      matchingPackage = packages.find((pkg) => {
        const id = pkg.identifier.toLowerCase();
        return (
          id.includes("yearly") ||
          id.includes("annual") ||
          id.includes("year") ||
          id === "$rc_annual"
        );
      });
    }

    // Fallback 2: use RevenueCat's standard annual package type
    if (!matchingPackage) {
      matchingPackage = packages.find(
        (pkg) => pkg.packageType === "ANNUAL" || (pkg as any).packageType === "annual",
      );
    }

    if (!matchingPackage) {
      // Attempt one more offerings refresh before giving up
      await refreshOfferings();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Alert.alert(
        "Package Not Available",
        "Could not load subscription packages. Please check your connection and try again.",
        [{ text: "OK" }],
      );
      return;
    }

    try {
      setPurchasingPackageId(matchingPackage.identifier);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Purchase the package - RevenueCat handles subscription switching automatically
      // Use context's handlePurchase which updates the state immediately with purchase response
      await handlePurchase(matchingPackage);
      
      // Wait a moment for RevenueCat to sync, then refresh to ensure UI is fully updated
      await new Promise((resolve) => setTimeout(resolve, 500));
      await refreshCustomerInfo();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      if (error.message === "Purchase cancelled by user") {
        // User cancelled, don't show error
        return;
      }

      Alert.alert(
        "Purchase Failed",
        error.message || "An error occurred during purchase. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setPurchasingPackageId(null);
    }
  };

  const getPackagePrice = (plan: Plan): string => {
    // Find package by exact identifier
    const packageId = PACKAGE_IDS.PRO_YEARLY;

    const matchingPackage = findPackageByIdentifier(packages, packageId);

    if (matchingPackage) {
      return matchingPackage.product.priceString;
    }

    // Fallback to hardcoded price
    return `$${plan.yearlyPrice.toFixed(2)}`;
  };

  const handleTermsOfService = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const supported = await Linking.canOpenURL(TERMS_OF_SERVICE_URL);
      if (supported) {
        await Linking.openURL(TERMS_OF_SERVICE_URL);
      } else {
        console.error("Cannot open URL:", TERMS_OF_SERVICE_URL);
      }
    } catch (error) {
      console.error("Error opening Terms of Use URL:", error);
    }
  };

  const handlePrivacyPolicy = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const supported = await Linking.canOpenURL(PRIVACY_POLICY_URL);
      if (supported) {
        await Linking.openURL(PRIVACY_POLICY_URL);
      } else {
        console.error("Cannot open URL:", PRIVACY_POLICY_URL);
      }
    } catch (error) {
      console.error("Error opening Privacy Policy URL:", error);
    }
  };


  return (
    <View className="flex-1 bg-dategen-bg">
      {/* Header */}
      <View className="bg-dategen-bg" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center px-5 py-3">
          <TouchableOpacity
            onPress={handleBack}
            className="w-9 h-9 rounded-full bg-white items-center justify-center"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.06,
              shadowRadius: 4,
              elevation: 2,
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={20} color="#1A1A2E" />
          </TouchableOpacity>
          <View className="flex-1 items-center">
            <Text className="text-base font-bold text-dategen-dark">
              DateGen Pro
            </Text>
            <Text className="text-xs text-gray-400 font-medium">
              Unlock everything
            </Text>
          </View>
          <View className="w-9" />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Billing Period Toggle */}
        <View
          className="rounded-2xl bg-white mb-4 p-1 flex-row"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              handleViewMonthly();
            }}
            className="flex-1 py-2.5 rounded-xl items-center justify-center"
          >
            <Text className="text-sm font-semibold text-gray-400">Monthly</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            className="flex-1 py-2.5 rounded-xl items-center justify-center flex-row gap-1.5 bg-dategen-dark"
          >
            <Text className="text-sm font-bold text-white">Yearly</Text>
            <View className="bg-dategen-pink px-1.5 py-0.5 rounded-full">
              <Text className="text-[10px] font-bold text-dategen-accentDark">
                Save 16%
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Free Tier Info */}
        {subscriptionTier === "FREE" && (
          <View
            className="bg-white rounded-2xl p-4 mb-4"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <View className="flex-row items-center mb-2">
              <View className="w-10 h-10 rounded-full items-center justify-center mr-3 bg-dategen-pink">
                <Ionicons name="gift-outline" size={20} color="#E8739A" />
              </View>
              <Text className="text-base font-bold text-dategen-dark">
                You're on Free
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Ionicons name="checkmark-circle" size={16} color="#E8739A" />
              <Text className="text-sm text-gray-500 flex-1">
                3 AI recommendations per month
              </Text>
            </View>
          </View>
        )}

        {/* Plan Card */}
        {plans.map((plan) => {
          const monthlyEquivalent = plan.yearlyPrice / 12;
          const savings = Math.round(
            ((plan.monthlyPrice * 12 - plan.yearlyPrice) /
              (plan.monthlyPrice * 12)) *
              100
          );
          const totalSavings = plan.monthlyPrice * 12 - plan.yearlyPrice;

          return (
            <View
              key={plan.id}
              className="bg-white rounded-2xl mb-4 overflow-hidden"
              style={{
                shadowColor: "#E8739A",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.12,
                shadowRadius: 16,
                elevation: 5,
              }}
            >
              {/* Card header strip */}
              <View className="bg-dategen-dark px-5 pt-5 pb-4">
                <View className="flex-row items-center">
                  <View className="w-11 h-11 rounded-2xl items-center justify-center mr-3 bg-dategen-pink">
                    <Ionicons name={plan.icon} size={22} color="#E8739A" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-extrabold text-white">
                      DateGen Pro
                    </Text>
                    <View className="flex-row items-baseline gap-1">
                      <Text className="text-2xl font-extrabold text-white">
                        {getPackagePrice(plan)}
                      </Text>
                      <Text className="text-sm text-white/50">/year</Text>
                    </View>
                    <Text className="text-xs text-white/50 mt-0.5">
                      ${monthlyEquivalent.toFixed(2)}/mo · billed annually
                    </Text>
                  </View>
                  {savings > 0 && (
                    <View className="bg-primary-orange rounded-full px-2.5 py-1">
                      <Text className="text-xs font-bold text-white">
                        -{savings}%
                      </Text>
                    </View>
                  )}
                </View>
                {totalSavings > 0 && (
                  <View className="mt-3 bg-dategen-pink rounded-xl px-3 py-2">
                    <Text className="text-xs font-bold text-dategen-accentDark text-center">
                      You save ${totalSavings.toFixed(2)} per year vs monthly
                    </Text>
                  </View>
                )}
              </View>

              {/* Features */}
              <View className="px-5 pt-4 pb-2">
                {plan.features.map((feature, i) => (
                  <View key={i} className="flex-row items-center gap-2.5 mb-3">
                    <Ionicons name="checkmark-circle" size={18} color="#E8739A" />
                    <Text className="text-sm text-dategen-dark flex-1">
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>

              {/* CTA */}
              <View className="px-5 pb-5">
                <TouchableOpacity
                  onPress={() => handleSubscribe(plan)}
                  activeOpacity={0.82}
                  disabled={purchasingPackageId !== null || revenueCatLoading}
                  className="rounded-2xl flex-row items-center justify-center bg-dategen-dark"
                  style={{ height: 56 }}
                >
                  {purchasingPackageId !== null ? (
                    <>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                      <Text className="text-white font-bold text-base ml-2">
                        Processing...
                      </Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="sparkles" size={18} color="#E8739A" />
                      <Text className="text-white font-bold text-base ml-2">
                        Subscribe — Yearly
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
                <Text className="text-xs text-gray-400 text-center mt-2">
                  Cancel anytime in App Store settings
                </Text>
              </View>
            </View>
          );
        })}

        {/* Legal */}
        <View className="flex-row items-center justify-center gap-3 mt-2 mb-1">
          <TouchableOpacity onPress={handleTermsOfService} activeOpacity={0.7}>
            <Text className="text-xs text-gray-400 underline">Terms of Use</Text>
          </TouchableOpacity>
          <Text className="text-xs text-gray-300">•</Text>
          <TouchableOpacity onPress={handlePrivacyPolicy} activeOpacity={0.7}>
            <Text className="text-xs text-gray-400 underline">Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
