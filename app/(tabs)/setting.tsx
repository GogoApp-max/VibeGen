import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsItem } from "@/components/settings/SettingsItem";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { getMonthlyRequestStatus } from "@/utils/monthlyRequestTracker";
import {
  getExcludeRecentPreference,
  setExcludeRecentPreference,
} from "@/utils/excludeRecentPreference";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TERMS_OF_SERVICE_URL =
  "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

const PRIVACY_POLICY_URL =
  Constants.expoConfig?.extra?.privacyPolicyUrl ||
  "https://gogoapp-max.github.io/VibeGen-terms/privacy-policy.html";

export default function Setting() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut, deleteAccount } = useAuth();
  const {
    subscriptionTier,
    subscriptionStatus,
    isLoading: revenueCatLoading,
    restoreUserPurchases,
  } = useRevenueCat();
  const [monthlyRequestStatus, setMonthlyRequestStatus] = useState<{
    remaining: number;
    limit: number;
    used: number;
  } | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [excludeRecentEnabled, setExcludeRecentEnabled] = useState(true);
  const userName = user?.name;
  const isPro = subscriptionStatus?.tier === "PRO";

  const handleHelpCenter = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/help-center" as any });
  };

  const handleSendFeedback = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/send-feedback" as any });
  };

  const handleTermsOfService = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const supported = await Linking.canOpenURL(TERMS_OF_SERVICE_URL);
    if (supported) Linking.openURL(TERMS_OF_SERVICE_URL);
  };

  const handlePrivacyPolicy = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const supported = await Linking.canOpenURL(PRIVACY_POLICY_URL);
    if (supported) Linking.openURL(PRIVACY_POLICY_URL);
  };

  const handleSubscriptionPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!user) {
      router.push("/signin");
      return;
    }
    if (!revenueCatLoading) router.push("/subscription");
  };

  const handleRestorePurchases = async () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in to restore purchases.");
      return;
    }
    try {
      setIsRestoring(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await restoreUserPurchases();
      if (subscriptionTier === "PRO") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert(
          "Restored",
          "Your purchases have been restored successfully.",
        );
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
          "No Purchases Found",
          "No previous purchases were found. Contact support if you think this is an error.",
        );
      }
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", error.message || "Failed to restore purchases.");
    } finally {
      setIsRestoring(false);
    }
  };

  const loadMonthlyRequestStatus = useCallback(async () => {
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
  }, [subscriptionTier, user?.id]);

  useEffect(() => {
    if (!revenueCatLoading && subscriptionStatus) loadMonthlyRequestStatus();
  }, [subscriptionStatus, revenueCatLoading, loadMonthlyRequestStatus]);

  useFocusEffect(
    useCallback(() => {
      if (!revenueCatLoading && subscriptionStatus) loadMonthlyRequestStatus();
      getExcludeRecentPreference().then(setExcludeRecentEnabled);
    }, [subscriptionStatus, revenueCatLoading, loadMonthlyRequestStatus]),
  );

  const handleExcludeRecentToggle = async (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExcludeRecentEnabled(value);
    await setExcludeRecentPreference(value);
  };

  const remaining = monthlyRequestStatus?.remaining ?? 0;
  const limit = monthlyRequestStatus?.limit ?? 3;
  const used = monthlyRequestStatus?.used ?? 0;
  const usagePercent = limit > 0 ? Math.min((used / limit) * 100, 100) : 0;

  return (
    <View className="flex-1 bg-dategen-bg">
      <SettingsHeader title="Profile" showBackButton={false} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile card */}
        {userName ? (
          <View
            className="rounded-2xl mb-4 overflow-hidden"
            style={{
              backgroundColor: "#1A1A2E",
              shadowColor: "#1A1A2E",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.2,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            <View
              className="p-5 flex-row items-center"
              style={{ overflow: "hidden" }}
            >
              {/* Avatar */}
              <View className="w-16 h-16 rounded-2xl items-center justify-center mr-4 bg-dategen-accent">
                <Text className="text-2xl font-extrabold text-white">
                  {userName.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View className="flex-1">
                <Text
                  className="text-white text-lg font-extrabold"
                  numberOfLines={1}
                >
                  {userName}
                </Text>
                {user?.email && (
                  <Text
                    className="text-white/50 text-xs mt-0.5"
                    numberOfLines={1}
                  >
                    {user.email}
                  </Text>
                )}
                {isPro && (
                  <View
                    className="self-start mt-2 rounded-full px-2.5 py-0.5"
                    style={{ backgroundColor: "#FFB347" }}
                  >
                    <Text className="text-xs font-bold text-white">PRO</Text>
                  </View>
                )}
              </View>

              {/* Mascot decoration */}
              <Image
                source={require("../../assets/images/late-night.png")}
                style={{
                  width: 72,
                  height: 72,
                  opacity: 0.9,
                }}
                contentFit="contain"
              />
            </View>
          </View>
        ) : (
          /* Not signed in */
          <View
            className="rounded-2xl mb-4 p-5 items-center"
            style={{
              backgroundColor: "#FFFFFF",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <Image
              source={require("../../assets/images/mascot-neutral.png")}
              style={{
                width: 72,
                height: 72,
                marginBottom: 12,
                borderRadius: 20,
              }}
              contentFit="contain"
            />
            <Text className="text-base font-bold text-dategen-dark mb-1">
              Not signed in
            </Text>
            <Text className="text-xs text-gray-400 text-center mb-5 leading-5">
              Sign in to save spots and unlock all features
            </Text>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/signin");
              }}
              activeOpacity={0.82}
              className="rounded-2xl flex-row items-center justify-center w-full bg-dategen-dark"
              style={{ height: 48 }}
            >
              <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
              <Text className="text-white font-bold text-sm ml-2">Sign In</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Subscription card */}
        <SettingsSection>
          <View className="p-4">
            <Text className="text-xs font-bold uppercase tracking-widest mb-3 text-dategen-accent">
              Subscription
            </Text>

            {revenueCatLoading ? (
              <View className="py-4 items-center">
                <ActivityIndicator size="small" color="#E8739A" />
              </View>
            ) : isPro ? (
              /* PRO state */
              <View className="flex-row items-center justify-between mb-4">
                <View>
                  <Text className="text-lg font-extrabold text-dategen-dark">
                    DateGen Pro
                  </Text>
                  <Text className="text-xs text-gray-400 mt-0.5">
                    Unlimited date plans
                  </Text>
                </View>
                <View
                  className="rounded-full px-3 py-1.5"
                  style={{ backgroundColor: "#FFB34720" }}
                >
                  <Text className="text-xs font-bold text-primary-orange">
                    ACTIVE
                  </Text>
                </View>
              </View>
            ) : (
              /* FREE state — usage bar */
              <View className="mb-4">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm font-bold text-dategen-dark">
                    Free Plan
                  </Text>
                  <Text className="text-xs font-semibold text-dategen-accent">
                    {remaining} / {limit} left
                  </Text>
                </View>
                {/* Progress bar */}
                <View
                  className="rounded-full overflow-hidden"
                  style={{ height: 6, backgroundColor: "#F3F4F6" }}
                >
                  <View
                    className="rounded-full h-full"
                    style={{
                      width: `${usagePercent}%`,
                      backgroundColor:
                        usagePercent >= 100 ? "#EF4444" : "#E8739A",
                    }}
                  />
                </View>
                <Text className="text-xs text-gray-400 mt-1.5">
                  {used} of {limit} monthly plans used
                </Text>
              </View>
            )}

            {/* CTA buttons */}
            {!revenueCatLoading && !isPro && (
              <TouchableOpacity
                onPress={handleSubscriptionPress}
                activeOpacity={0.82}
                className="rounded-2xl flex-row items-center justify-center mb-2 bg-dategen-dark"
                style={{ height: 48 }}
              >
                <Ionicons name="sparkles" size={16} color="#E8739A" />
                <Text className="text-white font-bold text-sm ml-2">
                  Upgrade to Pro
                </Text>
              </TouchableOpacity>
            )}

            {!revenueCatLoading && isPro && (
              <TouchableOpacity
                onPress={() => router.push("/subscription")}
                activeOpacity={0.82}
                className="rounded-2xl flex-row items-center justify-center mb-2 border"
                style={{ height: 48, borderColor: "#E5E7EB" }}
              >
                <Text className="text-sm font-semibold text-dategen-dark">
                  Manage Plan
                </Text>
              </TouchableOpacity>
            )}

            {user && !revenueCatLoading && (
              <TouchableOpacity
                onPress={handleRestorePurchases}
                disabled={isRestoring}
                activeOpacity={0.7}
                className="flex-row items-center justify-center py-2"
              >
                {isRestoring ? (
                  <ActivityIndicator size="small" color="#E8739A" />
                ) : (
                  <>
                    <Ionicons
                      name="refresh-outline"
                      size={14}
                      color="#9CA3AF"
                    />
                    <Text className="text-xs text-gray-400 ml-1.5">
                      Restore Purchases
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </SettingsSection>

        {/* Preferences */}
        <SettingsSection>
          <View className="px-1 py-1">
            <View className="px-3 pt-3 pb-1">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Preferences
              </Text>
            </View>
            <SettingsItem
              icon="time-outline"
              iconColor="#E8739A"
              label="Exclude recent results"
              value="Last 7 days"
              showChevron={false}
              isLast={true}
              rightElement={
                <Switch
                  value={excludeRecentEnabled}
                  onValueChange={handleExcludeRecentToggle}
                  trackColor={{ false: "#E5E7EB", true: "#F2C4CE" }}
                  thumbColor={excludeRecentEnabled ? "#E8739A" : "#9CA3AF"}
                />
              }
            />
          </View>
        </SettingsSection>

        {/* Support */}
        <SettingsSection>
          <View className="px-1 py-1">
            <View className="px-3 pt-3 pb-1">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Support
              </Text>
            </View>
            <SettingsItem
              icon="help-circle-outline"
              iconColor="#E8739A"
              label="Help Center"
              onPress={handleHelpCenter}
              isLast={false}
            />
            <SettingsItem
              icon="chatbubble-ellipses-outline"
              iconColor="#E8739A"
              label="Send Feedback"
              onPress={handleSendFeedback}
              isLast={true}
            />
          </View>
        </SettingsSection>

        {/* Legal */}
        <SettingsSection>
          <View className="px-1 py-1">
            <View className="px-3 pt-3 pb-1">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Legal
              </Text>
            </View>
            <SettingsItem
              icon="document-text-outline"
              iconColor="#7B68EE"
              label="Terms of Use"
              onPress={handleTermsOfService}
              isLast={false}
            />
            <SettingsItem
              icon="shield-checkmark-outline"
              iconColor="#7B68EE"
              label="Privacy Policy"
              onPress={handlePrivacyPolicy}
              isLast={true}
            />
          </View>
        </SettingsSection>

        {/* Account — sign out & delete */}
        {user && (
          <SettingsSection>
            <View className="px-1 py-1">
              <View className="px-3 pt-3 pb-1">
                <Text className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Account
                </Text>
              </View>
              <SettingsItem
                icon="log-out-outline"
                iconColor="#EF4444"
                label="Sign Out"
                showChevron={false}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  Alert.alert(
                    "Sign Out",
                    "Are you sure you want to sign out?",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Sign Out",
                        style: "destructive",
                        onPress: async () => await signOut(),
                      },
                    ],
                  );
                }}
                isLast={false}
              />
              <SettingsItem
                icon="trash-outline"
                iconColor="#EF4444"
                label="Delete Account"
                showChevron={false}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  Alert.alert(
                    "Delete Account",
                    "This action cannot be undone. All your data will be permanently deleted.",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: async () => await deleteAccount(),
                      },
                    ],
                  );
                }}
                isLast={true}
              />
            </View>
          </SettingsSection>
        )}

        {/* Version */}
        <View className="items-center mt-2 mb-2 gap-1">
          <Text className="text-xs text-gray-400">
            DateGen {Constants.expoConfig?.version || "1.0.0"}
          </Text>
        </View>
      </ScrollView>

    </View>
  );
}
