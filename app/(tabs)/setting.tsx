import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsItem } from "@/components/settings/SettingsItem";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { ThemeToggle } from "@/components/settings/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Setting() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const userName = user?.name;
  const [subscription] = useState<string | null>(null);

  const handleLanguagePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Language",
      "Select your preferred language",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "English",
          onPress: () => {
            setSelectedLanguage("English");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
        {
          text: "中文",
          onPress: () => {
            setSelectedLanguage("中文");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
        {
          text: "日本語",
          onPress: () => {
            setSelectedLanguage("日本語");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleThemeToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsDarkTheme(value);
    // TODO: Implement actual theme switching with AsyncStorage or context
  };

  const handleHelpCenter = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Help Center",
      "Visit our help center for FAQs and support articles.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Open",
          onPress: () => {
            // TODO: Navigate to help center or open web browser
            Alert.alert("Info", "Help center will open in your browser");
          },
        },
      ]
    );
  };

  const handleSendFeedback = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert("Send Feedback", "We'd love to hear your thoughts!", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Email Us",
        onPress: () => {
          // TODO: Open email client or feedback form
          Alert.alert(
            "Feedback",
            "Email: feedback@vibefinder.com\n\nThank you for your feedback!"
          );
        },
      },
    ]);
  };

  const handleTermsOfService = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Terms of Service",
      "View our terms of service and user agreement.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "View",
          onPress: () => {
            // TODO: Navigate to terms page or open web browser
            Alert.alert("Info", "Terms of Service will open in your browser");
          },
        },
      ]
    );
  };

  const handlePrivacyPolicy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Privacy Policy",
      "Learn how we protect and handle your data.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "View",
          onPress: () => {
            // TODO: Navigate to privacy policy page or open web browser
            Alert.alert("Info", "Privacy Policy will open in your browser");
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {};

  const handleSubscriptionPress = () => {
    if (!subscription) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push({
        pathname: "/subscription",
      });
    }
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
                <Text
                  className={`text-lg font-semibold ${
                    subscription ? "text-tab-active" : "text-tab-inactive"
                  }`}
                >
                  {subscription || "Free tier"}
                </Text>
              </View>
            </View>
            {!subscription && (
              <TouchableOpacity
                onPress={handleSubscriptionPress}
                activeOpacity={0.7}
                className="bg-tab-active rounded-xl py-3 px-4 flex-row items-center justify-center"
              >
                <Ionicons name="rocket" size={18} color="#FFFFFF" />
                <Text className="text-white font-semibold text-base ml-2">
                  View Subscription Plans
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </SettingsSection>

        {/* App Settings */}
        <SettingsSection>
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
        </SettingsSection>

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
                        await handleDeleteAccount();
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
    </View>
  );
}
