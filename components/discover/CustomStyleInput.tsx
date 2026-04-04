import { Ionicons } from "@expo/vector-icons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface CustomStyleInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  customStyles: string[];
  selectedStylesCount: number;
  existingStyles: string[];
  maxCustomStyles?: number;
}

export function CustomStyleInput({
  value,
  onChangeText,
  onSubmit,
  customStyles,
  selectedStylesCount,
  existingStyles,
  maxCustomStyles = 5,
}: CustomStyleInputProps) {
  const trimmedValue = value.trim();
  const canAdd =
    trimmedValue &&
    customStyles.length < maxCustomStyles &&
    !customStyles.includes(trimmedValue) &&
    !existingStyles.includes(trimmedValue);

  return (
    <View className="mt-4">
      <View className="flex-row items-center gap-2">
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Create a custom style or vibe..."
          placeholderTextColor="#9CA3AF"
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-full bg-white text-gray-800"
          onSubmitEditing={onSubmit}
          editable={customStyles.length < maxCustomStyles}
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
      {selectedStylesCount >= 3 && (
        <Text className="text-xs text-gray-500 mt-2 ml-2">
          Maximum 3 styles can be selected
        </Text>
      )}
      {customStyles.length >= maxCustomStyles && (
        <Text className="text-xs text-gray-500 mt-2 ml-2">
          Maximum {maxCustomStyles} custom styles added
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
