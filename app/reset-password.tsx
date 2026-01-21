import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { validatePassword } from "@/utils/validators";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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

export default function ResetPassword() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { updatePassword, session } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<
    string | undefined
  >();
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingSession, setIsValidatingSession] = useState(true);
  const [sessionValid, setSessionValid] = useState(false);

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const checkSession = async () => {
      try {
        // Check session from context first (updated by AuthContext on PASSWORD_RECOVERY)
        if (session) {
          setSessionValid(true);
          setIsValidatingSession(false);
          return;
        }

        // Also check directly from Supabase
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();
        
        if (currentSession) {
          setSessionValid(true);
          setIsValidatingSession(false);
          return;
        }

        // If no session yet, wait for Supabase to process the deep link
        // The AuthContext should receive PASSWORD_RECOVERY event and update the session
        timeoutId = setTimeout(async () => {
          try {
            const {
              data: { session: checkedSession },
            } = await supabase.auth.getSession();
            setSessionValid(!!checkedSession);
          } catch (error) {
            console.error("Error checking session:", error);
            setSessionValid(false);
          } finally {
            setIsValidatingSession(false);
          }
        }, 2000);
      } catch (error) {
        console.error("Error checking session:", error);
        setSessionValid(false);
        setIsValidatingSession(false);
      }
    };

    // Listen for auth state changes to detect when recovery session is established
    subscription = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      // PASSWORD_RECOVERY event indicates a recovery session was established
      if (event === "PASSWORD_RECOVERY" || currentSession) {
        setSessionValid(true);
        setIsValidatingSession(false);
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      }
    }).data.subscription;

    // Initial check
    checkSession();

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [session]);

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (passwordTouched) {
      const validation = validatePassword(value);
      setPasswordError(validation.error);
    }
    // Also validate confirm password if it's been touched
    if (confirmPasswordTouched && confirmPassword) {
      if (value !== confirmPassword) {
        setConfirmPasswordError("Passwords do not match");
      } else {
        setConfirmPasswordError(undefined);
      }
    }
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    if (confirmPasswordTouched) {
      if (value !== password) {
        setConfirmPasswordError("Passwords do not match");
      } else {
        setConfirmPasswordError(undefined);
      }
    }
  };

  const handleResetPassword = async () => {
    setPasswordTouched(true);
    setConfirmPasswordTouched(true);

    const passwordValidation = validatePassword(password);
    setPasswordError(passwordValidation.error);

    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
    } else {
      setConfirmPasswordError(undefined);
    }

    if (!passwordValidation.isValid || password !== confirmPassword) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);

    try {
      await updatePassword(password.trim());
      setIsLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Sign out after password reset (recovery session should be cleared)
      await supabase.auth.signOut();
      
      Alert.alert(
        "Success",
        "Your password has been reset successfully. Please sign in with your new password.",
        [
          {
            text: "OK",
            onPress: () => {
              router.replace("/signin");
            },
          },
        ]
      );
    } catch (error: any) {
      setIsLoading(false);
      const errorMessage =
        error?.message ||
        "Failed to reset password. The link may have expired. Please request a new one.";
      Alert.alert("Error", errorMessage);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  if (isValidatingSession) {
    return (
      <View
        className="flex-1 items-center justify-center bg-gray-50"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <Text className="text-gray-600 text-base">Validating reset link...</Text>
      </View>
    );
  }

  if (!sessionValid) {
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
          <View className="items-center mb-6">
            <View className="w-20 h-20 rounded-full bg-red-100 items-center justify-center mb-4">
              <Ionicons name="alert-circle" size={48} color="#EF4444" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
              Invalid Reset Link
            </Text>
            <Text className="text-base text-gray-600 text-center px-4 mb-6">
              This password reset link is invalid or has expired. Please request
              a new password reset link.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.replace("/forgot-password");
            }}
            className="bg-primary-blue rounded-xl py-4 px-6 items-center justify-center mb-4"
            activeOpacity={0.8}
          >
            <Text className="text-white font-semibold text-lg">
              Request New Reset Link
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.replace("/signin");
            }}
            className="bg-gray-200 rounded-xl py-4 px-6 items-center justify-center"
            activeOpacity={0.8}
          >
            <Text className="text-gray-900 font-semibold text-lg">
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
            router.replace("/signin");
          }}
          className="mb-6 self-start"
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={28} color="#1F2937" />
        </TouchableOpacity>

        {/* Title */}
        <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
          Reset Password
        </Text>
        <Text className="text-base text-gray-600 mb-8 text-center px-4">
          Enter your new password below.
        </Text>

        {/* Password Input */}
        <View className="mb-4">
          <Text className="text-base font-medium text-gray-900 mb-2">
            New Password
          </Text>
          <View className="relative">
            <TextInput
              value={password}
              onChangeText={handlePasswordChange}
              onBlur={() => {
                setPasswordTouched(true);
                const validation = validatePassword(password);
                setPasswordError(validation.error);
                if (confirmPasswordTouched && password !== confirmPassword) {
                  setConfirmPasswordError("Passwords do not match");
                }
              }}
              placeholder="Enter your new password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password-new"
              className={`bg-white rounded-xl px-4 py-4 pr-12 text-gray-900 border ${
                passwordError ? "border-red-500" : "border-gray-200"
              }`}
            />
            <TouchableOpacity
              onPress={() => {
                setShowPassword(!showPassword);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              className="absolute right-4 top-0 bottom-0 justify-center"
              activeOpacity={0.7}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#9CA3AF"
              />
            </TouchableOpacity>
          </View>
          {passwordError && (
            <Text className="text-red-500 text-sm mt-1">{passwordError}</Text>
          )}
        </View>

        {/* Confirm Password Input */}
        <View className="mb-6">
          <Text className="text-base font-medium text-gray-900 mb-2">
            Confirm Password
          </Text>
          <View className="relative">
            <TextInput
              value={confirmPassword}
              onChangeText={handleConfirmPasswordChange}
              onBlur={() => {
                setConfirmPasswordTouched(true);
                if (confirmPassword !== password) {
                  setConfirmPasswordError("Passwords do not match");
                } else {
                  setConfirmPasswordError(undefined);
                }
              }}
              placeholder="Confirm your new password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoComplete="password-new"
              className={`bg-white rounded-xl px-4 py-4 pr-12 text-gray-900 border ${
                confirmPasswordError ? "border-red-500" : "border-gray-200"
              }`}
            />
            <TouchableOpacity
              onPress={() => {
                setShowConfirmPassword(!showConfirmPassword);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              className="absolute right-4 top-0 bottom-0 justify-center"
              activeOpacity={0.7}
            >
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#9CA3AF"
              />
            </TouchableOpacity>
          </View>
          {confirmPasswordError && (
            <Text className="text-red-500 text-sm mt-1">
              {confirmPasswordError}
            </Text>
          )}
        </View>

        {/* Reset Password Button */}
        <TouchableOpacity
          onPress={handleResetPassword}
          disabled={isLoading}
          className={`bg-primary-blue rounded-xl py-4 px-6 items-center justify-center mb-6${
            isLoading ? "opacity-70" : ""
          }`}
          activeOpacity={0.8}
        >
          <Text className="text-white font-semibold text-lg">
            {isLoading ? "Resetting..." : "Reset Password"}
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
              router.replace("/signin");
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

