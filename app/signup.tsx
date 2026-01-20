import { useAuth } from "@/contexts/AuthContext";
import {
    validateConfirmPassword,
    validateEmail,
    validateName,
    validatePassword,
} from "@/utils/validators";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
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

export default function SignUp() {
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validation errors
  const [nameError, setNameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<
    string | undefined
  >();

  // Track if fields have been touched
  const [nameTouched, setNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  const handleNameChange = (value: string) => {
    setName(value);
    if (nameTouched) {
      const validation = validateName(value);
      setNameError(validation.error);
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (emailTouched) {
      const validation = validateEmail(value);
      setEmailError(validation.error);
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (passwordTouched) {
      const validation = validatePassword(value);
      setPasswordError(validation.error);
    }
    // Also validate confirm password if it's been touched
    if (confirmPasswordTouched && confirmPassword) {
      const confirmValidation = validateConfirmPassword(value, confirmPassword);
      setConfirmPasswordError(confirmValidation.error);
    }
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    if (confirmPasswordTouched) {
      const validation = validateConfirmPassword(password, value);
      setConfirmPasswordError(validation.error);
    }
  };

  const handleSignUp = async () => {
    // Mark all fields as touched
    setNameTouched(true);
    setEmailTouched(true);
    setPasswordTouched(true);
    setConfirmPasswordTouched(true);

    // Validate all fields
    const nameValidation = validateName(name);
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);
    const confirmPasswordValidation = validateConfirmPassword(
      password,
      confirmPassword
    );

    setNameError(nameValidation.error);
    setEmailError(emailValidation.error);
    setPasswordError(passwordValidation.error);
    setConfirmPasswordError(confirmPasswordValidation.error);

    // Check if form is valid
    if (
      !nameValidation.isValid ||
      !emailValidation.isValid ||
      !passwordValidation.isValid ||
      !confirmPasswordValidation.isValid
    ) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      await signUp(email, password, name.trim());
      setIsLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Success",
        "Account created successfully! Please sign in to continue.",
        [
          {
            text: "OK",
            onPress: () => {
              router.push("/signin");
            },
          },
        ]
      );
    } catch (error: any) {
      setIsLoading(false);
      const errorMessage =
        error?.message || "Failed to sign up. Please try again.";
      Alert.alert("Error", errorMessage);
    }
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
            router.push("/terms-of-service");
          },
        },
      ]
    );
  };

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
        <Text className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Create your VibeGen account
        </Text>

        {/* Name Input */}
        <View className="mb-4">
          <Text className="text-base font-medium text-gray-900 mb-2">Name</Text>
          <TextInput
            value={name}
            onChangeText={handleNameChange}
            onBlur={() => {
              setNameTouched(true);
              const validation = validateName(name);
              setNameError(validation.error);
            }}
            placeholder="Enter your name"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            blurOnSubmit={false}
            className="bg-white rounded-xl px-4 py-4 text-gray-900"
            style={{
              borderWidth: 1,
              borderColor: nameError ? "#EF4444" : "#E5E7EB",
            }}
          />
          {nameError && (
            <Text className="text-red-500 text-sm mt-1">{nameError}</Text>
          )}
        </View>

        {/* Email Input */}
        <View className="mb-4">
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
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            blurOnSubmit={false}
            className="bg-white rounded-xl px-4 py-4 text-gray-900"
            style={{
              borderWidth: 1,
              borderColor: emailError ? "#EF4444" : "#E5E7EB",
            }}
          />
          {emailError && (
            <Text className="text-red-500 text-sm mt-1">{emailError}</Text>
          )}
        </View>

        {/* Password Input */}
        <View className="mb-4">
          <Text className="text-base font-medium text-gray-900 mb-2">
            Password
          </Text>
          <View className="relative">
            <TextInput
              value={password}
              onChangeText={handlePasswordChange}
              onBlur={() => {
                setPasswordTouched(true);
                const validation = validatePassword(password);
                setPasswordError(validation.error);
              }}
              placeholder="Enter your password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password-new"
              textContentType="newPassword"
              returnKeyType="next"
              blurOnSubmit={false}
              className="bg-white rounded-xl px-4 py-4 pr-12 text-gray-900"
              style={{
                borderWidth: 1,
                borderColor: passwordError ? "#EF4444" : "#E5E7EB",
              }}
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
                const validation = validateConfirmPassword(
                  password,
                  confirmPassword
                );
                setConfirmPasswordError(validation.error);
              }}
              placeholder="Confirm your password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password-new"
              textContentType="newPassword"
              returnKeyType="done"
              blurOnSubmit={true}
              onSubmitEditing={handleSignUp}
              className="bg-white rounded-xl px-4 py-4 pr-12 text-gray-900"
              style={{
                borderWidth: 1,
                borderColor: confirmPasswordError ? "#EF4444" : "#E5E7EB",
              }}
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

        {/* Terms of Service */}
        <View className="mb-6 items-center justify-center flex-row">
          <Text className="text-sm text-gray-600 text-center">
            By signing up, you agree to our{" "}
          </Text>
          <TouchableOpacity onPress={handleTermsOfService} activeOpacity={0.7}>
            <Text className="text-primary-blue font-medium underline text-sm">
              Terms of Service
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sign Up Button */}
        <TouchableOpacity
          onPress={handleSignUp}
          disabled={isLoading}
          className={`bg-primary-blue rounded-xl py-4 px-6 flex-row items-center justify-center mb-6 mt-2 min-h-14${
            isLoading ? "opacity-70" : ""
          }`}
          activeOpacity={0.8}
        >
          {isLoading && <ActivityIndicator size="small" color="white" />}
          <Text className="text-white font-semibold text-lg ml-2">Sign Up</Text>
        </TouchableOpacity>

        {/* Log In Link */}
        <View className="flex-row justify-center items-center">
          <Text className="text-gray-600 text-base">
            Already have an account?{" "}
          </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/signin");
            }}
            activeOpacity={0.7}
          >
            <Text className="text-primary-blue font-semibold text-base underline">
              Log In
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
