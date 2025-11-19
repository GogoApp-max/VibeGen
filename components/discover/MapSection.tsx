import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

export function MapSection() {
  return (
    <View className="h-64 bg-gray-200 relative">
      {/* Map Placeholder */}
      <View className="flex-1 bg-gray-300 items-center justify-center">
        <Ionicons name="map" size={48} color="#9CA3AF" />
      </View>

      {/* Location Overlay */}
      <View className="absolute bottom-4 left-4 right-4">
        <View className="bg-white/90 rounded-lg px-4 py-3 shadow-sm">
          <Text className="text-sm font-medium text-gray-800">
            Current Location: Shanghai Jing'an District
          </Text>
        </View>
      </View>

      {/* Location Pin */}
      <View className="absolute top-32 left-0 right-0 items-center">
        <View className="relative">
          <View className="w-3 h-3 bg-red-500 rounded-full" />
          <View
            className="absolute rounded-full"
            style={{
              width: 32,
              height: 32,
              backgroundColor: "rgba(254, 215, 170, 0.5)",
              top: -2,
              left: -14,
            }}
          />
        </View>
      </View>
    </View>
  );
}
