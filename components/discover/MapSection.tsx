import { geocodeAddress } from "@/utils/geocoding";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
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
  const mapRef = useRef<MapView | null>(null);

  // useEffect(() => {
  //   const checkPermissionStatus = async () => {
  //     const { status } = await Location.getForegroundPermissionsAsync();
  //     if (status !== "granted") {
  //       const { status: newStatus } =
  //         await Location.requestForegroundPermissionsAsync();
  //       if (newStatus !== "granted") {
  //         Alert.alert(
  //           "Location Permission Required",
  //           "Please enable location permissions in your device settings.",
  //           [
  //             { text: "Cancel" },
  //             {
  //               text: "Open Settings",
  //               onPress: () => Linking.openSettings(),
  //             },
  //           ]
  //         );
  //       }
  //     }
  //   };
  //   checkPermissionStatus();
  // }, []);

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
