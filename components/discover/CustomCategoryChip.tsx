import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface CustomCategoryChipProps {
  label: string;
  isSelected: boolean;
  isDisabled: boolean;
  onPress: () => void;
  onRemove: () => void;
}

export function CustomCategoryChip({
  label,
  isSelected,
  isDisabled,
  onPress,
  onRemove,
}: CustomCategoryChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      className={`pl-4 pr-2 py-1 rounded-full border mr-2.5 mb-2.5 ${
        isSelected
          ? "bg-primary-blue border-primary-blue"
          : isDisabled
          ? "bg-gray-100 border-gray-200 opacity-50"
          : "bg-white border-gray-300"
      }`}
    >
      <View className="flex-row items-center">
        <Text
          className={`text-sm font-medium ${
            isSelected
              ? "text-white"
              : isDisabled
              ? "text-gray-400"
              : "text-gray-800"
          }`}
        >
          {label}
        </Text>
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-4"
        >
          <Ionicons
            name="close-circle"
            size={26}
            color={isSelected ? "white" : isDisabled ? "#9CA3AF" : "#6B7280"}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
