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
      const subject = encodeURIComponent("DateGen App Feedback");
      const body = encodeURIComponent(
        `Hello DateGen Team,\n\n${feedback}\n\n---\nApp Version: ${appVersion}\nDevice: ${deviceInfo}\nUser: ${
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
    <View className="flex-1 bg-dategen-bg">
      <SettingsHeader title="Send Feedback" showBackButton={true} />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: insets.bottom + 24,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <Text className="text-2xl font-extrabold text-dategen-dark">
              We&apos;d love to hear from you!
            </Text>
            <Text className="text-sm text-gray-400 mt-1">
              Share thoughts, suggestions, or report an issue.
            </Text>
          </View>

          <View className="mb-4">
            <Text className="text-xs font-bold tracking-widest uppercase text-dategen-accent mb-2">
              Your Feedback
            </Text>
            <TextInput
              className="bg-white rounded-2xl p-4 text-sm text-dategen-dark min-h-[180px]"
              style={{
                textAlignVertical: "top",
                borderWidth: 1,
                borderColor: "#F3E8EE",
                fontFamily: Platform.select({
                  ios: "System",
                  android: "Roboto",
                }),
              }}
              placeholder="Tell us what you think..."
              placeholderTextColor="#D1B8C0"
              multiline
              numberOfLines={8}
              value={feedback}
              onChangeText={setFeedback}
              editable={!isSubmitting}
            />
            <Text className="text-xs text-gray-400 mt-1.5 text-right">
              {feedback.length} characters
            </Text>
          </View>

          <View
            className="mb-6 bg-dategen-pink rounded-2xl p-4"
          >
            <View className="flex-row items-start gap-3">
              <View className="w-8 h-8 rounded-xl bg-white items-center justify-center">
                <Ionicons name="information-circle" size={18} color="#E8739A" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-dategen-accentDark mb-1">
                  What happens next?
                </Text>
                <Text className="text-sm text-dategen-accentDark/70 leading-5">
                  Tapping &quot;Send Feedback&quot; opens your email app with a
                  pre-filled message. Your app version and device info will be
                  included automatically.
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSendFeedback}
            disabled={isSubmitting || !feedback.trim()}
            activeOpacity={0.82}
            className={`rounded-2xl flex-row items-center justify-center ${
              isSubmitting || !feedback.trim() ? "bg-gray-200" : "bg-dategen-dark"
            }`}
            style={{ height: 56 }}
          >
            {isSubmitting ? (
              <>
                <Ionicons name="hourglass-outline" size={20} color={isSubmitting || !feedback.trim() ? "#9CA3AF" : "#FFFFFF"} />
                <Text className={`font-bold text-base ml-2 ${isSubmitting || !feedback.trim() ? "text-gray-400" : "text-white"}`}>
                  Opening Email...
                </Text>
              </>
            ) : (
              <>
                <Ionicons name="mail-outline" size={20} color={!feedback.trim() ? "#9CA3AF" : "#E8739A"} />
                <Text className={`font-bold text-base ml-2 ${!feedback.trim() ? "text-gray-400" : "text-white"}`}>
                  Send Feedback
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View
            className="mt-5 bg-white rounded-2xl p-4"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 6,
              elevation: 1,
            }}
          >
            <View className="flex-row items-center gap-3">
              <View className="w-9 h-9 rounded-xl bg-dategen-pink items-center justify-center">
                <Ionicons name="mail" size={18} color="#E8739A" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-dategen-dark mb-0.5">
                  Prefer to email directly?
                </Text>
                <Text className="text-sm text-gray-400">
                  Reach us at{" "}
                  <Text className="font-semibold text-dategen-accent">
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
