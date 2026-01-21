import { useAuth } from "@/contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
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

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      await signIn(email, password);
      router.push("/(tabs)");
      // Navigation will happen automatically via auth state change
    } catch (error: any) {
      setIsLoading(false);
      const errorMessage = error?.message || "Failed to sign in. Please try again.";
      Alert.alert("Error", errorMessage);
    }
  };

  const handleForgotPassword = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/forgot-password");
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
            router.replace("/(tabs)");
          }}
          className="mb-6 self-start"
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={28} color="#1F2937" />
        </TouchableOpacity>

        {/* Logo */}
        <View className="items-center mb-8">
          {/* <View className="w-20 h-20 rounded-2xl bg-primary-blue items-center justify-center mb-4">
            <Image
              source={require("../assets/images/icon.png")}
              style={{ width: 80, height: 80 }}
              resizeMode="contain"
            />
          </View> */}
          <Text className="text-3xl font-bold text-gray-900 mb-2">VibeGen</Text>
          <Text className="text-lg font-semibold text-gray-700">
            Let AI generate your next adventure
          </Text>
        </View>

        {/* Email Input */}
        <View className="mb-4">
          <Text className="text-base font-medium text-gray-900 mb-2">
            Email
          </Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            blurOnSubmit={false}
            className="bg-white rounded-xl py-4 px-4 text-gray-900"
            style={{
              borderWidth: 1,
              borderColor: "#E5E7EB",
            }}
          />
        </View>

        {/* Password Input */}
        <View className="mb-2">
          <Text className="text-base font-medium text-gray-900 mb-2">
            Password
          </Text>
          <View className="relative">
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
              returnKeyType="done"
              blurOnSubmit={true}
              onSubmitEditing={handleSignIn}
              className="bg-white rounded-xl px-4 py-4 pr-12 text-gray-900"
              style={{
                borderWidth: 1,
                borderColor: "#E5E7EB",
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
        </View>

        {/* Forgot Password */}
        <TouchableOpacity
          onPress={handleForgotPassword}
          className="self-end mb-6"
          activeOpacity={0.7}
        >
          <Text className="text-primary-blue font-medium text-sm">
            Forgot Password?
          </Text>
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity
          onPress={handleSignIn}
          disabled={isLoading}
          className={`bg-primary-blue rounded-xl py-4 px-6 flex-row items-center justify-center mb-6 mt-2 ${
            isLoading ? "opacity-70" : ""
          }`}
          style={{ minHeight: 56 }}
          activeOpacity={0.8}
        >
          {isLoading && <ActivityIndicator size="small" color="white" />}
          <Text className="text-white font-semibold text-lg ml-2">Login</Text>
        </TouchableOpacity>

        {/* Sign Up Link */}
        <View className="flex-row justify-center items-center mb-8">
          <Text className="text-gray-600 text-base">
            Don&apos;t have an account?{" "}
          </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/signup");
            }}
            activeOpacity={0.7}
          >
            <Text className="text-primary-blue font-semibold text-base underline">
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
