import { geocodeAddress } from "@/utils/geocoding";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  AppStateStatus,
  Linking,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import { FullScreenMap } from "./FullScreenMap";

interface MapSectionProps {
  location?: string;
  onLocationChange?: (location: string) => void;
}

// Default fallback coordinates (Tokyo, Japan)
const DEFAULT_COORDINATES = {
  latitude: 35.6762,
  longitude: 139.6503,
};

export function MapSection({
  location = "",
  onLocationChange,
}: MapSectionProps) {
  const [isMapModalVisible, setIsMapModalVisible] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(location);
  const [region, setRegion] = useState<Region>({
    ...DEFAULT_COORDINATES,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [markerCoordinate, setMarkerCoordinate] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<
    "undetermined" | "granted" | "denied"
  >("undetermined");
  const mapRef = useRef<MapView | null>(null);

  // Request location permission (shows iOS dialog if undetermined)
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      // Directly request permission - this will show the iOS dialog if undetermined
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === "granted") {
        setPermissionStatus("granted");
        return true;
      } else {
        setPermissionStatus("denied");
        return false;
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
      setPermissionStatus("denied");
      return false;
    }
  };

  // Check current permission status (without requesting)
  const checkPermissionStatus = async (): Promise<boolean> => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === "granted") {
        setPermissionStatus("granted");
        return true;
      } else {
        setPermissionStatus("denied");
        return false;
      }
    } catch (error) {
      console.error("Error checking location permission:", error);
      setPermissionStatus("denied");
      return false;
    }
  };

  // Get user's current location
  const getUserLocation = async () => {
    try {
      setIsLoadingLocation(true);
      const hasPermission = await requestLocationPermission();

      if (!hasPermission) {
        console.warn("Location permission not granted, using default location");
        setIsLoadingLocation(false);
        return;
      }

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
      mapRef.current?.animateToRegion(newRegion, 1000);
    } catch (error) {
      console.error("Error getting current location:", error);
      // Fallback to default location on error
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Open app settings for permission
  const openSettings = async () => {
    try {
      if (Platform.OS === "ios") {
        await Linking.openURL("app-settings:");
      } else {
        await Linking.openSettings();
      }
    } catch (error) {
      console.error("Error opening settings:", error);
      Alert.alert(
        "Permission Required",
        "Please enable location permissions in your device settings to use this feature."
      );
    }
  };

  // Show permission alert with option to open settings
  const showPermissionAlert = () => {
    Alert.alert(
      "Location Permission Required",
      "To show your current location on the map, please enable location permissions in your device settings.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Open Settings",
          onPress: openSettings,
        },
      ]
    );
  };

  // Get user's current location on mount
  useEffect(() => {
    getUserLocation();
  }, []);

  // Recheck permission when app comes to foreground (user might have enabled it in settings)
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextAppState: AppStateStatus) => {
        if (nextAppState === "active" && permissionStatus === "denied") {
          // Recheck permission when app becomes active (don't request, just check)
          checkPermissionStatus().then((hasPermission) => {
            if (hasPermission) {
              getUserLocation();
            }
          });
        }
      }
    );

    return () => {
      subscription.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permissionStatus]);

  // Sync currentLocation with location prop when it changes from parent
  useEffect(() => {
    if (location !== currentLocation) {
      setCurrentLocation(location);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  // Geocode selected location and update map
  useEffect(() => {
    if (!currentLocation || currentLocation.trim() === "") {
      setMarkerCoordinate(null);
      return;
    }

    setIsGeocoding(true);
    (async () => {
      try {
        const coordinates = await geocodeAddress(currentLocation);
        if (coordinates) {
          const newRegion: Region = {
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          };
          setMarkerCoordinate(coordinates);
          setRegion(newRegion);
          mapRef.current?.animateToRegion(newRegion, 1000);
        }
      } catch (error) {
        console.error("Error geocoding location:", error);
      } finally {
        setIsGeocoding(false);
      }
    })();
  }, [currentLocation]);

  const handleLocationSelect = (newLocation: string) => {
    setCurrentLocation(newLocation);
    onLocationChange?.(newLocation);
  };

  const handleClear = () => {
    setCurrentLocation("");
    onLocationChange?.("");
  };

  return (
    <>
      <View className="h-64 bg-gray-200 relative">
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={{ width: "100%", height: "100%" }}
          mapType="standard"
          initialRegion={region}
          showsUserLocation={true}
        >
          {markerCoordinate && (
            <Marker
              coordinate={markerCoordinate}
              description={currentLocation}
            />
          )}
        </MapView>

        {/* Loading Indicators */}
        {(isLoadingLocation || isGeocoding) && (
          <View className="absolute top-2 left-0 right-0 items-center">
            <View className="bg-white/90 rounded-lg px-3 py-2 flex-row items-center shadow-sm">
              <ActivityIndicator size="small" color="#87CEEB" />
              <Text className="ml-2 text-xs text-gray-700">
                {isLoadingLocation
                  ? "Getting your location..."
                  : "Finding location..."}
              </Text>
            </View>
          </View>
        )}

        {/* Permission Denied Banner */}
        {permissionStatus === "denied" && !isLoadingLocation && (
          <View className="absolute top-2 left-4 right-4">
            <TouchableOpacity
              onPress={showPermissionAlert}
              className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex-row items-center shadow-sm"
            >
              <Ionicons name="warning" size={16} color="#F59E0B" />
              <Text className="ml-2 flex-1 text-xs text-amber-800">
                Location permission denied. Tap to enable in settings.
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#F59E0B" />
            </TouchableOpacity>
          </View>
        )}

        {/* Location Input Field */}
        <View className="absolute bottom-4 left-4 right-4">
          <TouchableOpacity
            onPress={() => setIsMapModalVisible(true)}
            activeOpacity={0.8}
            className="bg-white/95 rounded-lg px-4 py-3 shadow-sm flex-row items-center"
          >
            <Ionicons name="location" size={18} color="#87CEEB" />
            <Text
              className="flex-1 ml-2 font-medium text-gray-500"
              numberOfLines={1}
            >
              {currentLocation || "Select location here from the map..."}
            </Text>
            {currentLocation && (
              <TouchableOpacity
                onPress={handleClear}
                className="ml-2"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close-circle" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {isMapModalVisible && (
        <FullScreenMap
          initialLocation={currentLocation}
          visible={isMapModalVisible}
          onClose={() => setIsMapModalVisible(false)}
          setCurrentLocation={setCurrentLocation}
          onLocationSelect={handleLocationSelect}
        />
      )}
    </>
  );
}
