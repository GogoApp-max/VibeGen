import { useAuth } from "@/contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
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

const TERMS_OF_SERVICE_URL =
  "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"; // Apple's Standard End User License Agreement

const PRIVACY_POLICY_URL =
  Constants.expoConfig?.extra?.privacyPolicyUrl ||
  "https://gogoapp-max.github.io/VibeGen-terms/privacy-policy.html";

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();
  const { signInWithOAuth } = useAuth();
  const [isLoading, setIsLoading] = useState<"google" | "apple" | null>(null);

  const handleOAuthSignIn = async (provider: "google" | "apple") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(provider);

    try {
      await signInWithOAuth(provider);
      router.replace("/(tabs)");
    } catch (error: any) {
      setIsLoading(null);
      const errorMessage =
        error?.message || t("signin.failedToSignIn");
      Alert.alert(t("common.error"), errorMessage);
    }
  };

  const handleOpenTerms = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const supported = await Linking.canOpenURL(TERMS_OF_SERVICE_URL);
      if (supported) {
        await Linking.openURL(TERMS_OF_SERVICE_URL);
      } else {
        console.error("Cannot open URL:", TERMS_OF_SERVICE_URL);
      }
    } catch (error) {
      console.error("Error opening Terms of Service URL:", error);
    }
  };

  const handleOpenPrivacy = async () => {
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
    <View className="flex-1 bg-white">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Close Button */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            if (router.canGoBack()) {
            router.back();
            } else {
              router.replace("/(tabs)");
            }
          }}
          className="mb-6 self-start"
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={28} color="#1F2937" />
        </TouchableOpacity>

        {/* Header */}
        <View className="items-center mb-16">
          <Text className="text-4xl font-bold text-gray-900 mb-3">{t("signin.title")}</Text>
          <Text className="text-lg text-gray-600 text-center">
            {t("signin.subtitle")}
          </Text>
        </View>

        {/* Sign In Buttons */}
        <View className="mb-6">
          {Platform.OS === "ios" && (
            <TouchableOpacity
              onPress={() => handleOAuthSignIn("apple")}
              disabled={isLoading !== null}
              className={`bg-black rounded-xl py-4 px-6 flex-row items-center justify-center mb-4 ${
                isLoading !== null ? "opacity-50" : ""
              }`}
              style={{ minHeight: 56 }}
              activeOpacity={0.8}
            >
              {isLoading === "apple" ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Ionicons name="logo-apple" size={22} color="white" />
                  <Text className="text-white font-semibold text-base ml-3">
                    {t("signin.continueWithApple")}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => handleOAuthSignIn("google")}
            disabled={isLoading !== null}
            className={`bg-white rounded-xl py-4 px-6 flex-row items-center justify-center border border-gray-200 ${
              isLoading !== null ? "opacity-50" : ""
            }`}
            style={{ minHeight: 56 }}
            activeOpacity={0.8}
          >
            {isLoading === "google" ? (
              <ActivityIndicator size="small" color="#4285F4" />
            ) : (
              <>
                <Ionicons name="logo-google" size={22} color="#4285F4" />
                  <Text className="text-gray-900 font-semibold text-base ml-3">
                    {t("signin.continueWithGoogle")}
                  </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Terms */}
        <View className="items-center mt-8">
          <Text className="text-xs text-gray-500 text-center leading-5">
            {t("signin.termsText")}{" "}
            <Text
              className="text-primary-blue"
              onPress={handleOpenTerms}
            >
              {t("signin.termsOfUse")}
            </Text>{" "}
            {t("signin.and")}{" "}
            <Text
              className="text-primary-blue"
              onPress={handleOpenPrivacy}
            >
              {t("signin.privacyPolicy")}
            </Text>
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
