import { useAuth } from "@/contexts/AuthContext";
import {
  disconnectIAP,
  finishTransaction,
  initializeIAP,
  PRODUCT_IDS,
  purchaseSubscription,
  setupPurchaseListener,
  verifyReceipt,
} from "@/services/iap";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  monthlyProductId: string;
  yearlyProductId: string;
  features: string[];
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: "basic",
    name: "Basic",
    monthlyPrice: 4.99,
    yearlyPrice: 49.99,
    monthlyProductId: PRODUCT_IDS.basic_monthly,
    yearlyProductId: PRODUCT_IDS.basic_yearly,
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
    monthlyPrice: 9.99,
    yearlyPrice: 99.99,
    monthlyProductId: PRODUCT_IDS.pro_monthly,
    yearlyProductId: PRODUCT_IDS.pro_yearly,
    features: [
      "100 AI recommendations per month",
      "Unlimited location searches",
      "Save unlimited favorites",
      "Priority support",
      "Export recommendations",
    ],
    icon: "diamond-outline",
    iconColor: "#FFB347",
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    monthlyPrice: 19.99,
    yearlyPrice: 199.99,
    monthlyProductId: PRODUCT_IDS.premium_monthly,
    yearlyProductId: PRODUCT_IDS.premium_yearly,
    features: [
      "Unlimited AI recommendations",
      "Unlimited location searches",
      "Save unlimited favorites",
      "Priority support",
      "Export recommendations",
      "Advanced filters",
      "Multi-city planning",
    ],
    icon: "trophy-outline",
    iconColor: "#9B59B6",
  },
];

