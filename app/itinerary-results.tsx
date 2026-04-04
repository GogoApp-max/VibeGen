import { getStopType } from "@/constants/stopTypes";
import { isBroadLocation } from "@/utils/vibeScore";
import { useAuth } from "@/contexts/AuthContext";
import { ItineraryStop, TransitToNext } from "@/services/itinerary";
import { deleteItinerary, saveItinerary } from "@/services/savedItineraries";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Fragment, useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

function transitIcon(mode: TransitToNext["mode"]): string {
  switch (mode) {
    case "walk":
      return "walk-outline";
    case "taxi":
      return "car-outline";
    case "subway":
      return "subway-outline";
    case "bus":
      return "bus-outline";
    case "tram":
      return "train-outline";
    default:
      return "navigate-outline";
  }
}

export default function ItineraryResults() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    itinerary: string;
    templateId: string;
    templateTitle: string;
    location: string;
    budget: string;
    savedItineraryId?: string;
  }>();

  const stops: ItineraryStop[] = params.itinerary
    ? JSON.parse(params.itinerary)
    : [];

  const templateTitle = params.templateTitle ?? "Date Night";
  const location = params.location ?? "";
  const budget = params.budget ?? "";

  const { t } = useTranslation();

  const [expandedBackups, setExpandedBackups] = useState<Set<number>>(
    new Set(),
  );
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  // currentSavedId tracks the Supabase row ID — non-null means the plan is saved
  const [currentSavedId, setCurrentSavedId] = useState<string | null>(
    params.savedItineraryId ?? null,
  );

  const isSaved = currentSavedId !== null;

  const toggleBackup = (index: number) => {
    setExpandedBackups((prev) => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  };

  const handleBookmarkPress = async () => {
    if (!user) {
      Alert.alert(t("itineraryResults.signInTitle"), t("itineraryResults.signInMsg"));
      return;
    }

    if (isSaved && currentSavedId) {
      Alert.alert(
        t("itineraryResults.removePlanTitle"),
        t("itineraryResults.removePlanMsg"),
        [
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("itineraryResults.remove"),
            style: "destructive",
            onPress: async () => {
              try {
                await deleteItinerary(currentSavedId);
                setCurrentSavedId(null);
              } catch (error: any) {
                Alert.alert(
                  t("common.error"),
                  error?.message || t("itineraryResults.failedRemove"),
                );
              }
            },
          },
        ],
      );
      return;
    }

    if (isSaving) return;
    setIsSaving(true);
    try {
      const newId = await saveItinerary(user.id, {
        templateId: params.templateId ?? "",
        templateTitle,
        location,
        budget,
        stops,
      });
      setCurrentSavedId(newId);
      Alert.alert(
        t("itineraryResults.savedTitle"),
        t("itineraryResults.savedMsg"),
      );
    } catch (error: any) {
      Alert.alert(t("common.error"), error?.message || t("itineraryResults.failedSave"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleViewDetails = (stop: ItineraryStop) => {
    const venue = stop.primary;
    router.push({
      pathname: "/details",
      params: {
        location,
        recommendation: JSON.stringify({
          id: `itinerary-${venue.name}-${venue.address}`.replace(/\s/g, "-"),
          name: venue.name,
          description: venue.vibeSummary,
          distance: venue.distanceFromLocation ?? "",
          imageUrl: (venue.images ?? [])[0] ?? "",
          images: venue.images ?? [],
          isSaved: false,
          address: venue.address,
          tags: venue.tags,
          category: venue.category,
          website: venue.website,
          openHours: venue.openHours,
          phoneNumber: venue.phoneNumber,
          vibeMatch: venue.vibeMatch,
          whyThisVibe: venue.whyThisVibe,
          crowdLevel: venue.crowdLevel,
          distanceFromLocation: venue.distanceFromLocation,
          estimatedCost: venue.estimatedCost,
          conversationStarters: venue.conversationStarters,
          reservationNeeded: venue.reservationNeeded,
          dressvibe: venue.dressvibe,
          signatureItem: venue.signatureItem,
          googleRating: venue.googleRating,
          reviewCount: venue.reviewCount,
          scenarioFitScore: venue.scenarioFitScore,
          trendingOn: venue.trendingOn,
          socialProof: venue.socialProof,
          backupSpot: stop.backup
            ? {
                name: stop.backup.name,
                description: stop.backup.description,
                distance: "Nearby",
                address: stop.backup.address,
              }
            : undefined,
        }),
      },
    });
  };

  const resolveStopQuery = (stop: ItineraryStop): string => {
    const addr = stop.primary.address?.trim();
    if (addr) return encodeURIComponent(addr);
    // Fall back to venue name + city when address is missing
    const name = stop.primary.name?.trim();
    if (name) return encodeURIComponent(location ? `${name}, ${location}` : name);
    return "";
  };

  const handleOpenInMaps = () => {
    if (stops.length === 0) return;

    const queries = stops.map(resolveStopQuery).filter(Boolean);

    if (queries.length === 0) {
      Alert.alert(
        t("itineraryResults.locationsUnavailableTitle"),
        t("itineraryResults.locationsUnavailableMsg"),
      );
      return;
    }

    const origin = queries[0];
    const destination = queries[queries.length - 1];
    const waypoints = queries.slice(1, -1).join("|");

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
    if (waypoints) url += `&waypoints=${waypoints}`;

    Linking.openURL(url);
  };

  return (
    <SafeAreaView className="flex-1 bg-dategen-bg" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-3">
        <TouchableOpacity
          onPress={() => router.back()}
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

        <View className="flex-1 items-center">
          <Text className="text-base font-bold text-dategen-dark">
            {templateTitle}
          </Text>
          <Text className="text-xs text-gray-400 font-medium">
            {t("itineraryResults.datePlan")}
          </Text>
        </View>

        {/* Bookmark button */}
        <TouchableOpacity
          onPress={handleBookmarkPress}
          disabled={isSaving}
          className="w-9 h-9 rounded-full bg-white items-center justify-center"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Ionicons
            name={isSaved ? "bookmark" : "bookmark-outline"}
            size={20}
            color={isSaved ? "#E8739A" : "#1A1A2E"}
          />
        </TouchableOpacity>
      </View>

      {/* Location + budget pill */}
      <View className="px-5 pb-4">
        <View
          className="flex-row items-center self-start bg-white rounded-full px-4 py-2 gap-2"
          style={{ borderWidth: 1, borderColor: "#F3E8EE" }}
        >
          <Ionicons name="location-outline" size={13} color="#E8739A" />
          <Text className="text-xs font-semibold text-dategen-dark">
            {location}
          </Text>
          <View className="w-px h-3 bg-gray-200" />
          <Ionicons name="cash-outline" size={13} color="#E8739A" />
          <Text className="text-xs font-semibold text-dategen-dark">
            {budget}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
      >
        {stops.length > 0 ? (
          <>
            {stops.map((stop, idx) => {
              const stopType =
                getStopType(stop.stopType) ??
                getStopType(stop.stopType.toLowerCase().replace(/\s+/g, "-"));
              const venue = stop.primary;
              const validImages = (venue.images ?? []).filter(
                (url) => !failedImages.has(url),
              );
              const hasImage = validImages.length > 0;
              const isLast = idx === stops.length - 1;
              const backupExpanded = expandedBackups.has(idx);
              const transit = stop.transitToNext;

              return (
                <Fragment key={idx}>
                  {/* ── Stop card row ── */}
                  <View className="flex-row">
                    {/* Timeline spine */}
                    <View className="items-center mr-4" style={{ width: 36 }}>
                      {/* Step circle */}
                      <View
                        className="w-9 h-9 rounded-full items-center justify-center bg-dategen-pink"
                        style={{ zIndex: 1 }}
                      >
                        {stopType ? (
                          <Ionicons
                            name={stopType.icon as any}
                            size={16}
                            color="#E8739A"
                          />
                        ) : (
                          <Text className="text-sm font-bold text-dategen-accent">
                            {idx + 1}
                          </Text>
                        )}
                      </View>

                      {/* Connector line — fills full card row height */}
                      {!isLast && (
                        <View
                          style={{
                            width: 2,
                            flex: 1,
                            marginTop: 4,
                            backgroundColor: "#F2C4CE",
                          }}
                        />
                      )}
                    </View>

                    {/* Card */}
                    <View
                      className="flex-1 mb-2"
                      style={{
                        borderRadius: 20,
                        backgroundColor: "#FFFFFF",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.08,
                        shadowRadius: 12,
                        elevation: 4,
                        overflow: "hidden",
                      }}
                    >
                      {/* Stop type label */}
                      <View className="flex-row items-center px-4 pt-3 pb-1 gap-1.5">
                        <Text className="text-xs font-bold tracking-widest uppercase text-dategen-accent">
                          {stopType?.label ?? stop.stopType}
                        </Text>
                        <Text className="text-xs font-bold tracking-widest uppercase text-gray-300">
                          {t("itineraryResults.stopNumber", { number: idx + 1 })}
                        </Text>
                      </View>

                      {/* Hero image */}
                      <View
                        style={{ aspectRatio: 16 / 9, position: "relative" }}
                      >
                        {hasImage ? (
                          <Image
                            source={{ uri: validImages[0] }}
                            style={{ width: "100%", height: "100%" }}
                            contentFit="cover"
                            transition={200}
                            onError={() =>
                              setFailedImages((prev) =>
                                new Set(prev).add(validImages[0]),
                              )
                            }
                          />
                        ) : (
                          <View className="w-full h-full bg-gray-100 items-center justify-center">
                            <Ionicons
                              name="image-outline"
                              size={36}
                              color="#D1D5DB"
                            />
                          </View>
                        )}

                        {/* Google rating badge */}
                        {(venue.googleRating ?? 0) > 0 && (
                          <View
                            className="absolute top-3 right-3 flex-row items-center gap-1 rounded-full px-3 py-1.5"
                            style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
                          >
                            <Ionicons name="star" size={12} color="#FFB347" />
                            <Text className="text-xs font-bold text-white">
                              {venue.googleRating!.toFixed(1)}
                            </Text>
                          </View>
                        )}

                        {/* Vibe match bar bottom-left */}
                        {(venue.vibeMatch ?? 0) > 0 && (
                          <View
                            className="absolute bottom-3 left-3 rounded-full overflow-hidden"
                            style={{
                              width: 120,
                              height: 22,
                              backgroundColor: "rgba(0,0,0,0.35)",
                            }}
                          >
                            <View
                              style={{
                                position: "absolute",
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: `${venue.vibeMatch ?? 0}%`,
                                backgroundColor: "#E8739A",
                                borderRadius: 99,
                              }}
                            />
                            <View className="absolute inset-0 flex-row items-center px-2.5 gap-1">
                              <Ionicons name="sparkles" size={10} color="#FFFFFF" />
                              <Text className="text-white text-xs font-bold">
                                {t("itineraryResults.vibeMatch", { percent: venue.vibeMatch })}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>

                      {/* Card body */}
                      <View className="p-4">
                        {/* Name + meta */}
                        <Text
                          className="text-base font-bold text-dategen-dark mb-0.5"
                          numberOfLines={1}
                        >
                          {venue.name}
                        </Text>
                        <Text className="text-xs text-gray-400 mb-3">
                          {[
                            venue.category,
                            isBroadLocation(location) ? undefined : venue.distanceFromLocation,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </Text>

                        {/* Why recommended */}
                        {venue.whyThisVibe ? (
                          <View className="flex-row items-start gap-1.5 mb-3">
                            <View className="mt-0.5">
                              <Ionicons
                                name="checkmark-circle"
                                size={14}
                                color="#E8739A"
                              />
                            </View>
                            <Text
                              className="text-sm text-gray-600 leading-5 flex-1"
                              numberOfLines={2}
                            >
                              {venue.whyThisVibe.split(/[.!]/)[0].trim()}
                            </Text>
                          </View>
                        ) : null}

                        {/* Backup toggle */}
                        {stop.backup?.name && (
                          <TouchableOpacity
                            onPress={() => toggleBackup(idx)}
                            className="flex-row items-center gap-1.5 mb-3 py-2 px-3 rounded-xl"
                            style={{ backgroundColor: "#F9FAFB" }}
                            activeOpacity={0.7}
                          >
                            <Ionicons
                              name="shield-checkmark-outline"
                              size={14}
                              color="#9CA3AF"
                            />
                            <Text className="text-xs text-gray-500 flex-1 font-medium">
                              {t("itineraryResults.backup", { name: stop.backup.name })}
                            </Text>
                            <Ionicons
                              name={
                                backupExpanded ? "chevron-up" : "chevron-down"
                              }
                              size={14}
                              color="#9CA3AF"
                            />
                          </TouchableOpacity>
                        )}

                        {/* Backup expanded */}
                        {backupExpanded && stop.backup && (
                          <View
                            className="rounded-xl p-3 mb-3"
                            style={{ backgroundColor: "#F3F4F6" }}
                          >
                            <Text className="text-xs font-bold text-dategen-dark mb-1">
                              {stop.backup.name}
                            </Text>
                            <Text className="text-xs text-gray-500 leading-4 mb-1">
                              {stop.backup.description}
                            </Text>
                            {stop.backup.address ? (
                              <View className="flex-row items-center gap-1">
                                <Ionicons
                                  name="location-outline"
                                  size={11}
                                  color="#9CA3AF"
                                />
                                <Text
                                  className="text-xs text-gray-400"
                                  numberOfLines={1}
                                >
                                  {stop.backup.address}
                                </Text>
                              </View>
                            ) : null}
                          </View>
                        )}

                        {/* Card actions */}
                        <View className="flex-row gap-2">
                          <TouchableOpacity
                            onPress={() => handleViewDetails(stop)}
                            activeOpacity={0.8}
                            className="flex-1 rounded-full flex-row items-center justify-center bg-dategen-pink"
                            style={{ height: 44 }}
                          >
                            <Text className="text-sm font-bold text-dategen-dark mr-1">
                              {t("itineraryResults.viewDetails")}
                            </Text>
                            <Ionicons
                              name="arrow-forward"
                              size={14}
                              color="#1A1A2E"
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => {
                              const query = resolveStopQuery(stop);
                              if (!query) {
                                Alert.alert(
                                  t("itineraryResults.locationUnavailableTitle"),
                                  t("itineraryResults.locationUnavailableMsg"),
                                );
                                return;
                              }
                              Linking.openURL(
                                `https://www.google.com/maps/search/?api=1&query=${query}`,
                              );
                            }}
                            activeOpacity={0.8}
                            className="w-11 rounded-full items-center justify-center"
                            style={{
                              height: 44,
                              backgroundColor: "#F3F4F6",
                            }}
                          >
                            <Ionicons
                              name="navigate-outline"
                              size={18}
                              color="#1A1A2E"
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* ── Transit row (between stops) ── */}
                  {!isLast && (
                    <View className="flex-row mb-2" style={{ minHeight: 48 }}>
                      {/* Dotted connector line */}
                      <View className="items-center mr-4" style={{ width: 36 }}>
                        <View style={{ flex: 1, alignItems: "center" }}>
                          {Array.from({ length: 6 }).map((_, i) => (
                            <View
                              key={i}
                              style={{
                                width: 2,
                                height: 4,
                                borderRadius: 1,
                                backgroundColor: "#F2C4CE",
                                marginVertical: 1.5,
                              }}
                            />
                          ))}
                        </View>
                      </View>

                      {/* Transit inline label */}
                      {transit ? (
                        <View className="flex-1 justify-center gap-0.5">
                          <View className="flex-row items-center gap-1.5">
                            <Ionicons
                              name={transitIcon(transit.mode) as any}
                              size={12}
                              color="#E8739A"
                            />
                            <Text className="text-xs font-semibold text-dategen-accent">
                              {transit.duration}
                            </Text>
                          </View>
                          {transit.description ? (
                            <Text className="text-xs text-gray-400 leading-4">
                              {transit.description}
                            </Text>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  )}
                </Fragment>
              );
            })}

            {/* Footer */}
            <View className="items-center py-6 gap-3">
              <Image
                source={require("../assets/images/decoration-ribbon.png")}
                style={{ width: 100, height: 70 }}
                contentFit="contain"
              />
              <Text className="text-sm text-gray-400 font-medium text-center">
                {t("itineraryResults.planReady")}
              </Text>

              {/* Get Directions — all stops */}
              <TouchableOpacity
                onPress={handleOpenInMaps}
                activeOpacity={0.82}
                className="rounded-2xl flex-row items-center justify-center bg-dategen-dark self-stretch"
                style={{ height: 56 }}
              >
                <Ionicons name="navigate" size={18} color="#E8739A" />
                <Text className="text-base font-bold text-white ml-2">
                  {t("itineraryResults.getDirections")}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          /* Empty state */
          <View className="items-center justify-center py-16 gap-4">
            <Image
              source={require("../assets/images/decoration-empty.png")}
              style={{ width: 96, height: 96 }}
              contentFit="contain"
            />
            <Text className="text-base font-bold text-dategen-dark">
              {t("itineraryResults.noPlanTitle")}
            </Text>
            <Text className="text-sm text-gray-400 text-center">
              {t("itineraryResults.noPlanMsg")}
            </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              className="rounded-2xl px-6 py-3 bg-dategen-dark"
            >
              <Text className="text-white font-bold">{t("itineraryResults.goBack")}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
