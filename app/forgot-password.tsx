import { useAuth } from "@/contexts/AuthContext";
import { validateEmail } from "@/utils/validators";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ForgotPassword() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [emailTouched, setEmailTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (emailTouched) {
      const validation = validateEmail(value);
      setEmailError(validation.error);
    }
  };

  const handleResetPassword = async () => {
    setEmailTouched(true);
    const emailValidation = validateEmail(email);

    setEmailError(emailValidation.error);

    if (!emailValidation.isValid) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);

    try {
      await resetPassword(email.trim());
      setIsLoading(false);
      setEmailSent(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      setIsLoading(false);
      const errorMessage =
        error?.message || "Failed to send reset email. Please try again.";
      Alert.alert("Error", errorMessage);
    }
  };

  if (emailSent) {
    return (
      <KeyboardAvoidingView
        className="flex-1 bg-gray-50"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 40,
            paddingHorizontal: 24,
            flexGrow: 1,
            justifyContent: "center",
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Close Button */}
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            className="mb-6 self-start"
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={28} color="#1F2937" />
          </TouchableOpacity>

          {/* Success Icon */}
          <View className="items-center mb-6">
            <View className="w-20 h-20 rounded-full bg-green-100 items-center justify-center mb-4">
              <Ionicons name="checkmark-circle" size={48} color="#10B981" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
              Check your email
            </Text>
            <Text className="text-base text-gray-600 text-center px-4">
              We&apos;ve sent a password reset link to{" "}
              <Text className="font-semibold">{email}</Text>
            </Text>
          </View>

          {/* Instructions */}
          <View className="bg-blue-50 rounded-xl p-4 mb-6">
            <Text className="text-sm text-gray-700 mb-2">
              <Text className="font-semibold">Next steps:</Text>
            </Text>
            <Text className="text-sm text-gray-600">
              1. Check your email inbox (and spam folder){"\n"}
              2. Click the password reset link{"\n"}
              3. Create a new password{"\n"}
              4. Sign in with your new password
            </Text>
          </View>

          {/* Back to Sign In Button */}
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/signin");
            }}
            className="bg-primary-blue rounded-xl py-4 px-6 items-center justify-center"
            activeOpacity={0.8}
          >
            <Text className="text-white font-semibold text-lg">
              Back to Sign In
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-gray-50"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Close Button */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
          className="mb-6 self-start"
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={28} color="#1F2937" />
        </TouchableOpacity>

        {/* Title */}
        <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
          Forgot Password?
        </Text>
        <Text className="text-base text-gray-600 mb-8 text-center px-4">
          Enter your email address and we&apos;ll send you a link to reset your
          password.
        </Text>

        {/* Email Input */}
        <View className="mb-6">
          <Text className="text-base font-medium text-gray-900 mb-2">
            Email
          </Text>
          <TextInput
            value={email}
            onChangeText={handleEmailChange}
            onBlur={() => {
              setEmailTouched(true);
              const validation = validateEmail(email);
              setEmailError(validation.error);
            }}
            placeholder="Enter your email"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoFocus={true}
            className={`bg-white rounded-xl px-4 py-4 text-gray-900 border ${
              emailError ? "border-red-500" : "border-gray-200"
            }`}
          />
          {emailError && (
            <Text className="text-red-500 text-sm mt-1">{emailError}</Text>
          )}
        </View>

        {/* Send Reset Link Button */}
        <TouchableOpacity
          onPress={handleResetPassword}
          disabled={isLoading}
          className={`bg-primary-blue rounded-xl py-4 px-6 items-center justify-center mb-6${
            isLoading ? "opacity-70" : ""
          }`}
          activeOpacity={0.8}
        >
          <Text className="text-white font-semibold text-lg">
            {isLoading ? "Sending..." : "Send Reset Link"}
          </Text>
        </TouchableOpacity>

        {/* Back to Sign In Link */}
        <View className="flex-row justify-center items-center">
          <Text className="text-gray-600 text-base">
            Remember your password?{" "}
          </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            activeOpacity={0.7}
          >
            <Text className="text-primary-blue font-semibold text-base underline">
              Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
