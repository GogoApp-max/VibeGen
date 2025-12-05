import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsItem } from "@/components/settings/SettingsItem";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { RevenueCatPaywall } from "@/components/subscription/RevenueCatPaywall";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { formatExpirationDate } from "@/utils/subscription";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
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
    subscriptionStatus,
    isLoading: revenueCatLoading,
    restoreUserPurchases,
  } = useRevenueCat();
  const [showPaywall, setShowPaywall] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  // const [isDarkTheme, setIsDarkTheme] = useState(false);
  // const [selectedLanguage, setSelectedLanguage] = useState("English");
  const userName = user?.name;

  // const handleLanguagePress = () => {
  //   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  //   Alert.alert(
  //     "Language",
  //     "Select your preferred language",
  //     [
  //       { text: "Cancel", style: "cancel" },
  //       {
  //         text: "English",
  //         onPress: () => {
  //           setSelectedLanguage("English");
  //           Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  //         },
  //       },
  //       {
  //         text: "中文",
  //         onPress: () => {
  //           setSelectedLanguage("中文");
  //           Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  //         },
  //       },
  //       {
  //         text: "日本語",
  //         onPress: () => {
  //           setSelectedLanguage("日本語");
  //           Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  //         },
  //       },
  //     ],
  //     { cancelable: true }
  //   );
  // };

  // const handleThemeToggle = (value: boolean) => {
  //   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  //   setIsDarkTheme(value);
  //   // TODO: Implement actual theme switching with AsyncStorage or context
  // };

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
    if (isPro) {
      // If user has subscription, open Customer Center
      handleManageSubscription();
    } else {
      // If no subscription, show paywall or navigate to subscription page
      setShowPaywall(true);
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

  const getSubscriptionDisplayText = (): string => {
    if (revenueCatLoading) {
      return "Loading...";
    }

    if (isPro && subscriptionStatus) {
      if (subscriptionStatus.expirationDate) {
        return `VibeGen Pro - ${formatExpirationDate(
          subscriptionStatus.expirationDate
        )}`;
      }
      return "VibeGen Pro - Active";
    }

    return "Free tier";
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
            <View className="flex-row items-center py-4 px-4">
              <View className="w-16 h-16 rounded-full items-center justify-center mr-4 bg-white border-2 border-gray-200">
                <Text className="text-2xl font-semibold text-tab-active">
                  {userName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-lg font-semibold text-gray-900">
                  {userName}
                </Text>
              </View>
            </View>
          ) : (
            <View className="py-6 px-4">
              <View className="items-center mb-4">
                <View className="w-16 h-16 rounded-full items-center justify-center mb-3 bg-gray-100 border-2 border-gray-200">
                  <Ionicons name="person-outline" size={32} color="#AAAAAA" />
                </View>
                <Text className="text-base font-medium text-gray-600 mb-1">
                  Not signed in
                </Text>
                <Text className="text-sm text-gray-500 text-center">
                  Sign in to access all features
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/signin");
                }}
                activeOpacity={0.7}
                className="bg-primary-blue rounded-xl py-3 px-4 flex-row items-center justify-center"
              >
                <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
                <Text className="text-white font-semibold text-base ml-2">
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </SettingsSection>

        {/* Subscription Section */}
        <SettingsSection>
          <View className="py-4 px-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-sm text-gray-500 font-medium">
                Current Subscription
              </Text>
            </View>
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                {revenueCatLoading ? (
                  <ActivityIndicator size="small" color="#4A90E2" />
                ) : (
                  <Text
                    className={`text-lg font-semibold ${
                      isPro ? "text-tab-active" : "text-tab-inactive"
                    }`}
                  >
                    {getSubscriptionDisplayText()}
                  </Text>
                )}
              </View>
            </View>
            {isPro ? (
              <TouchableOpacity
                onPress={handleManageSubscription}
                activeOpacity={0.7}
                className="bg-tab-active rounded-xl py-3 px-4 flex-row items-center justify-center"
              >
                <Ionicons name="settings-outline" size={18} color="#FFFFFF" />
                <Text className="text-white font-semibold text-base ml-2">
                  Manage Subscription
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  onPress={handleSubscriptionPress}
                  activeOpacity={0.7}
                  className="bg-tab-active rounded-xl py-3 px-4 flex-row items-center justify-center mb-2"
                >
                  <Ionicons name="rocket" size={18} color="#FFFFFF" />
                  <Text className="text-white font-semibold text-base ml-2">
                    View Subscription Plans
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleRestorePurchases}
                  activeOpacity={0.7}
                  disabled={isRestoring}
                  className="bg-gray-200 rounded-xl py-3 px-4 flex-row items-center justify-center"
                >
                  {isRestoring ? (
                    <>
                      <ActivityIndicator size="small" color="#666666" />
                      <Text className="text-gray-700 font-semibold text-base ml-2">
                        Restoring...
                      </Text>
                    </>
                  ) : (
                    <>
                      <Ionicons
                        name="refresh-outline"
                        size={18}
                        color="#666666"
                      />
                      <Text className="text-gray-700 font-semibold text-base ml-2">
                        Restore Purchases
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </SettingsSection>

        {/* App Settings */}
        {/* <SettingsSection>
          <SettingsItem
            icon="globe-outline"
            iconColor="#4A90E2"
            label="Language"
            value={selectedLanguage}
            onPress={handleLanguagePress}
            showChevron={true}
            isLast={false}
          />
          <View className="flex-row items-center justify-between py-4 px-4">
            <View className="flex-row items-center flex-1">
              <View className="w-10 h-10 rounded-full items-center justify-center mr-3 bg-tab-active/20">
                <Ionicons name="moon-outline" size={20} color="#4A90E2" />
              </View>
              <Text className="text-base text-gray-900 flex-1">Theme</Text>
            </View>
            <ThemeToggle
              value={isDarkTheme}
              onValueChange={handleThemeToggle}
            />
          </View>
        </SettingsSection> */}

        {/* Help & Support */}
        <SettingsSection>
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
        </SettingsSection>

        {/* About */}
        <SettingsSection>
          <SettingsItem
            icon="document-text-outline"
            iconColor="#4A90E2"
            label="Terms of Service"
            onPress={handleTermsOfService}
            showChevron={true}
            isLast={false}
          />
          <SettingsItem
            icon="shield-checkmark-outline"
            iconColor="#4A90E2"
            label="Privacy Policy"
            onPress={handlePrivacyPolicy}
            showChevron={true}
            isLast={true}
          />
        </SettingsSection>

        {/* Sign Out */}
        {user && (
          <SettingsSection>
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
              isLast={true}
            />
            <SettingsItem
              icon="log-out-outline"
              iconColor="#EF4444"
              label="Delete Account"
              onPress={async () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                Alert.alert(
                  "Delete Account",
                  "Are you sure you want to delete your account?",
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
          </SettingsSection>
        )}

        {/* Version Info */}
        <View className="items-center mt-4 mb-2">
          <Text className="text-sm text-gray-500">
            VibeGen{" "}
            {Constants.expoConfig?.version ||
              Constants.manifest2?.extra?.expoConfig?.version ||
              "1.0.0"}
          </Text>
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
