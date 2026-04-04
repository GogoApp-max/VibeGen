import { CURATED_SPOTS } from "@/app/preferences";
import { MapSection } from "@/components/discover/MapSection";
import { BUDGETS, Budget } from "@/constants/discover";
import {
  STOP_CATEGORIES,
  STOP_TYPES,
  getStopType,
} from "@/constants/stopTypes";
import { useAuth } from "@/contexts/AuthContext";
import { useRevenueCat } from "@/contexts/RevenueCatContext";
import { useTranslation } from "react-i18next";
import { generateItinerary } from "@/services/itinerary";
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
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MAX_STOPS = 5;
const MIN_STOPS = 2;

export default function TemplatePreferences() {
  const router = useRouter();
  const { templateId, templateTitle, templateStops } = useLocalSearchParams<{
    templateId: string;
    templateTitle: string;
    templateStops: string;
  }>();
  const { user } = useAuth();
  const { subscriptionTier, isPro } = useRevenueCat();
  const { t } = useTranslation();

  const initialStops: string[] = templateStops ? JSON.parse(templateStops) : [];

  const scrollRef = useRef<ScrollView>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stops, setStops] = useState<string[]>(initialStops);
  const [swapTarget, setSwapTarget] = useState<number | null>(null);
  const [isAddingStop, setIsAddingStop] = useState(false);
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
    if (step === 3) {
      setStep(2);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    } else if (step === 2) {
      setStep(1);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    } else {
      router.back();
    }
  };

  const handleRemoveStop = (index: number) => {
    if (stops.length <= MIN_STOPS) return;
    setStops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveStop = (index: number, direction: "up" | "down") => {
    setStops((prev) => {
      const next = [...prev];
      const target = direction === "up" ? index - 1 : index + 1;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSwapStop = (index: number) => {
    setSwapTarget(index);
    setIsAddingStop(false);
  };

  const handleAddStop = () => {
    if (stops.length >= MAX_STOPS) return;
    setIsAddingStop(true);
    setSwapTarget(null);
  };

  const handleSelectStopType = (stopTypeId: string) => {
    if (isAddingStop) {
      setStops((prev) => [...prev, stopTypeId]);
      setIsAddingStop(false);
    } else if (swapTarget !== null) {
      setStops((prev) =>
        prev.map((s, i) => (i === swapTarget ? stopTypeId : s)),
      );
      setSwapTarget(null);
    }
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
          t("templatePreferences.monthlyLimitTitle"),
          t("templatePreferences.monthlyLimitMsg"),
          [
            { text: t("templatePreferences.notNow"), style: "cancel" },
            { text: t("templatePreferences.goPro"), onPress: () => router.push("/subscription") },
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

      const itineraryStops = await generateItinerary(
        stops,
        selectedBudget?.label ?? "No preference",
        location,
        templateTitle ?? "Date Night",
        excludedPlaces.length > 0 ? excludedPlaces : undefined,
      );

      if (!isPro) {
        await incrementMonthlyRequestCount(user?.id || null, subscriptionTier);
      }

      if (user?.id) {
        saveSearchHistory(
          user.id,
          stops,
          [selectedBudget?.label ?? "No preference"],
          location,
          stops.length,
          itineraryStops.flatMap((s) => [
            { name: s.primary.name, address: s.primary.address ?? "" },
            ...(s.backup ? [{ name: s.backup.name, address: s.backup.address ?? "" }] : []),
          ]),
        );
      }

      const wasLastFreePlan = !isPro && limitRemaining === 1;

      router.push({
        pathname: "/itinerary-results",
        params: {
          itinerary: JSON.stringify(itineraryStops),
          templateId: templateId ?? "",
          templateTitle: templateTitle ?? "Date Night",
          location,
          budget: selectedBudget?.label ?? "",
        },
      });

      if (wasLastFreePlan) {
        setTimeout(() => {
          Alert.alert(
            t("templatePreferences.lastPlanTitle"),
            t("templatePreferences.lastPlanMsg"),
            [
              { text: t("templatePreferences.maybeLater"), style: "cancel" },
              { text: t("templatePreferences.goPro"), onPress: () => router.push("/subscription") },
            ],
          );
        }, 1200);
      }
    } catch {
      Alert.alert(
        t("templatePreferences.couldntBuildTitle"),
        t("templatePreferences.couldntBuildMsg"),
        [{ text: t("common.ok") }],
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const swapModalVisible = swapTarget !== null || isAddingStop;
  const currentSwapStopId = swapTarget !== null ? stops[swapTarget] : undefined;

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
          {templateTitle ?? "Date Planner"}
        </Text>

        <View className="w-9" />
      </View>

      {/* Progress dots */}
      <View className="flex-row justify-center gap-2 pb-6">
        {([1, 2, 3] as const).map((s) => (
          <View
            key={s}
            className="rounded-full"
            style={{
              width: step === s ? 24 : 8,
              height: 6,
              backgroundColor: step === s ? "#E8739A" : "#D1D5DB",
            }}
          />
        ))}
      </View>

      {/* ── Step 1: Customise stops ── */}
      {step === 1 && (
        <>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          >
            <View className="px-5 mb-6">
              <Text className="text-xs font-bold tracking-widest uppercase mb-2 text-dategen-accent">
                {t("templatePreferences.step1of3")}
              </Text>
              <Text className="text-3xl font-extrabold text-dategen-dark leading-tight mb-1">
                {t("templatePreferences.customiseHeading")}
              </Text>
              <Text className="text-sm text-gray-400 font-medium">
                {t("templatePreferences.customiseSubheading")}
              </Text>
            </View>

            {/* Stop list */}
            <View className="px-5">
              {stops.map((stopId, idx) => {
                const stop = getStopType(stopId);
                if (!stop) return null;
                return (
                  <View key={`${stopId}-${idx}`}>
                    <View
                      className="flex-row items-center rounded-2xl p-4 bg-white"
                      style={{
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.05,
                        shadowRadius: 4,
                        elevation: 1,
                      }}
                    >
                      {/* Step number */}
                      <View className="w-8 h-8 rounded-full items-center justify-center mr-3 bg-dategen-pink">
                        <Text className="text-xs font-bold text-dategen-accent">
                          {idx + 1}
                        </Text>
                      </View>

                      {/* Icon + label */}
                      <Ionicons
                        name={stop.icon as any}
                        size={18}
                        color="#1A1A2E"
                        style={{ marginRight: 8 }}
                      />
                      <Text className="text-sm font-bold text-dategen-dark flex-1">
                        {t(`stopTypes.${stop.id}`, { defaultValue: stop.label })}
                      </Text>

                      {/* Swap type */}
                      <TouchableOpacity
                        onPress={() => handleSwapStop(idx)}
                        className="rounded-full px-3 py-1.5 mr-2"
                        style={{ backgroundColor: "#F3F4F6" }}
                      >
                        <Text className="text-xs font-semibold text-gray-500">
                          {t("templatePreferences.swap")}
                        </Text>
                      </TouchableOpacity>

                      {/* Remove */}
                      <TouchableOpacity
                        onPress={() => handleRemoveStop(idx)}
                        disabled={stops.length <= MIN_STOPS}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name="close-circle"
                          size={20}
                          color={
                            stops.length <= MIN_STOPS ? "#E5E7EB" : "#D1D5DB"
                          }
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Between-card reorder button */}
                    {idx < stops.length - 1 && (
                      <View className="flex-row items-center py-2">
                        <View className="flex-1 h-px bg-gray-200" />
                        <TouchableOpacity
                          onPress={() => handleMoveStop(idx, "down")}
                          className="mx-3 w-8 h-8 rounded-full items-center justify-center"
                          style={{ backgroundColor: "#F3F4F6" }}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name="swap-vertical-outline"
                            size={16}
                            color="#9CA3AF"
                          />
                        </TouchableOpacity>
                        <View className="flex-1 h-px bg-gray-200" />
                      </View>
                    )}
                  </View>
                );
              })}

              {/* Add stop */}
              {stops.length < MAX_STOPS && (
                <TouchableOpacity
                  onPress={handleAddStop}
                  className="flex-row items-center justify-center rounded-2xl py-3 mt-3"
                  style={{
                    borderWidth: 1.5,
                    borderColor: "#E8739A",
                    borderStyle: "dashed",
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={18}
                    color="#E8739A"
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-sm font-bold text-dategen-accent">
                    {t("templatePreferences.addStop")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>

          {/* Step 1 CTA */}
          <View
            className="absolute bottom-0 left-0 right-0 bg-dategen-bg"
            style={{ paddingBottom: 36, paddingTop: 16, paddingHorizontal: 20 }}
          >
            <TouchableOpacity
              onPress={() => {
                setStep(2);
                scrollRef.current?.scrollTo({ y: 0, animated: false });
              }}
              activeOpacity={0.82}
              className="rounded-2xl flex-row items-center justify-center bg-dategen-dark"
              style={{ height: 56 }}
            >
              <Text className="text-base font-bold text-white">{t("templatePreferences.continue")}</Text>
              <Ionicons
                name="arrow-forward"
                size={16}
                color="#FFFFFF"
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* ── Step 2: Location ── */}
      {step === 2 && (
        <>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          >
            <View className="px-5 mb-6">
              <Text className="text-xs font-bold tracking-widest uppercase mb-2 text-dategen-accent">
                {t("templatePreferences.step2of3")}
              </Text>
              <Text className="text-3xl font-extrabold text-dategen-dark leading-tight mb-1">
                {t("templatePreferences.whereHeading")}
              </Text>
              <Text className="text-sm text-gray-400 font-medium">
                {t("templatePreferences.whereSubheading")}
              </Text>
            </View>

            {/* Near You */}
            <View className="px-5 mb-4">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                {t("templatePreferences.nearYou")}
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
                  {t("templatePreferences.locationUnavailable")}
                </Text>
              )}
            </View>

            {/* Popular spots */}
            <View className="px-5 mb-6">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                {t("templatePreferences.popular")}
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
                  {t("templatePreferences.areaSet")}{" "}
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
                  {t("templatePreferences.tapToPickSpot")}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Step 2 CTA */}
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
                onPress={() => {
                  if (!location) return;
                  setStep(3);
                  scrollRef.current?.scrollTo({ y: 0, animated: false });
                }}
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
                  {t("templatePreferences.continue")}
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
      )}

      {/* ── Step 3: Budget ── */}
      {step === 3 && (
        <>
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          >
            <View className="px-5 mb-8">
              <Text className="text-xs font-bold tracking-widest uppercase mb-2 text-dategen-accent">
                {t("templatePreferences.step3of3")}
              </Text>
              <View className="flex-row items-center gap-2 mb-1">
                <Text className="text-3xl font-extrabold text-dategen-dark leading-tight">
                  {t("templatePreferences.budgetHeading")}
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
                {t("templatePreferences.budgetSkip")}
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
                <Ionicons name="trail-sign-outline" size={13} color="#E8739A" style={{ flexShrink: 0 }} />
                <Text className="text-xs font-semibold text-dategen-dark" numberOfLines={1} style={{ flexShrink: 0 }}>
                  {t("templatePreferences.stopsCount", { count: stops.length })}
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

          {/* Step 3 CTA */}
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
                  {t("templatePreferences.lastFreePlan")}
                </Text>
              </View>
            )}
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
                      {t("templatePreferences.buildingPlan")}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text className="text-base font-bold text-white">
                      {t("templatePreferences.generateItinerary")}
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

      {/* ── Swap / Add stop modal ── */}
      <Modal
        visible={swapModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setSwapTarget(null);
          setIsAddingStop(false);
        }}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {
            setSwapTarget(null);
            setIsAddingStop(false);
          }}
          className="flex-1"
          style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {}}
            className="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white"
            style={{ paddingBottom: 40 }}
          >
            {/* Handle */}
            <View className="items-center pt-3 pb-4">
              <View className="w-10 h-1 rounded-full bg-gray-200" />
            </View>

            <Text className="text-base font-bold text-dategen-dark px-5 mb-4">
              {isAddingStop
                ? t("templatePreferences.addStop")
                : t("templatePreferences.swapWith", {
                    name: t(`stopTypes.${currentSwapStopId ?? ""}`, {
                      defaultValue: getStopType(currentSwapStopId ?? "")?.label ?? "",
                    }),
                  })}
            </Text>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 380 }}
              contentContainerStyle={{ paddingBottom: 8 }}
            >
              {STOP_CATEGORIES.map((cat) => {
                const typesInCat = STOP_TYPES.filter(
                  (s) => s.category === cat.id,
                );
                return (
                  <View key={cat.id} className="px-5 mb-4">
                    <Text className="text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">
                      {t(`stopCategories.${cat.id}`, { defaultValue: cat.label })}
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                      {typesInCat.map((stopType) => {
                        const isCurrentStop =
                          swapTarget !== null &&
                          stops[swapTarget] === stopType.id;
                        return (
                          <TouchableOpacity
                            key={stopType.id}
                            onPress={() => handleSelectStopType(stopType.id)}
                            disabled={isCurrentStop}
                            activeOpacity={0.75}
                            className="flex-row items-center gap-1.5 rounded-full px-3 py-2"
                            style={{
                              backgroundColor: isCurrentStop
                                ? "#F3F4F6"
                                : "#FCE3EC",
                              borderWidth: 1,
                              borderColor: isCurrentStop
                                ? "#E5E7EB"
                                : "#F2C4CE",
                            }}
                          >
                            <Ionicons
                              name={stopType.icon as any}
                              size={13}
                              color={isCurrentStop ? "#9CA3AF" : "#C0496A"}
                            />
                            <Text
                              className="text-xs font-semibold"
                              style={{
                                color: isCurrentStop ? "#9CA3AF" : "#C0496A",
                              }}
                            >
                              {t(`stopTypes.${stopType.id}`, { defaultValue: stopType.label })}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
