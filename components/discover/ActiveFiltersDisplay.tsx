import { Filter, FilterType } from "@/constants/filters";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

interface ActiveFiltersDisplayProps {
  activeFilters: Filter[];
  onRemoveFilter: (type: FilterType) => void;
}

export function ActiveFiltersDisplay({
  activeFilters,
  onRemoveFilter,
}: ActiveFiltersDisplayProps) {
  if (activeFilters.length === 0) {
    return null;
  }

  const getFilterIcon = (type: string) => {
    switch (type) {
      case "who":
        return "people";
      case "budget":
        return "wallet";
      case "distance":
        return "location";
      default:
        return "options";
    }
  };

  const getFilterColor = (type: string) => {
    switch (type) {
      case "who":
        return "#87CEEB";
      case "budget":
        return "#FFB347";
      case "distance":
        return "#87CEEB";
      default:
        return "#87CEEB";
    }
  };

  return (
    <View className="mb-4">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16 }}
      >
        <View className="flex-row">
          {activeFilters.map((filter) => {
            const iconColor = getFilterColor(filter.type);
            return (
              <View
                key={filter.type}
                className="flex-row items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-2 mr-2"
              >
                <View
                  className="w-6 h-6 rounded-full items-center justify-center mr-2"
                  style={{ backgroundColor: `${iconColor}20` }}
                >
                  <Ionicons
                    name={getFilterIcon(filter.type) as any}
                    size={14}
                    color={iconColor}
                  />
                </View>
                <Text className="text-sm font-medium text-gray-800 mr-2">
                  {filter.value}
                </Text>
                <TouchableOpacity
                  onPress={() => onRemoveFilter(filter.type)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close-circle" size={18} color="#999999" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

