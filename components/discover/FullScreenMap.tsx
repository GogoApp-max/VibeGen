import {
  getPlaceDetails,
  PlaceSuggestion,
  reverseGeocode,
  searchPlaces,
} from "@/utils/geocoding";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface FullScreenMapProps {
  visible: boolean;
  onClose: () => void;
  initialLocation: string;
  setCurrentLocation: (location: string) => void;
  onLocationSelect: (location: string) => void;
}

// Default fallback coordinates (Tokyo, Japan)
const DEFAULT_COORDINATES = {
  latitude: 35.6762,
  longitude: 139.6503,
};

export function FullScreenMap({
  visible,
  onClose,
  initialLocation,
  setCurrentLocation,
  onLocationSelect,
}: FullScreenMapProps) {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCoordinate, setSelectedCoordinate] = useState<{
    latitude: number;
    longitude: number;
  }>(DEFAULT_COORDINATES);
  const [region, setRegion] = useState<Region>({
    ...DEFAULT_COORDINATES,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isLocationValidated, setIsLocationValidated] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const hasInitializedLocation = useRef(false);
  const isSelectingLocationRef = useRef(false);

  // Get current location when modal opens - only for map centering, not auto-fill
  useEffect(() => {
    if (visible && !hasInitializedLocation.current) {
      hasInitializedLocation.current = true;
      setIsLoadingLocation(true);

      (async () => {
        try {
          // Request location permissions
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== "granted") {
            if (__DEV__) {
              console.warn("Location permission denied, using default location");
            }
            setIsLoadingLocation(false);
            return;
          }

          // Get current position
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          const { latitude, longitude } = location.coords;
          const newRegion: Region = {
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          };

          // Update region for map centering only, don't auto-fill selected coordinate
          setRegion(newRegion);

          // Animate map to current location
          mapRef.current?.animateToRegion(newRegion, 1000);
        } catch (error) {
          console.error("Error getting current location:", error);
          // Fallback to default coordinates - already set in initial state
        } finally {
          setIsLoadingLocation(false);
        }
      })();
    }

    // Reset initialization flag when modal closes
    if (!visible) {
      hasInitializedLocation.current = false;
    }
  }, [visible, initialLocation]);

  useEffect(() => {
    if (visible) {
      setSearchQuery(""); // Reset search query to empty when modal opens
      setShowSuggestions(false);
      setSuggestions([]);
      setIsLocationValidated(false);
      isSelectingLocationRef.current = false; // Reset selection flag
      // Don't auto-fill selected coordinate - keep it null initially
      setSelectedCoordinate(DEFAULT_COORDINATES);
    } else {
      // Reset search query when modal closes
      setSearchQuery("");
    }
  }, [visible]);

  // Debounced search for place suggestions
  useEffect(() => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Don't search if query is empty, modal is not visible, geocoding is in progress, or we're selecting a location
    if (
      !visible ||
      !searchQuery ||
      searchQuery.trim().length === 0 ||
      isGeocoding ||
      isSelectingLocationRef.current
    ) {
      setSuggestions([]);
      setShowSuggestions(false);
      setIsSearching(false);
      return;
    }

    // Set loading state
    setIsSearching(true);

    // Debounce search by 300ms
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        // Double-check we're not selecting a location
        if (isSelectingLocationRef.current) {
          setIsSearching(false);
          return;
        }
        const results = await searchPlaces(searchQuery);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch (error) {
        console.error("Search error:", error);
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    // Cleanup function
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, visible, isGeocoding]);

  // Check if location looks like coordinates
  const isCoordinateFormat = (text: string): boolean => {
    const coordinatePattern = /^-?\d+\.?\d*,\s*-?\d+\.?\d*$/;
    return coordinatePattern.test(text.trim());
  };

  const handleConfirm = async () => {
    let finalLocation = searchQuery || initialLocation;

    // If location is in coordinate format, try to normalize it to an address
    if (isCoordinateFormat(finalLocation)) {
      const [lat, lng] = finalLocation
        .split(",")
        .map((s) => parseFloat(s.trim()));
      if (!isNaN(lat) && !isNaN(lng)) {
        setIsGeocoding(true);
        try {
          const result = await reverseGeocode(lat, lng);
          finalLocation = result.name; // Use human-readable name instead of coordinates
          if (__DEV__) {
            console.log("Normalized coordinates to address:", finalLocation);
          }
        } catch (error) {
          if (__DEV__) {
            console.warn("Could not geocode coordinates, using as-is:", error);
          }
          // Keep coordinates if geocoding fails - AI can still use them
        } finally {
          setIsGeocoding(false);
        }
      }
    }

    onLocationSelect(finalLocation);
    setCurrentLocation(finalLocation);
    onClose();
  };

  const handleSuggestionSelect = async (suggestion: PlaceSuggestion) => {
    // Clear any pending search timeouts
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }

    // Set flag to prevent search from running
    isSelectingLocationRef.current = true;
    setShowSuggestions(false);
    setSuggestions([]);
    setIsSearching(false);
    setIsGeocoding(true);
    setIsLocationValidated(true); // Mark as validated when selected from dropdown

    try {
      const details = await getPlaceDetails(suggestion.placeId);
      if (details) {
        const newRegion: Region = {
          latitude: details.latitude,
          longitude: details.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setSelectedCoordinate({
          latitude: details.latitude,
          longitude: details.longitude,
        });
        setRegion(newRegion);
        // Animate map to new location
        mapRef.current?.animateToRegion(newRegion, 500);
        setSearchQuery(details.name);
      }
    } catch (error) {
      console.error("Error getting place details:", error);
      setIsLocationValidated(false);
      // Keep the suggestion description if geocoding fails
      setSearchQuery(suggestion.description);
    } finally {
      setIsGeocoding(false);
      // Reset flag after a short delay to ensure search doesn't trigger
      setTimeout(() => {
        isSelectingLocationRef.current = false;
      }, 100);
    }
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    setIsLocationValidated(false); // Reset validation when user types
    if (text.length > 0) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleClear = () => {
    // Clear any pending search timeouts
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }

    // Reset all search-related state
    setSearchQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    setIsLocationValidated(false);
    setIsSearching(false);
    setIsGeocoding(false);
    isSelectingLocationRef.current = false;
  };

  const updateLocationFromCoordinates = async (
    latitude: number,
    longitude: number,
    placeName?: string
  ) => {
    if (!latitude || !longitude) return;

    // Set flag to prevent search from running
    isSelectingLocationRef.current = true;
    setShowSuggestions(false);
    setSuggestions([]);
    setIsSearching(false);
    setSelectedCoordinate({ latitude, longitude });
    setIsGeocoding(true);
    setIsLocationValidated(true); // Mark as validated when location is selected

    try {
      // If placeName is provided (from POI click), use it directly
      if (placeName) {
        setSearchQuery(placeName);
      } else {
        // Otherwise, reverse geocode to get the address
        const result = await reverseGeocode(latitude, longitude);
        setSearchQuery(result.name);
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      setSearchQuery(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      setIsLocationValidated(false); // Not validated if geocoding fails
    } finally {
      setIsGeocoding(false);
      // Reset flag after a short delay to ensure search doesn't trigger
      setTimeout(() => {
        isSelectingLocationRef.current = false;
      }, 100);
    }
  };

  const handleMapPress = async (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    await updateLocationFromCoordinates(latitude, longitude);
  };

  const handlePoiClick = async (event: any) => {
    const { coordinate, name } = event.nativeEvent;
    if (!coordinate || !coordinate.latitude || !coordinate.longitude) return;

    // Immediately update marker to POI location to replace POI icon
    setSelectedCoordinate({
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
    });

    // Update region and animate map
    const newRegion: Region = {
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
    setRegion(newRegion);
    mapRef.current?.animateToRegion(newRegion, 500);

    // Update location with POI name if available
    await updateLocationFromCoordinates(
      coordinate.latitude,
      coordinate.longitude,
      name
    );
  };

  // Handle user location button click - check permission first
  const handleUserLocationRequest = async () => {
    try {
      // Check current permission status
      const { status } = await Location.getForegroundPermissionsAsync();

      if (status !== "granted") {
        // Request permission if not granted
        const { status: newStatus } =
          await Location.requestForegroundPermissionsAsync();

        if (newStatus !== "granted") {
          Alert.alert(
            "Location Permission Required",
            "Please enable location permissions in your device settings.",
            [
              { text: "Cancel" },
              {
                text: "Open Settings",
                onPress: () => Linking.openSettings(),
              },
            ]
          );
          return;
        }
      }

      // Permission granted, get current location
      setIsLoadingLocation(true);
      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const { latitude, longitude } = location.coords;
        const newRegion: Region = {
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };

        setRegion(newRegion);
        setSelectedCoordinate({ latitude, longitude });
        mapRef.current?.animateToRegion(newRegion, 1000);

        // Update search query with current location
        const result = await reverseGeocode(latitude, longitude);
        setSearchQuery(result.name);
        setIsLocationValidated(true);
      } catch (error) {
        console.error("Error getting current location:", error);
        Alert.alert(
          "Error",
          "Unable to get your current location. Please try again."
        );
      } finally {
        setIsLoadingLocation(false);
      }
    } catch (error) {
      console.error("Error handling location request:", error);
    }
  };

  // Determine if location needs validation warning
  const needsValidationWarning =
    searchQuery.length > 0 &&
    !isLocationValidated &&
    !isCoordinateFormat(searchQuery) &&
    suggestions.length === 0;

  // Show hint when there's no selection
  const showNoSelectionHint = !isLocationValidated;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View
          className="bg-white border-b border-gray-200 px-4 flex-row items-center justify-between"
          style={{ paddingTop: Math.max(insets.top, 8) }}
        >
          <TouchableOpacity
            onPress={onClose}
            className="p-2 -ml-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">
            Select Location
          </Text>
          <TouchableOpacity
            onPress={handleConfirm}
            className="p-2 -mr-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            disabled={isGeocoding}
          >
            <Text className="text-primary-blue font-semibold">Done</Text>
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View className="px-4 py-3 bg-white border-b border-gray-200">
          <View className="relative">
            <View className="flex-row items-center bg-gray-100 rounded-lg px-4 py-3">
              <Ionicons name="search" size={20} color="#9CA3AF" />
              <TextInput
                value={searchQuery}
                onChangeText={handleSearchChange}
                placeholder="Search for a location..."
                placeholderTextColor="#9CA3AF"
                className="flex-1 ml-3 text-gray-900"
                autoFocus={false}
                onFocus={() => {
                  if (suggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
              />
              {isSearching ? (
                <ActivityIndicator size="small" color="#87CEEB" />
              ) : (
                <>
                  {isLocationValidated && searchQuery.length > 0 && (
                    <View className="ml-2">
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#10B981"
                      />
                    </View>
                  )}
                  {(needsValidationWarning || showNoSelectionHint) && (
                    <View className="ml-2">
                      <Ionicons
                        name="information-circle-outline"
                        size={20}
                        color="#F59E0B"
                      />
                    </View>
                  )}
                  {searchQuery.length > 0 && (
                    <TouchableOpacity
                      onPress={handleClear}
                      className="ml-2"
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <View className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-64 z-50">
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.placeId}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() => handleSuggestionSelect(item)}
                      className="px-4 py-3 border-b border-gray-100 active:bg-gray-50"
                    >
                      <Text className="text-gray-900 font-medium">
                        {item.mainText}
                      </Text>
                      {item.secondaryText && (
                        <Text className="text-gray-500 text-sm mt-1">
                          {item.secondaryText}
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                />
              </View>
            )}
          </View>

          {/* Validation Hint */}
          {(needsValidationWarning || showNoSelectionHint) && (
            <View className="mt-2 flex-row items-center">
              <Ionicons name="information-circle" size={16} color="#F59E0B" />
              <Text className="ml-1 text-xs text-amber-600">
                Select from suggestions for best results
              </Text>
            </View>
          )}
        </View>

        {/* Full Screen Map */}
        <View className="flex-1 relative">
          <MapView
            ref={mapRef}
            {...(Platform.OS === 'android' ? { provider: PROVIDER_GOOGLE } : {})}
            style={{ width: "100%", height: "100%" }}
            initialRegion={region}
            onPress={(event) => {
              setShowSuggestions(false);
              handleMapPress(event);
            }}
            onPoiClick={handlePoiClick}
            showsUserLocation={true}
            showsMyLocationButton={false}
          >
            {searchQuery && (
              <Marker
                coordinate={selectedCoordinate}
                description={searchQuery}
                draggable={true}
                anchor={{ x: 0.5, y: 1 }}
                onDragEnd={async (event) => {
                  const { latitude, longitude } = event.nativeEvent.coordinate;
                  await updateLocationFromCoordinates(latitude, longitude);
                }}
              />
            )}
          </MapView>

          {/* Custom Location Button */}
          <TouchableOpacity
            onPress={handleUserLocationRequest}
            className="absolute bottom-12 right-8 bg-white rounded-full p-3"
            style={{
              elevation: 5, // Android shadow
              shadowColor: "#000", // iOS shadow
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 4,
            }}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="locate" size={42} color="#87CEEB" />
          </TouchableOpacity>

          {isLoadingLocation && (
            <View className="absolute top-4 left-0 right-0 items-center">
              <View className="bg-white/90 rounded-lg px-4 py-2 flex-row items-center shadow-sm">
                <ActivityIndicator size="small" color="#87CEEB" />
                <Text className="ml-2 text-sm text-gray-700">
                  Getting your current location...
                </Text>
              </View>
            </View>
          )}
          {isGeocoding && (
            <View className="absolute top-4 left-0 right-0 items-center">
              <View className="bg-white/90 rounded-lg px-4 py-2 flex-row items-center shadow-sm">
                <ActivityIndicator size="small" color="#87CEEB" />
                <Text className="ml-2 text-sm text-gray-700">
                  {isCoordinateFormat(searchQuery)
                    ? "Converting coordinates to address..."
                    : "Getting location name..."}
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
