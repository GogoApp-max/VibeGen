import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsItem } from "@/components/settings/SettingsItem";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { RevenueCatPaywall } from "@/components/subscription/RevenueCatPaywall";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { getMonthlyRequestStatus } from "@/utils/monthlyRequestTracker";
import { formatExpirationDate } from "@/utils/subscription";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
// Note: RevenueCat UI Customer Center is available via the PaywallView component
// For direct Customer Center access, we'll use platform-specific URLs as fallback

export default function Setting() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut, deleteAccount } = useAuth();
  const {
    isPro,
    subscriptionTier,
    subscriptionStatus,
    isLoading: revenueCatLoading,
    restoreUserPurchases,
  } = useRevenueCat();
  const [showPaywall, setShowPaywall] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [monthlyRequestStatus, setMonthlyRequestStatus] = useState<{
    remaining: number;
    limit: number;
    used: number;
  } | null>(null);
  const userName = user?.name;

  const handleHelpCenter = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/help-center" as any,
    });
  };

  const handleSendFeedback = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/send-feedback" as any,
    });
  };

  const handleTermsOfService = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/terms-of-service" as any,
    });
  };

  const handlePrivacyPolicy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/privacy-policy" as any,
    });
  };

  const handleSubscriptionPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!user) {
      // Redirect to signin if not logged in
      router.push("/signin");
      return;
    }

    // Wait for RevenueCat to finish loading before checking subscription status
    if (revenueCatLoading) {
      // Still loading, don't do anything yet
      return;
    }

    // Check if user has any active subscription (Basic or Pro)
    const hasActiveSubscription =
      subscriptionTier === "BASIC" || subscriptionTier === "PRO";

    if (hasActiveSubscription) {
      // If user has subscription, open Customer Center
      handleManageSubscription();
    } else {
      // If no subscription, navigate to subscription page
      router.push("/subscription");
    }
  };

  const handleManageSubscription = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Open platform-specific subscription management
      // RevenueCat Customer Center can be integrated via PaywallView component
      // For now, we'll direct users to platform subscription management
      if (Platform.OS === "ios") {
        Linking.openURL("https://apps.apple.com/account/subscriptions");
      } else if (Platform.OS === "android") {
        Linking.openURL("https://play.google.com/store/account/subscriptions");
      } else {
        Alert.alert(
          "Manage Subscription",
          "Please manage your subscription through your App Store or Play Store account settings.",
          [{ text: "OK" }]
        );
      }
    } catch (error: any) {
      console.error("Error opening subscription management:", error);
      Alert.alert(
        "Error",
        "Failed to open subscription management. Please go to your App Store or Play Store account settings.",
        [{ text: "OK" }]
      );
    }
  };

  const handleRestorePurchases = async () => {
    try {
      setIsRestoring(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await restoreUserPurchases();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Purchases restored successfully.", [
        { text: "OK" },
      ]);
      // Refresh monthly request status after restore
      await loadMonthlyRequestStatus();
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Restore Failed",
        error.message || "Failed to restore purchases. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsRestoring(false);
    }
  };

  const loadMonthlyRequestStatus = async () => {
    try {
      const tier = subscriptionTier || "FREE";
      const status = await getMonthlyRequestStatus(user?.id || null, tier);
      setMonthlyRequestStatus({
        remaining: status.remaining,
        limit: status.limit,
        used: status.used,
      });
    } catch (error) {
      console.error("Error loading monthly request status:", error);
    }
  };

  // Load monthly request status when component mounts or subscription changes
  useEffect(() => {
    if (!revenueCatLoading && subscriptionTier) {
      loadMonthlyRequestStatus();
    }
  }, [subscriptionTier, revenueCatLoading, user?.id]);

  // Refresh monthly request status when screen is focused
  useFocusEffect(
    useCallback(() => {
      if (!revenueCatLoading && subscriptionTier) {
        loadMonthlyRequestStatus();
      }
    }, [subscriptionTier, revenueCatLoading, user?.id])
  );

  const getSubscriptionDisplay = () => {
    if (revenueCatLoading) {
      return (
        <Text className="text-lg font-semibold text-gray-400">Loading...</Text>
      );
    }

    if (subscriptionStatus && subscriptionStatus.tier !== "FREE") {
      const tierName = subscriptionStatus.tier === "PRO" ? "Pro" : "Basic";
      const remaining =
        monthlyRequestStatus?.remaining ?? subscriptionStatus.requestsPerMonth;
      const isPro = subscriptionStatus.tier === "PRO";
      const tierColor = isPro ? "#FFB347" : "#87CEEB";

      return (
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            <View 
              className="px-3 py-1 rounded-full mr-2"
              style={{ backgroundColor: `${tierColor}20` }}
            >
              <Text 
                className="text-xs font-bold uppercase tracking-wide"
                style={{ color: tierColor }}
              >
                {tierName}
              </Text>
            </View>
            <Text className="text-xl font-bold text-gray-900">
              VibeGen {tierName}
            </Text>
          </View>
          <View className="flex-row items-center mb-2">
            <View className="flex-1 bg-white rounded-lg px-3 py-2 mr-2">
              <Text className="text-xs text-gray-500 mb-0.5">Remaining</Text>
              <Text className="text-lg font-bold text-gray-900">
                {remaining}
              </Text>
            </View>
            <View className="flex-1 bg-white rounded-lg px-3 py-2">
              <Text className="text-xs text-gray-500 mb-0.5">Total</Text>
              <Text className="text-lg font-bold text-gray-900">
                {subscriptionStatus.requestsPerMonth}
              </Text>
            </View>
          </View>
          {subscriptionStatus.expirationDate && (
            <View className="flex-row items-center mt-1">
              <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
              <Text className="text-xs text-gray-500 ml-1.5">
                {formatExpirationDate(subscriptionStatus.expirationDate)}
              </Text>
            </View>
          )}
        </View>
      );
    }

    // For free tier, show remaining requests
    const remaining = monthlyRequestStatus?.remaining ?? 3;
    const limit = monthlyRequestStatus?.limit ?? 3;
    return (
      <View className="flex-1">
        <View className="flex-row items-center mb-2">
          <View 
            className="px-3 py-1 rounded-full mr-2"
            style={{ backgroundColor: '#E5E7EB' }}
          >
            <Text className="text-xs font-bold uppercase tracking-wide text-gray-600">
              Free
            </Text>
          </View>
          <Text className="text-xl font-bold text-gray-900">
            Free Tier
          </Text>
        </View>
        <View className="flex-row items-center mb-2">
          <View className="flex-1 bg-white rounded-lg px-3 py-2 mr-2">
            <Text className="text-xs text-gray-500 mb-0.5">Remaining</Text>
            <Text className="text-lg font-bold text-gray-900">
              {remaining}
            </Text>
          </View>
          <View className="flex-1 bg-white rounded-lg px-3 py-2">
            <Text className="text-xs text-gray-500 mb-0.5">Total</Text>
            <Text className="text-lg font-bold text-gray-900">
              {limit}
            </Text>
          </View>
        </View>
        <Text className="text-xs text-gray-500 mt-1">
          Upgrade for more requests
        </Text>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      <SettingsHeader title="Settings" showBackButton={false} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Section */}
        <SettingsSection>
          {userName ? (
            <View className="py-5 px-5">
              <View className="flex-row items-center mb-4">
                <View className="w-20 h-20 rounded-full items-center justify-center mr-4 bg-gradient-to-br from-primary-blue to-primary-orange border-3 border-white shadow-lg"
                  style={{
                    backgroundColor: '#87CEEB',
                    borderWidth: 3,
                    borderColor: '#FFFFFF',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 4,
                  }}
                >
                  <Text className="text-3xl font-bold text-white">
                    {userName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {userName}
                  </Text>
                  {user?.email && (
                    <Text className="text-sm text-gray-500" numberOfLines={1}>
                      {user.email}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          ) : (
            <View className="py-8 px-5">
              <View className="items-center mb-6">
                <View className="w-20 h-20 rounded-full items-center justify-center mb-4 bg-gray-100 border-3 border-white"
                  style={{
                    borderWidth: 3,
                    borderColor: '#FFFFFF',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 4,
                  }}
                >
                  <Ionicons name="person-outline" size={36} color="#9CA3AF" />
                </View>
                <Text className="text-lg font-bold text-gray-900 mb-1.5">
                  Not signed in
                </Text>
                <Text className="text-sm text-gray-500 text-center px-4 leading-5">
                  Sign in to access all features and save your preferences
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/signin");
                }}
                activeOpacity={0.8}
                className="bg-primary-blue rounded-xl py-4 px-5 flex-row items-center justify-center shadow-md"
                style={{
                  shadowColor: '#87CEEB',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <Ionicons name="log-in-outline" size={20} color="#FFFFFF" />
                <Text className="text-white font-bold text-base ml-2">
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </SettingsSection>

        {/* Subscription Section */}
        <SettingsSection>
          <View className="py-5 px-5">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Subscription
              </Text>
            </View>
            <View className="mb-4">
              {revenueCatLoading ? (
                <View className="py-4 items-center">
                  <ActivityIndicator size="small" color="#87CEEB" />
                </View>
              ) : (
                <View className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  {getSubscriptionDisplay()}
                </View>
              )}
            </View>
            {subscriptionTier !== "FREE" && !revenueCatLoading ? (
              <>
                <TouchableOpacity
                  onPress={() => router.push("/subscription")}
                  activeOpacity={0.8}
                  className="bg-tab-active rounded-xl py-4 px-5 flex-row items-center justify-center mb-3 shadow-md"
                  style={{
                    shadowColor: '#4A90E2',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Ionicons
                    name="arrow-up-circle-outline"
                    size={20}
                    color="#FFFFFF"
                  />
                  <Text className="text-white font-bold text-base ml-2">
                    Change Plan
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleManageSubscription}
                  activeOpacity={0.7}
                  className="bg-white border-2 border-gray-200 rounded-xl py-3.5 px-5 flex-row items-center justify-center"
                >
                  <Ionicons name="settings-outline" size={18} color="#4A5568" />
                  <Text className="text-gray-700 font-semibold text-base ml-2">
                    Manage Subscription
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={handleSubscriptionPress}
                  activeOpacity={0.8}
                  className="flex-1 bg-primary-orange rounded-xl py-4 px-4 flex-row items-center justify-center shadow-md"
                  style={{
                    shadowColor: '#FFB347',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Ionicons name="rocket" size={18} color="#FFFFFF" />
                  <Text className="text-white font-bold text-sm ml-1.5" numberOfLines={1}>
                    View Plans
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleRestorePurchases}
                  activeOpacity={0.7}
                  disabled={isRestoring}
                  className="flex-1 bg-white border-2 border-gray-200 rounded-xl py-4 px-4 flex-row items-center justify-center"
                >
                  {isRestoring ? (
                    <ActivityIndicator size="small" color="#4A5568" />
                  ) : (
                    <Ionicons name="refresh-outline" size={18} color="#4A5568" />
                  )}
                  <Text className="text-gray-700 font-semibold text-sm ml-1.5" numberOfLines={1}>
                    Restore
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </SettingsSection>

        {/* App Settings */}

        {/* Help & Support */}
        <SettingsSection>
          <View className="py-1">
            <View className="px-4 py-2 mb-1">
              <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Support
              </Text>
            </View>
            <SettingsItem
              icon="help-circle-outline"
              iconColor="#FFB347"
              label="Help Center"
              onPress={handleHelpCenter}
              isLast={false}
            />
            <SettingsItem
              icon="chatbubble-ellipses-outline"
              iconColor="#FFB347"
              label="Send Feedback"
              onPress={handleSendFeedback}
              isLast={true}
            />
          </View>
        </SettingsSection>

        {/* About */}
        <SettingsSection>
          <View className="py-1">
            <View className="px-4 py-2 mb-1">
              <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Legal
              </Text>
            </View>
            <SettingsItem
              icon="document-text-outline"
              iconColor="#87CEEB"
              label="Terms of Service"
              onPress={handleTermsOfService}
              showChevron={true}
              isLast={false}
            />
            <SettingsItem
              icon="shield-checkmark-outline"
              iconColor="#87CEEB"
              label="Privacy Policy"
              onPress={handlePrivacyPolicy}
              showChevron={true}
              isLast={true}
            />
          </View>
        </SettingsSection>

        {/* Sign Out */}
        {user && (
          <SettingsSection>
            <View className="py-1">
              <SettingsItem
                icon="log-out-outline"
                iconColor="#EF4444"
                label="Sign Out"
                onPress={async () => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  Alert.alert("Sign Out", "Are you sure you want to sign out?", [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Sign Out",
                      style: "destructive",
                      onPress: async () => {
                        await signOut();
                      },
                    },
                  ]);
                }}
                showChevron={false}
                isLast={false}
              />
              <SettingsItem
                icon="trash-outline"
                iconColor="#EF4444"
                label="Delete Account"
                onPress={async () => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  Alert.alert(
                    "Delete Account",
                    "Are you sure you want to delete your account? This action cannot be undone.",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete Account",
                        style: "destructive",
                        onPress: async () => {
                          await deleteAccount();
                        },
                      },
                    ]
                  );
                }}
                showChevron={false}
                isLast={true}
              />
            </View>
          </SettingsSection>
        )}

        {/* Version Info */}
        <View className="items-center mt-6 mb-2">
          <View className="flex-row items-center">
            <Ionicons name="sparkles" size={16} color="#87CEEB" />
            <Text className="text-sm text-gray-500 ml-2">
              VibeGen{" "}
              {Constants.expoConfig?.version ||
                Constants.manifest2?.extra?.expoConfig?.version ||
                "1.0.0"}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* RevenueCat Paywall Modal */}
      <RevenueCatPaywall
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
        onPurchaseComplete={() => {
          // Subscription status will be updated via context
        }}
      />
    </View>
  );
}
