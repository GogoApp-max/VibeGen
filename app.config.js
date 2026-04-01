export default {
  expo: {
    name: "DateGen",
    slug: "vibegen",
    version: "1.1.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "vibegen",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.gogoapps.vibegen",
      buildNumber: "14",
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "",
      },
      infoPlist: {
        CFBundleIconName: "AppIcon",
        UISupportedInterfaceOrientations: [
          "UIInterfaceOrientationPortrait",
          "UIInterfaceOrientationPortraitUpsideDown",
          "UIInterfaceOrientationLandscapeLeft",
          "UIInterfaceOrientationLandscapeRight",
        ],
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: false,
          NSExceptionDomains: {
            "generativelanguage.googleapis.com": {
              NSIncludesSubdomains: true,
              NSTemporaryExceptionAllowsInsecureHTTPLoads: false,
            },
            "maps.googleapis.com": {
              NSIncludesSubdomains: true,
              NSTemporaryExceptionAllowsInsecureHTTPLoads: false,
            },
            "supabase.co": {
              NSIncludesSubdomains: true,
              NSTemporaryExceptionAllowsInsecureHTTPLoads: false,
            },
          },
        },
        ITSAppUsesNonExemptEncryption: false,
        // Location permissions (REQUIRED for release builds)
        NSLocationWhenInUseUsageDescription:
          "DateGen needs your location to show nearby recommendations and help you discover places.",
        NSLocationAlwaysAndWhenInUseUsageDescription:
          "DateGen needs your location to show nearby recommendations and help you discover places.",
        NSLocationAlwaysUsageDescription:
          "DateGen needs your location to show nearby recommendations and help you discover places.",
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/icon.png",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: "com.gogoapps.vibegen",
    },
    web: {
      output: "static",
      favicon: "./assets/images/icon.png",
    },
    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: {
            backgroundColor: "#000000",
          },
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: "9b04d9ad-a4df-45a6-850a-bd87a49e7f8e",
      },
      // Environment variables will be available via process.env at build time
      // Use empty string fallback to prevent undefined values that cause Hermes crashes
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || "",
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "",
      revenueCatApiKey: process.env.EXPO_PUBLIC_REVENUECAT_API_KEY || "",
      geminiApiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY || "",
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "",
      // Legal document URLs for App Store Connect
      privacyPolicyUrl:
        "https://gogoapp-max.github.io/VibeGen-terms/privacy-policy.html",
      termsOfServiceUrl:
        "https://gogoapp-max.github.io/VibeGen-terms/terms-of-service.html",
    },
  },
};