export default function Subscription() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">(
    "monthly"
  );
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [iapInitialized, setIapInitialized] = useState(false);
  const currentPurchaseRef = useRef<{
    planId: string;
    productId: string;
  } | null>(null);

  // Initialize IAP on mount
  useEffect(() => {
    const initIAP = async () => {
      // Set up purchase listener first
      setupPurchaseListener(async ({ success, purchase, error }) => {
        if (success && purchase && currentPurchaseRef.current) {
          try {
            // Verify receipt with backend
            await verifyReceipt(purchase, user?.id || "");
            // Finish transaction
            await finishTransaction(purchase, false);

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert(
              "Success",
              `Successfully subscribed to ${currentPurchaseRef.current.planId} plan!`,
              [
                {
                  text: "OK",
                  onPress: () => {
                    setIsLoading(null);
                    currentPurchaseRef.current = null;
                    if (navigation.canGoBack()) {
                      navigation.goBack();
                    }
                  },
                },
              ]
            );
          } catch (verifyError: any) {
            console.error("Receipt verification failed:", verifyError);
            Alert.alert(
              "Verification Error",
              "Purchase completed but verification failed. Please contact support."
            );
            setIsLoading(null);
            currentPurchaseRef.current = null;
          }
        } else if (error) {
          if (error.includes("canceled")) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("Purchase Failed", error);
          }
          setIsLoading(null);
          currentPurchaseRef.current = null;
        }
      });

      const connected = await initializeIAP();
      setIapInitialized(connected);
      if (!connected) {
        Alert.alert(
          "Warning",
          "Unable to connect to App Store. Please check your connection and try again."
        );
      }
    };

    if (user) {
      initIAP();
    }

    return () => {
      disconnectIAP();
    };
  }, [user]);

  const handleBack = () => {
    try {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (error) {
      console.warn("Navigation error:", error);
    }
  };

  const handleSubscribe = async (plan: Plan) => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to subscribe");
      return;
    }

    if (!iapInitialized) {
      Alert.alert(
        "Not Ready",
        "Please wait while we connect to the App Store..."
      );
      return;
    }

    const productId =
      billingPeriod === "monthly"
        ? plan.monthlyProductId
        : plan.yearlyProductId;

    if (!productId) {
      Alert.alert(
        "Configuration Error",
        "Product ID not configured. Please check your setup."
      );
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(plan.id);
    currentPurchaseRef.current = { planId: plan.name, productId };

    try {
      // Initiate purchase - result will come through purchase listener
      await purchaseSubscription(productId, user.id);
      // Don't set isLoading to null here - purchase listener will handle it
    } catch (error: any) {
      console.error("Subscription error:", error);
      Alert.alert(
        "Error",
        error.message || "Failed to process purchase. Please try again."
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setIsLoading(null);
      currentPurchaseRef.current = null;
    }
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
            Subscription Plans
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
                setBillingPeriod("monthly");
              }}
              className={`flex-1 py-2 rounded-lg ${
                billingPeriod === "monthly"
                  ? "bg-white shadow-sm"
                  : "bg-transparent"
              }`}
            >
              <Text
                className={`text-center font-semibold ${
                  billingPeriod === "monthly"
                    ? "text-tab-active"
                    : "text-gray-600"
                }`}
              >
                Monthly
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setBillingPeriod("yearly");
              }}
              className={`flex-1 py-2 rounded-lg ${
                billingPeriod === "yearly"
                  ? "bg-white shadow-sm"
                  : "bg-transparent"
              }`}
            >
              <View className="flex-row items-center justify-center">
                <Text
                  className={`text-center font-semibold ${
                    billingPeriod === "yearly"
                      ? "text-tab-active"
                      : "text-gray-600"
                  }`}
                >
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
              style={{ marginTop: 2, marginRight: 8 }}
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
              style={{ marginTop: 2, marginRight: 8 }}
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
              style={{ marginTop: 2, marginRight: 8 }}
            />
            <Text className="text-sm text-gray-600 flex-1">
              Save up to 10 favorites
            </Text>
          </View>
        </View>

        {/* Plans */}
        {plans.map((plan, index) => {
          const price =
            billingPeriod === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
          const period = billingPeriod === "monthly" ? "month" : "year";
          const monthlyEquivalent =
            billingPeriod === "yearly" ? plan.yearlyPrice / 12 : null;
          const savings =
            billingPeriod === "yearly"
              ? Math.round(
                  ((plan.monthlyPrice * 12 - plan.yearlyPrice) /
                    (plan.monthlyPrice * 12)) *
                    100
                )
              : 0;
          const totalSavings =
            billingPeriod === "yearly"
              ? plan.monthlyPrice * 12 - plan.yearlyPrice
              : 0;

          return (
            <View
              key={plan.id}
              className="bg-white rounded-2xl shadow-sm border-2 mb-4 overflow-hidden"
              style={{ borderColor: plan.iconColor }}
            >
              {plan.popular && (
                <View className="bg-primary-orange py-1.5">
                  <Text className="text-center text-white text-sm font-semibold">
                    Most Popular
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
                    <Text className="text-xl font-bold text-gray-900">
                      {plan.name}
                    </Text>
                    <View className="mt-1">
                      <View className="flex-row items-baseline flex-wrap">
                        <Text className="text-2xl font-bold text-gray-900">
                          ${price.toFixed(2)}
                        </Text>
                        <Text className="text-sm text-gray-500 ml-1">
                          /{period}
                        </Text>
                        {savings > 0 && (
                          <View className="ml-2 bg-green-100 px-2 py-0.5 rounded">
                            <Text className="text-xs text-green-700 font-semibold">
                              Save {savings}%
                            </Text>
                          </View>
                        )}
                      </View>
                      {billingPeriod === "yearly" && monthlyEquivalent && (
                        <View className="mt-1">
                          <Text className="text-xs text-gray-500">
                            ${monthlyEquivalent.toFixed(2)}/month billed
                            annually
                          </Text>
                          {totalSavings > 0 && (
                            <Text className="text-xs text-green-600 font-semibold mt-0.5">
                              Save ${totalSavings.toFixed(2)} per year
                            </Text>
                          )}
                        </View>
                      )}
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
                        style={{ marginTop: 2, marginRight: 8 }}
                      />
                      <Text className="text-sm text-gray-700 flex-1">
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>

                <TouchableOpacity
                  onPress={() => handleSubscribe(plan)}
                  disabled={isLoading === plan.id}
                  className={`py-4 rounded-xl ${
                    plan.popular ? "bg-primary-orange" : "bg-tab-active"
                  } ${isLoading === plan.id ? "opacity-50" : ""}`}
                  activeOpacity={0.8}
                >
                  {isLoading === plan.id ? (
                    <View className="flex-row items-center justify-center">
                      <ActivityIndicator size="small" color="#FFFFFF" />
                      <Text className="text-center text-white font-semibold text-base ml-2">
                        Processing...
                      </Text>
                    </View>
                  ) : (
                    <Text className="text-center text-white font-semibold text-base">
                      Subscribe to {plan.name}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
