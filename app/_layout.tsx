import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { RevenueCatProvider } from "@/contexts/RevenueCatContext";
import { checkEnvironmentVariables } from "@/utils/checkEnvVars";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../app/globals.css";

function RootLayoutNav() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="subscription" options={{ animation: "none" }} />
      <Stack.Screen
        name="subscription-yearly"
        options={{ animation: "none" }}
      />
      <Stack.Screen
        name="privacy-policy"
        options={{
          headerShown: false,
          animation: "default",
        }}
      />
      <Stack.Screen
        name="terms-of-service"
        options={{
          headerShown: false,
          animation: "default",
        }}
      />
      <Stack.Screen
        name="help-center"
        options={{
          headerShown: false,
          animation: "default",
        }}
      />
      <Stack.Screen
        name="send-feedback"
        options={{
          headerShown: false,
          animation: "default",
        }}
      />
      {user ? (
        <>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="results"
            options={{
              presentation: "modal",
              headerShown: false,
              animation: "slide_from_bottom",
            }}
          />
          <Stack.Screen
            name="details"
            options={{
              presentation: "modal",
              headerShown: false,
              animation: "slide_from_bottom",
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="signin"
            options={{
              headerShown: false,
              animation: "default",
            }}
          />
          <Stack.Screen
            name="signup"
            options={{
              headerShown: false,
              animation: "default",
            }}
          />
          <Stack.Screen
            name="forgot-password"
            options={{
              headerShown: false,
              animation: "default",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="reset-password"
            options={{
              headerShown: false,
              animation: "default",
              presentation: "modal",
            }}
          />
        </>
      )}
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // Check environment variables on app start (for debugging)
    const envCheck = checkEnvironmentVariables();
    if (!envCheck.allPresent) {
      console.error("❌ Missing environment variables:", envCheck);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RevenueCatProvider>
          <RootLayoutNav />
        </RevenueCatProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
