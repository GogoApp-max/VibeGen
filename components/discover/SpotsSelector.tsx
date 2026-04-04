import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface SpotsSelectorProps {
  numberOfSpots: number;
  minSpots: number;
  onSpotSelect: (num: number) => void;
}

export function SpotsSelector({
  numberOfSpots,
  minSpots,
  onSpotSelect,
}: SpotsSelectorProps) {
  const handleSpotSelection = (num: number) => {
    if (num < minSpots || num > 5) {
      return;
    }
    onSpotSelect(num);
  };

  return (
    <View className="mb-8">
      <View className="mb-6">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-1 mr-4">
            <View className="flex-row items-center mb-1.5">
              <View className="w-9 h-9 rounded-xl bg-primary-blue/10 items-center justify-center mr-3">
                <Ionicons name="map" size={20} color="#87CEEB" />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-gray-900">
                  Number of Spots
                </Text>
                <Text className="text-xs text-gray-600 mt-0.5">
                  How many places would you like to discover?
                </Text>
              </View>
            </View>
          </View>
          <View className="flex-row items-baseline bg-primary-orange/10 px-3 py-2 rounded-xl">
            <Text className="text-3xl font-bold text-primary-orange mr-1">
              {numberOfSpots}
            </Text>
            <Text className="text-sm font-medium text-gray-600">
              {numberOfSpots === 1 ? "spot" : "spots"}
            </Text>
          </View>
        </View>
      </View>
      <View className="px-2 pt-8">
        <View className="h-1 bg-gray-200 rounded-full relative">
          <View
            className="absolute h-1 bg-primary-blue rounded-full"
            style={{ width: `${((numberOfSpots - 1) / 4) * 100}%` }}
          />
          {/* Numbers above spots */}
          <View
            className="flex-row justify-between absolute"
            style={{ top: -28, width: "100%" }}
          >
            {[1, 2, 3, 4, 5].map((num, index) => {
              const isAvailable = num >= minSpots && num <= 5;
              const isSelected = num === numberOfSpots;
              const isIncluded = num <= numberOfSpots;
              return (
                <View
                  key={num}
                  className="items-center"
                  style={{
                    marginLeft: index === 0 ? 0 : -6,
                    width: 24,
                  }}
                >
                  <Text
                    className={`text-sm ${
                      isSelected
                        ? "text-primary-blue font-semibold"
                        : isIncluded && isAvailable
                        ? "text-primary-blue"
                        : isAvailable
                        ? "text-gray-500"
                        : "text-gray-300"
                    }`}
                  >
                    {num}
                  </Text>
                </View>
              );
            })}
          </View>
          {/* Spots */}
          <View
            className="flex-row justify-between absolute"
            style={{ top: -10, width: "100%" }}
          >
            {[1, 2, 3, 4, 5].map((num, index) => {
              const isAvailable = num >= minSpots && num <= 5;
              const isSelected = num === numberOfSpots;
              const isIncluded = num <= numberOfSpots;
              return (
                <TouchableOpacity
                  key={num}
                  onPress={() => handleSpotSelection(num)}
                  disabled={!isAvailable}
                  activeOpacity={isAvailable ? 0.7 : 1}
                  className="items-center"
                  style={{
                    marginLeft: index === 0 ? 0 : -6,
                    width: 24,
                  }}
                >
                  <View
                    className={`w-6 h-6 rounded-full ${
                      isSelected
                        ? "bg-primary-blue"
                        : isIncluded && isAvailable
                        ? "bg-primary-blue/60"
                        : isAvailable
                        ? "bg-white border-2 border-gray-300"
                        : "bg-gray-100 border-2 border-gray-200 opacity-50"
                    }`}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
