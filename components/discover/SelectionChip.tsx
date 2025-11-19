import { Text, TouchableOpacity } from "react-native";

interface SelectionChipProps {
  label: string;
  isSelected: boolean;
  isDisabled: boolean;
  onPress: () => void;
}

export function SelectionChip({
  label,
  isSelected,
  isDisabled,
  onPress,
}: SelectionChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      className={`px-4 py-2 rounded-full border mr-2.5 ${
        isSelected
          ? "bg-primary-blue border-primary-blue"
          : isDisabled
          ? "bg-gray-100 border-gray-200 opacity-50"
          : "bg-white border-gray-300"
      }`}
    >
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
    </TouchableOpacity>
  );
}
