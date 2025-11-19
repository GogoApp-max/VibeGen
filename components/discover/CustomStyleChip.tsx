import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface CustomStyleChipProps {
  label: string;
  isSelected: boolean;
  isDisabled: boolean;
  onPress: () => void;
  onRemove: () => void;
}

export function CustomStyleChip({
  label,
  isSelected,
  isDisabled,
  onPress,
  onRemove,
}: CustomStyleChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      className={`px-4 py-2 rounded-full border mr-2.5 mb-2.5 ${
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
          className="ml-2"
        >
          <Ionicons
            name="close-circle"
            size={16}
            color={isSelected ? "white" : isDisabled ? "#9CA3AF" : "#6B7280"}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
