import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import {
  filterPackagesByTier,
  findPackageByIdentifier,
  PACKAGE_IDS,
  purchasePackage,
} from "@/services/revenuecat";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
    id: "basic",
    name: "Basic",
    monthlyPrice: 2.99,
    yearlyPrice: 29.99,
    features: [
      "30 AI recommendations per month",
      "Unlimited location searches",
      "Save unlimited favorites",
      "Basic support",
    ],
    icon: "star-outline",
    iconColor: "#4A90E2",
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: 4.99,
    yearlyPrice: 49.99,
    features: [
      "100 AI recommendations per month",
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
    subscriptionTier,
    subscriptionStatus,
    isLoading: revenueCatLoading,
  } = useRevenueCat();
  const [purchasingPackageId, setPurchasingPackageId] = useState<string | null>(
    null
  );
  const [basicPackages, setBasicPackages] = useState<PurchasesPackage[]>([]);
  const [proPackages, setProPackages] = useState<PurchasesPackage[]>([]);

  // Redirect to signin if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/signin");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    // Debug: Log all available packages (development only)
    if (__DEV__ && packages.length > 0) {
      console.log(
        "📦 Available RevenueCat packages:",
        packages.map((p) => ({
          identifier: p.identifier,
          productId: p.product.identifier,
          price: p.product.priceString,
        }))
      );
    } else if (packages.length === 0) {
      console.warn(
        "⚠️ No packages available from RevenueCat. Check offering configuration."
      );
    }

    // Filter packages by tier for yearly
    const basic = filterPackagesByTier(packages, "basic").filter((pkg) =>
      pkg.identifier.toLowerCase().includes("yearly")
    );
    const pro = filterPackagesByTier(packages, "pro").filter((pkg) =>
      pkg.identifier.toLowerCase().includes("yearly")
    );
    setBasicPackages(basic);
    setProPackages(pro);
  }, [packages]);

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#4A90E2" />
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
      console.warn("Navigation error:", error);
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

    // Check if this is the current plan (same tier AND same billing period)
    const currentProductId =
      subscriptionStatus?.productIdentifier?.toLowerCase() || "";
    const isCurrentPlan =
      subscriptionStatus?.tier === plan.id.toUpperCase() &&
      currentProductId.includes("yearly");

    if (isCurrentPlan) {
      return; // Don't allow subscribing to current plan
    }

    // Check for billing period switch (monthly ↔ yearly, same tier)
    const isSwitchingToYearly =
      subscriptionStatus?.tier === plan.id.toUpperCase() &&
      currentProductId.includes("monthly");
    const isSwitchingToMonthly =
      subscriptionStatus?.tier === plan.id.toUpperCase() &&
      currentProductId.includes("yearly");

    // Show upgrade/downgrade confirmation (tier change)
    const isUpgrade = subscriptionStatus?.tier === "BASIC" && plan.id === "pro";
    const isDowngrade =
      subscriptionStatus?.tier === "PRO" && plan.id === "basic";

    if (isSwitchingToYearly) {
      // Switching from monthly to yearly (same tier)
      const savings = plan.monthlyPrice * 12 - plan.yearlyPrice;
      Alert.alert(
        "Switch to Yearly Billing?",
        `Switch to yearly billing and save $${savings.toFixed(
          2
        )} per year? You'll be billed $${plan.yearlyPrice.toFixed(
          2
        )} today, and your current monthly subscription will be cancelled.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Switch to Yearly",
            onPress: () => proceedWithPurchase(plan),
          },
        ]
      );
      return;
    }

    if (isSwitchingToMonthly) {
      // Switching from yearly to monthly (same tier)
      Alert.alert(
        "Switch to Monthly Billing?",
        `Switch to monthly billing at $${plan.monthlyPrice.toFixed(
          2
        )}/month? Your yearly subscription will be cancelled and you'll be billed monthly going forward.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Switch to Monthly",
            onPress: () => proceedWithPurchase(plan),
          },
        ]
      );
      return;
    }

    if (isUpgrade || isDowngrade) {
      const action = isUpgrade ? "upgrade" : "downgrade";
      const message = isUpgrade
        ? "Upgrade to Pro? You'll get immediate access to 100 requests/month. Billing will be prorated."
        : "Switch to Basic? You'll have 30 requests/month. Changes take effect at your next billing cycle.";

      Alert.alert(
        `${action.charAt(0).toUpperCase() + action.slice(1)} to ${plan.name}`,
        message,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Continue",
            onPress: () => proceedWithPurchase(plan),
          },
        ]
      );
      return;
    }

    // For new subscriptions (no current plan), proceed directly
    proceedWithPurchase(plan);
  };

  const proceedWithPurchase = async (plan: Plan) => {
    if (!user) {
      return;
    }

    // Debug: Log available packages (development only)
    if (__DEV__) {
      console.log(
        "Available packages:",
        packages.map((p) => p.identifier)
      );
      console.log("Looking for plan:", plan.id);
    }

    // Find matching package by exact identifier first
    const packageId =
      plan.id === "basic" ? PACKAGE_IDS.BASIC_YEARLY : PACKAGE_IDS.PRO_YEARLY;

    let matchingPackage = findPackageByIdentifier(packages, packageId);

    // Fallback: Try fuzzy matching if exact match fails
    if (!matchingPackage) {
      if (__DEV__) {
        console.log("Exact match failed, trying fuzzy match for:", packageId);
      }
      matchingPackage = packages.find((pkg) => {
        const identifier = pkg.identifier.toLowerCase();
        const planMatch = identifier.includes(plan.id.toLowerCase());
        const yearlyMatch =
          identifier.includes("yearly") || identifier.includes("year");
        return planMatch && yearlyMatch;
      });
    }

    // Another fallback: Try matching by plan name in identifier
    if (!matchingPackage) {
      if (__DEV__) {
        console.log("Fuzzy match failed, trying plan name match");
      }
      matchingPackage = packages.find((pkg) => {
        const identifier = pkg.identifier.toLowerCase();
        return (
          ((plan.id === "basic" && identifier.includes("basic")) ||
            (plan.id === "pro" && identifier.includes("pro"))) &&
          (identifier.includes("yearly") || identifier.includes("year"))
        );
      });
    }

    if (!matchingPackage) {
      console.error(
        "No matching package found. Available packages:",
        packages.map((p) => ({
          id: p.identifier,
          productId: p.product.identifier,
        }))
      );
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Alert.alert(
        "Package Not Available",
        `The subscription package is not available. Please check RevenueCat configuration.\n\nLooking for: ${packageId}\nAvailable: ${
          packages.map((p) => p.identifier).join(", ") || "none"
        }`,
        [{ text: "OK" }]
      );
      return;
    }

    if (__DEV__) {
      console.log("Found matching package:", matchingPackage.identifier);
    }

    try {
      setPurchasingPackageId(matchingPackage.identifier);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Purchase the package
      await purchasePackage(matchingPackage);

      // Refresh customer info
      await refreshCustomerInfo();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Success!",
        `You've successfully subscribed to ${plan.name}!`,
        [
          {
            text: "OK",
            onPress: () => {
              router.back();
            },
          },
        ]
      );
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
    const packageId =
      plan.id === "basic" ? PACKAGE_IDS.BASIC_YEARLY : PACKAGE_IDS.PRO_YEARLY;

    const matchingPackage = findPackageByIdentifier(packages, packageId);

    if (matchingPackage) {
      return matchingPackage.product.priceString;
    }

    // Fallback to hardcoded price
    return `$${plan.yearlyPrice.toFixed(2)}`;
  };

  const getCurrentPlanDisplay = (): string => {
    if (!subscriptionStatus || subscriptionStatus.tier === "FREE") {
      return "Free - 3 reqs/mo";
    }
    const tierName = subscriptionStatus.tier === "PRO" ? "Pro" : "Basic";
    return `${tierName} - ${subscriptionStatus.requestsPerMonth} reqs/mo`;
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View
        className="bg-white border-b border-gray-100 px-4"
        style={{ paddingTop: Math.max(insets.top, 8) }}
      >
        <View className="flex-row items-center justify-center py-4">
          <TouchableOpacity
            onPress={handleBack}
            className="absolute left-0 p-2 -ml-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#000000" />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-black">
            Yearly Subscription Plans
          </Text>
        </View>
      </View>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Billing Period Toggle */}
        <View className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
          <Text className="text-sm text-gray-500 mb-3 text-center">
            Billing Period
          </Text>
          <View className="flex-row bg-gray-100 rounded-xl p-1">
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleViewMonthly();
              }}
              className="flex-1 py-2 rounded-lg bg-transparent"
            >
              <Text className="text-center font-semibold text-gray-600">
                Monthly
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // Already on yearly screen, no navigation needed
              }}
              className="flex-1 py-2 rounded-lg bg-white shadow-sm"
            >
              <View className="flex-row items-center justify-center">
                <Text className="text-center font-semibold text-tab-active">
                  Yearly
                </Text>
                <View className="ml-1 bg-primary-orange px-1.5 py-0.5 rounded">
                  <Text className="text-xs text-white font-semibold">
                    Save 17%
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Free Tier Info */}
        {subscriptionTier === "FREE" && (
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
            <View className="flex-row items-center mb-2">
              <View className="w-10 h-10 rounded-full items-center justify-center mr-3 bg-gray-100">
                <Ionicons name="gift-outline" size={20} color="#666666" />
              </View>
              <Text className="text-lg font-semibold text-gray-900">
                Free Tier
              </Text>
            </View>
            <Text className="text-sm text-gray-600 mb-3">
              Start with our free tier and upgrade anytime:
            </Text>
            <View className="flex-row items-start mb-2">
              <Ionicons
                name="checkmark-circle"
                size={18}
                color="#666666"
                style={{ marginRight: 8 }}
              />
              <Text className="text-sm text-gray-600 flex-1">
                3 AI recommendations per month
              </Text>
            </View>
            <View className="flex-row items-start mb-2">
              <Ionicons
                name="checkmark-circle"
                size={18}
                color="#666666"
                style={{ marginRight: 8 }}
              />
              <Text className="text-sm text-gray-600 flex-1">
                Basic location search
              </Text>
            </View>
            <View className="flex-row items-start">
              <Ionicons
                name="checkmark-circle"
                size={18}
                color="#666666"
                style={{ marginRight: 8 }}
              />
              <Text className="text-sm text-gray-600 flex-1">
                Save up to 10 favorites
              </Text>
            </View>
          </View>
        )}

        {/* Plans */}
        {plans.map((plan) => {
          const monthlyEquivalent = plan.yearlyPrice / 12;
          const savings = Math.round(
            ((plan.monthlyPrice * 12 - plan.yearlyPrice) /
              (plan.monthlyPrice * 12)) *
              100
          );
          const totalSavings = plan.monthlyPrice * 12 - plan.yearlyPrice;
          const currentProductId =
            subscriptionStatus?.productIdentifier?.toLowerCase() || "";
          const isCurrentPlan =
            subscriptionStatus?.tier === plan.id.toUpperCase() &&
            currentProductId.includes("yearly");
          const isUpgrade =
            subscriptionStatus?.tier === "BASIC" && plan.id === "pro";
          const isDowngrade =
            subscriptionStatus?.tier === "PRO" && plan.id === "basic";
          const isSwitchingFromMonthly =
            subscriptionStatus?.tier === plan.id.toUpperCase() &&
            currentProductId.includes("monthly");

          return (
            <View
              key={plan.id}
              className="bg-white rounded-2xl shadow-sm border-2 mb-4 overflow-hidden"
              style={{
                borderColor: isCurrentPlan ? "#FF6B35" : "#E5E7EB",
              }}
            >
              {isCurrentPlan && (
                <View className="bg-primary-orange py-2 px-4">
                  <Text className="text-center text-white text-sm font-semibold">
                    Current Plan
                  </Text>
                </View>
              )}
              <View className="p-6">
                <View className="flex-row items-center mb-4">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${plan.iconColor}20` }}
                  >
                    <Ionicons
                      name={plan.icon}
                      size={24}
                      color={plan.iconColor}
                    />
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center">
                      <Text className="text-xl font-bold text-gray-900">
                        {plan.name}
                      </Text>
                      {isUpgrade && (
                        <View className="ml-2 bg-green-100 px-2 py-0.5 rounded">
                          <Text className="text-xs text-green-700 font-semibold">
                            Upgrade
                          </Text>
                        </View>
                      )}
                      {isDowngrade && (
                        <View className="ml-2 bg-gray-100 px-2 py-0.5 rounded">
                          <Text className="text-xs text-gray-700 font-semibold">
                            Downgrade
                          </Text>
                        </View>
                      )}
                    </View>
                    <View className="mt-1">
                      <View className="flex-row items-baseline flex-wrap">
                        <Text className="text-2xl font-bold text-gray-900">
                          {getPackagePrice(plan)}
                        </Text>
                        <Text className="text-sm text-gray-500 ml-1">
                          /year
                        </Text>
                        {savings > 0 && (
                          <View className="ml-2 bg-green-100 px-2 py-0.5 rounded">
                            <Text className="text-xs text-green-700 font-semibold">
                              Save {savings}%
                            </Text>
                          </View>
                        )}
                      </View>
                      <View className="mt-1">
                        <Text className="text-xs text-gray-500">
                          ${monthlyEquivalent.toFixed(2)}/month billed annually
                        </Text>
                        {totalSavings > 0 && (
                          <Text className="text-xs text-green-600 font-semibold mt-0.5">
                            Save ${totalSavings.toFixed(2)} per year
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                </View>

                <View className="mb-6">
                  {plan.features.map((feature, featureIndex) => (
                    <View
                      key={featureIndex}
                      className="flex-row items-start mb-3"
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={plan.iconColor}
                        style={{ marginRight: 8 }}
                      />
                      <Text className="text-sm text-gray-700 flex-1">
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>

                <TouchableOpacity
                  onPress={() => handleSubscribe(plan)}
                  className={`py-4 rounded-xl flex-row items-center justify-center ${
                    isCurrentPlan
                      ? "bg-gray-300"
                      : plan.popular
                      ? "bg-primary-orange"
                      : "bg-tab-active"
                  }`}
                  activeOpacity={0.8}
                  disabled={
                    isCurrentPlan ||
                    purchasingPackageId !== null ||
                    revenueCatLoading
                  }
                >
                  {purchasingPackageId !== null ? (
                    <>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                      <Text className="text-center text-white font-semibold text-base ml-2">
                        Processing...
                      </Text>
                    </>
                  ) : isCurrentPlan ? (
                    <Text className="text-center text-gray-600 font-semibold text-base">
                      Current Plan
                    </Text>
                  ) : isSwitchingFromMonthly ? (
                    <Text className="text-center text-white font-semibold text-base">
                      Switch to Yearly
                    </Text>
                  ) : isUpgrade ? (
                    <Text className="text-center text-white font-semibold text-base">
                      Upgrade to {plan.name}
                    </Text>
                  ) : isDowngrade ? (
                    <Text className="text-center text-white font-semibold text-base">
                      Switch to {plan.name}
                    </Text>
                  ) : (
                    <Text className="text-center text-white font-semibold text-base">
                      Subscribe to {plan.name}
                    </Text>
                  )}
                </TouchableOpacity>

                {isUpgrade && (
                  <Text className="text-xs text-gray-500 text-center mt-2">
                    Upgrade takes effect immediately. Billing is prorated.
                  </Text>
                )}
                {isDowngrade && (
                  <Text className="text-xs text-gray-500 text-center mt-2">
                    Downgrade takes effect at next billing cycle.
                  </Text>
                )}
                {isSwitchingFromMonthly && (
                  <Text className="text-xs text-green-600 font-semibold text-center mt-2">
                    Save ${totalSavings.toFixed(2)} per year by switching to
                    yearly!
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
