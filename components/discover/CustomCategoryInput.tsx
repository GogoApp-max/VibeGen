import { Ionicons } from "@expo/vector-icons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface CustomCategoryInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  customCategories: string[];
  selectedCategoriesCount: number;
  existingCategories: string[];
  maxCustomCategories?: number;
}

export function CustomCategoryInput({
  value,
  onChangeText,
  onSubmit,
  customCategories,
  selectedCategoriesCount,
  existingCategories,
  maxCustomCategories = 5,
}: CustomCategoryInputProps) {
  const trimmedValue = value.trim();
  const canAdd =
    trimmedValue &&
    customCategories.length < maxCustomCategories &&
    !customCategories.includes(trimmedValue) &&
    !existingCategories.includes(trimmedValue);

  return (
    <View className="mt-4">
      <View className="flex-row items-center gap-2">
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Create a custom category..."
          placeholderTextColor="#9CA3AF"
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-full bg-white text-gray-800"
          onSubmitEditing={onSubmit}
          editable={customCategories.length < maxCustomCategories}
          maxLength={20}
        />
        <TouchableOpacity
          onPress={onSubmit}
          disabled={!canAdd}
          className={`px-5 py-2.5 rounded-full ${
            canAdd ? "bg-primary-blue" : "bg-gray-200"
          }`}
        >
          <Ionicons name="add" size={20} color={canAdd ? "white" : "#9CA3AF"} />
        </TouchableOpacity>
      </View>
      {selectedCategoriesCount >= 5 && (
        <Text className="text-xs text-gray-500 mt-2 ml-2">
          Maximum 5 categories can be selected
        </Text>
      )}
      {customCategories.length >= maxCustomCategories && (
        <Text className="text-xs text-gray-500 mt-2 ml-2">
          Maximum {maxCustomCategories} custom categories added
        </Text>
      )}
      {value.length >= 20 && (
        <Text className="text-xs text-gray-500 mt-2 ml-2">
          Maximum 20 characters
        </Text>
      )}
    </View>
  );
}
