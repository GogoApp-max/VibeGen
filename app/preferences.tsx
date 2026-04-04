import { MapSection } from "@/components/discover/MapSection";
import { BUDGETS, Budget } from "@/constants/discover";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { generateVibeRecommendations } from "@/services/gemini";
import {
  getExcludedPlacesFromHistory,
  saveSearchHistory,
} from "@/services/searchHistory";
import { reverseGeocode } from "@/utils/geocoding";
import {
  EXCLUDE_RECENT_DAYS,
  getExcludeRecentPreference,
} from "@/utils/excludeRecentPreference";
import {
  checkMonthlyRequestLimit,
  incrementMonthlyRequestCount,
} from "@/utils/monthlyRequestTracker";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export const CURATED_SPOTS = [
  "Tokyo",
  "Paris",
  "NYC",
  "London",
  "Shanghai",
  "Barcelona",
  "Singapore",
  "Amsterdam",
  "Sydney",
];

export default function Preferences() {
  const router = useRouter();
  const { t } = useTranslation();
  const { scenarioId, scenarioLabel } = useLocalSearchParams<{
    scenarioId: string;
    scenarioLabel: string;
  }>();
  const { user } = useAuth();
  const { subscriptionTier, isPro } = useRevenueCat();

  const scrollRef = useRef<ScrollView>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [location, setLocation] = useState("");
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);
  const [loadingCity, setLoadingCity] = useState(true);
  const [limitRemaining, setLimitRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (isPro) return;
    checkMonthlyRequestLimit(user?.id || null, subscriptionTier || "FREE").then(
      (status) => setLimitRemaining(status.remaining),
    );
  }, [user?.id, subscriptionTier, isPro]);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const result = await reverseGeocode(
          pos.coords.latitude,
          pos.coords.longitude,
        );
        const city = result.address.split(",")[0].trim();
        setDetectedCity(city);
      } catch {
        // silent — fall back to curated list only
      } finally {
        setLoadingCity(false);
      }
    })();
  }, []);

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    } else {
      router.back();
    }
  };

  const handleContinue = () => {
    if (!location) return;
    setStep(2);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleGenerate = async () => {
    if (isGenerating) return;

    if (!isPro) {
      const limitCheck = await checkMonthlyRequestLimit(
        user?.id || null,
        subscriptionTier || "FREE",
      );
      if (!limitCheck.allowed) {
        Alert.alert(
          t("preferences.monthlyLimitTitle"),
          t("preferences.monthlyLimitMsg"),
          [
            { text: t("preferences.notNow"), style: "cancel" },
            { text: t("preferences.goPro"), onPress: () => router.push("/subscription") },
          ],
        );
        return;
      }
      setLimitRemaining(limitCheck.remaining);
    }

    setIsGenerating(true);
    try {
      let excludedPlaces: Array<{ name: string; address: string }> = [];
      if (user?.id) {
        const excludeRecent = await getExcludeRecentPreference();
        if (excludeRecent) {
          excludedPlaces = await getExcludedPlacesFromHistory(
            user.id,
            EXCLUDE_RECENT_DAYS,
          );
        }
      }

      const recommendations = await generateVibeRecommendations(
        [scenarioLabel ?? scenarioId ?? "Date"],
        [selectedBudget?.label ?? "No preference"],
        3,
        location,
        excludedPlaces.length > 0 ? excludedPlaces : undefined,
      );

      if (!isPro) {
        await incrementMonthlyRequestCount(user?.id || null, subscriptionTier);
      }

      if (user?.id) {
        saveSearchHistory(
          user.id,
          [scenarioLabel ?? scenarioId ?? "Date"],
          [selectedBudget?.label ?? "No preference"],
          location,
          3,
          recommendations.map((r) => ({ name: r.name, address: r.address })),
        );
      }

      const wasLastFreePlan = !isPro && limitRemaining === 1;

      router.push({
        pathname: "/results",
        params: {
          recommendations: JSON.stringify(recommendations),
          location,
          categories: JSON.stringify([scenarioLabel ?? scenarioId]),
          styles: JSON.stringify([selectedBudget?.label ?? "No preference"]),
          filters: JSON.stringify([]),
        },
      });

      if (wasLastFreePlan) {
        setTimeout(() => {
          Alert.alert(
            t("preferences.lastPlanTitle"),
            t("preferences.lastPlanMsg"),
            [
              { text: t("preferences.maybeLater"), style: "cancel" },
              { text: t("preferences.goPro"), onPress: () => router.push("/subscription") },
            ],
          );
        }, 1200);
      }
    } catch {
      Alert.alert(
        t("preferences.couldntFindTitle"),
        t("preferences.couldntFindMsg"),
        [{ text: t("common.ok") }],
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-3">
        <TouchableOpacity
          onPress={handleBack}
          className="w-9 h-9 rounded-full bg-white items-center justify-center"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Ionicons name="chevron-back" size={20} color="#1A1A2E" />
        </TouchableOpacity>

        <Text className="flex-1 text-center text-base font-bold text-dategen-dark">
          {t("preferences.title")}
        </Text>

        <View className="w-9" />
      </View>

      {/* Progress dots */}
      <View className="flex-row justify-center gap-2 pb-6">
        <View
          className="rounded-full"
          style={{
            width: step === 1 ? 24 : 8,
            height: 6,
            backgroundColor: step === 1 ? "#E8739A" : "#D1D5DB",
          }}
        />
        <View
          className="rounded-full"
          style={{
            width: step === 2 ? 24 : 8,
            height: 6,
            backgroundColor: step === 2 ? "#E8739A" : "#D1D5DB",
          }}
        />
      </View>

      {step === 1 ? (
        <>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          >
            {/* Step label + heading */}
            <View className="px-5 mb-6">
              <Text className="text-xs font-bold tracking-widest uppercase mb-2 text-dategen-accent">
                {t("preferences.step1of2")}
              </Text>
              <Text className="text-3xl font-extrabold text-dategen-dark leading-tight mb-1">
                {t("preferences.whereHeading")}
              </Text>
              <Text className="text-sm text-gray-400 font-medium">
                {t("preferences.whereSubheading")}
              </Text>
            </View>

            {/* Near You */}
            <View className="px-5 mb-4">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                {t("preferences.nearYou")}
              </Text>
              {loadingCity ? (
                <ActivityIndicator size="small" color="#E8739A" />
              ) : detectedCity ? (
                (() => {
                  const isSelected = location === detectedCity;
                  return (
                    <TouchableOpacity
                      onPress={() =>
                        setLocation(isSelected ? "" : detectedCity)
                      }
                      activeOpacity={0.75}
                      className="rounded-full px-4 py-2 flex-row items-center gap-1.5 self-start"
                      style={{
                        backgroundColor: isSelected ? "#1A1A2E" : "#FFFFFF",
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#1A1A2E" : "#E5E7EB",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: isSelected ? 3 : 1 },
                        shadowOpacity: isSelected ? 0.12 : 0.05,
                        shadowRadius: isSelected ? 8 : 4,
                        elevation: isSelected ? 4 : 1,
                      }}
                    >
                      <Ionicons
                        name="location-outline"
                        size={12}
                        color={isSelected ? "#E8739A" : "#9CA3AF"}
                      />
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: isSelected ? "#FFFFFF" : "#374151" }}
                      >
                        {detectedCity}
                      </Text>
                    </TouchableOpacity>
                  );
                })()
              ) : (
                <Text className="text-xs text-gray-400">
                  {t("preferences.locationUnavailable")}
                </Text>
              )}
            </View>

            {/* Popular spots */}
            <View className="px-5 mb-6">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                {t("preferences.popular")}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {CURATED_SPOTS.map((spot) => {
                  const isSelected = location === spot;
                  return (
                    <TouchableOpacity
                      key={spot}
                      onPress={() => setLocation(isSelected ? "" : spot)}
                      activeOpacity={0.75}
                      className="rounded-full px-4 py-2"
                      style={{
                        backgroundColor: isSelected ? "#1A1A2E" : "#FFFFFF",
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#1A1A2E" : "#E5E7EB",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: isSelected ? 3 : 1 },
                        shadowOpacity: isSelected ? 0.12 : 0.05,
                        shadowRadius: isSelected ? 8 : 4,
                        elevation: isSelected ? 4 : 1,
                      }}
                    >
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: isSelected ? "#FFFFFF" : "#374151" }}
                      >
                        {spot}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Map */}
            <View className="mx-5 rounded-2xl overflow-hidden">
              <MapSection
                location={location}
                onLocationChange={(loc) => setLocation(loc)}
              />
            </View>

            {location ? (
              <View className="px-5 mt-4 flex-row items-center gap-2">
                <Ionicons name="location" size={14} color="#E8739A" />
                <Text className="text-xs text-gray-400 font-medium">
                  {t("preferences.locationSet")}{" "}
                  <Text className="text-dategen-dark font-bold">
                    {location}
                  </Text>
                </Text>
              </View>
            ) : (
              <View className="px-5 mt-4 flex-row items-center gap-2">
                <Ionicons
                  name="information-circle-outline"
                  size={14}
                  color="#9CA3AF"
                />
                <Text className="text-xs text-gray-400 font-medium">
                  {t("preferences.tapToPickSpot")}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Step 1 CTA */}
          <View
            className="absolute bottom-0 left-0 right-0 bg-dategen-bg"
            style={{ paddingBottom: 36, paddingTop: 16, paddingHorizontal: 20 }}
          >
            <View style={{ position: "relative" }}>
              <Image
                source={
                  location
                    ? require("../assets/images/excited.png")
                    : require("../assets/images/waiting.png")
                }
                style={{
                  width: 64,
                  height: 64,
                  position: "absolute",
                  right: 12,
                  top: -48,
                  zIndex: 10,
                }}
                contentFit="contain"
              />

              <TouchableOpacity
                onPress={handleContinue}
                disabled={!location}
                activeOpacity={0.82}
                className="rounded-2xl flex-row items-center justify-center"
                style={{
                  height: 56,
                  backgroundColor: location ? "#1A1A2E" : "#D1D5DB",
                }}
              >
                <Text
                  className="text-base font-bold"
                  style={{ color: location ? "#FFFFFF" : "#9CA3AF" }}
                >
                  {t("preferences.continue")}
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={16}
                  color={location ? "#FFFFFF" : "#9CA3AF"}
                  style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>
            </View>
          </View>
        </>
      ) : (
        <>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          >
            {/* Step label + heading */}
            <View className="px-5 mb-8">
              <Text className="text-xs font-bold tracking-widest uppercase mb-2 text-dategen-accent">
                {t("preferences.step2of2")}
              </Text>
              <View className="flex-row items-center gap-2 mb-1">
                <Text className="text-3xl font-extrabold text-dategen-dark leading-tight">
                  {t("preferences.setBudget")}
                </Text>
                <View
                  className="rounded-full px-2 py-0.5"
                  style={{ backgroundColor: "#F2C4CE" }}
                >
                  <Text className="text-xs font-semibold text-dategen-accent">
                    {t("common.optional")}
                  </Text>
                </View>
              </View>
              <Text className="text-sm text-gray-400 font-medium">
                {t("preferences.budgetSkip")}
              </Text>
            </View>

            {/* Context pill */}
            <View className="px-5 mb-6">
              <View
                className="flex-row items-center bg-white rounded-full px-4 py-2 gap-2"
                style={{
                  borderWidth: 1,
                  borderColor: "#F3E8EE",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 4,
                  elevation: 1,
                  alignSelf: "flex-start",
                  maxWidth: "100%",
                }}
              >
                <Ionicons name="location-outline" size={13} color="#E8739A" style={{ flexShrink: 0 }} />
                <Text className="text-xs font-semibold text-dategen-dark" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {location}
                </Text>
                <View className="w-px h-3 bg-gray-200" style={{ flexShrink: 0 }} />
                <Ionicons name="sparkles-outline" size={13} color="#E8739A" style={{ flexShrink: 0 }} />
                <Text className="text-xs font-semibold text-dategen-dark" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {scenarioLabel ?? scenarioId}
                </Text>
              </View>
            </View>

            {/* Budget cards */}
            <View className="px-5 gap-3">
              {BUDGETS.map((budget) => {
                const isSelected = selectedBudget?.id === budget.id;
                return (
                  <TouchableOpacity
                    key={budget.id}
                    onPress={() =>
                      setSelectedBudget(isSelected ? null : budget)
                    }
                    activeOpacity={0.75}
                    className="flex-row items-center rounded-2xl p-4"
                    style={{
                      backgroundColor: isSelected ? "#FCE3EC" : "#FFFFFF",
                      borderWidth: 1.5,
                      borderColor: isSelected ? "#E8739A" : "#F3F4F6",
                      shadowColor: isSelected ? "#E8739A" : "#000",
                      shadowOffset: { width: 0, height: isSelected ? 4 : 1 },
                      shadowOpacity: isSelected ? 0.15 : 0.05,
                      shadowRadius: isSelected ? 10 : 4,
                      elevation: isSelected ? 5 : 1,
                    }}
                  >
                    <View
                      className="w-12 h-12 rounded-2xl items-center justify-center mr-4"
                      style={{
                        backgroundColor: isSelected
                          ? "rgba(255,255,255,0.7)"
                          : "#F9FAFB",
                      }}
                    >
                      <Ionicons
                        name={budget.icon as any}
                        size={22}
                        color={isSelected ? "#C0496A" : "#6B7280"}
                      />
                    </View>

                    <View className="flex-1">
                      <Text className="text-sm font-bold text-dategen-dark">
                        {t(`budgets.${budget.id}_label`, { defaultValue: budget.label })}
                      </Text>
                      <Text
                        className="text-xs mt-0.5"
                        style={{ color: isSelected ? "#C0496A" : "#9CA3AF" }}
                      >
                        {t(`budgets.${budget.id}_subtitle`, { defaultValue: budget.subtitle })}
                      </Text>
                    </View>

                    <Text
                      className="text-base font-bold"
                      style={{ color: isSelected ? "#C0496A" : "#D1D5DB" }}
                    >
                      {budget.yen}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Step 2 CTA */}
          <View
            className="absolute bottom-0 left-0 right-0 bg-dategen-bg"
            style={{ paddingBottom: 36, paddingTop: 16, paddingHorizontal: 20 }}
          >
            {!isPro && limitRemaining === 1 && (
              <View className="flex-row items-center gap-1.5 mb-3 px-1">
                <Ionicons
                  name="alert-circle-outline"
                  size={13}
                  color="#D97706"
                />
                <Text
                  className="text-xs font-semibold"
                  style={{ color: "#D97706" }}
                >
                  {t("preferences.lastFreePlan")}
                </Text>
              </View>
            )}
            {/* Mascot peeking above the button */}
            <View style={{ position: "relative" }}>
              <Image
                source={require("../assets/images/excited.png")}
                style={{
                  width: 64,
                  height: 64,
                  position: "absolute",
                  right: 12,
                  top: -48,
                  zIndex: 10,
                }}
                contentFit="contain"
              />

              <TouchableOpacity
                onPress={handleGenerate}
                disabled={isGenerating}
                activeOpacity={0.82}
                className="rounded-2xl flex-row items-center justify-center bg-dategen-dark"
                style={{ height: 56 }}
              >
                {isGenerating ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text className="text-base font-bold text-white ml-2">
                      {t("preferences.findingSpots")}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text className="text-base font-bold text-white">
                      {t("preferences.generatePlan")}
                    </Text>
                    <Ionicons
                      name="sparkles"
                      size={16}
                      color="#FFFFFF"
                      style={{ marginLeft: 8 }}
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
