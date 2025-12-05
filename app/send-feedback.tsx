import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { useAuth } from "@/contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SendFeedback() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const appVersion =
    Constants.expoConfig?.version ||
    Constants.manifest2?.extra?.expoConfig?.version ||
    "1.0.0";

  const deviceInfo = `${Platform.OS} ${Platform.Version}`;

  const handleSendFeedback = async () => {
    if (!feedback.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Please enter your feedback before sending.");
      return;
    }

    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const subject = encodeURIComponent("VibeGen App Feedback");
      const body = encodeURIComponent(
        `Hello VibeGen Team,\n\n${feedback}\n\n---\nApp Version: ${appVersion}\nDevice: ${deviceInfo}\nUser: ${
          user?.email || "Not signed in"
        }\n`
      );

      const emailUrl = `mailto:gogoapps29@gmail.com?subject=${subject}&body=${body}`;

      const canOpen = await Linking.canOpenURL(emailUrl);
      if (canOpen) {
        await Linking.openURL(emailUrl);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // Clear feedback after successful send
        setTimeout(() => {
          setFeedback("");
        }, 500);
      } else {
        throw new Error("Cannot open email client");
      }
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Error",
        "Unable to open email client. Please make sure you have an email app installed, or contact us directly at gogoapps29@gmail.com"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <SettingsHeader title="Send Feedback" showBackButton={true} />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            padding: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <Text className="text-2xl font-bold text-gray-900 mb-2">
              We&apos;d love to hear from you!
            </Text>
            <Text className="text-base text-gray-600">
              Your feedback helps us improve VibeGen. Share your thoughts,
              suggestions, or report any issues you&apos;ve encountered.
            </Text>
          </View>

          <View className="mb-6">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Your Feedback
            </Text>
            <TextInput
              className="bg-white rounded-xl p-4 border border-gray-200 text-base text-gray-900 min-h-[200px]"
              style={{
                textAlignVertical: "top",
                fontFamily: Platform.select({
                  ios: "System",
                  android: "Roboto",
                }),
              }}
              placeholder="Tell us what you think..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={8}
              value={feedback}
              onChangeText={setFeedback}
              editable={!isSubmitting}
            />
            <Text className="text-sm text-gray-500 mt-2">
              {feedback.length} characters
            </Text>
          </View>

          <View className="mb-6 bg-blue-50 rounded-xl p-4 border border-blue-200">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#3B82F6" />
              <View className="ml-3 flex-1">
                <Text className="text-sm font-semibold text-blue-900 mb-1">
                  What happens next?
                </Text>
                <Text className="text-sm text-blue-800 leading-5">
                  Tapping &quot;Send Feedback&quot; will open your email app
                  with a pre-filled message. You can review and edit it before
                  sending. Your app version and device information will be
                  included to help us better assist you.
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSendFeedback}
            disabled={isSubmitting || !feedback.trim()}
            activeOpacity={0.7}
            className={`rounded-xl py-4 px-6 flex-row items-center justify-center ${
              isSubmitting || !feedback.trim() ? "bg-gray-300" : "bg-tab-active"
            }`}
          >
            {isSubmitting ? (
              <>
                <Ionicons name="hourglass-outline" size={20} color="#FFFFFF" />
                <Text className="text-white font-semibold text-base ml-2">
                  Opening Email...
                </Text>
              </>
            ) : (
              <>
                <Ionicons name="mail-outline" size={20} color="#FFFFFF" />
                <Text className="text-white font-semibold text-base ml-2">
                  Send Feedback
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View className="mt-6 bg-white rounded-xl p-4 border border-gray-200">
            <View className="flex-row items-start">
              <Ionicons name="mail" size={20} color="#6B7280" />
              <View className="ml-3 flex-1">
                <Text className="text-sm font-semibold text-gray-900 mb-1">
                  Prefer to email directly?
                </Text>
                <Text className="text-sm text-gray-600">
                  You can also send us an email directly at{" "}
                  <Text className="font-semibold text-primary-blue">
                    gogoapps29@gmail.com
                  </Text>
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
