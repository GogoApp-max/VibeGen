import { styles } from "@/constants/discover";
import { splitIntoRows } from "@/utils/arrayUtils";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";
import { CustomStyleChip } from "./CustomStyleChip";
import { CustomStyleInput } from "./CustomStyleInput";
import { SelectionChip } from "./SelectionChip";

interface StyleSectionProps {
  selectedStyles: string[];
  customStyles: string[];
  customStyleInput: string;
  onToggleStyle: (style: string) => void;
  onAddCustomStyle: () => void;
  onRemoveCustomStyle: (style: string) => void;
  onCustomStyleInputChange: (text: string) => void;
}

export function StyleSection({
  selectedStyles,
  customStyles,
  customStyleInput,
  onToggleStyle,
  onAddCustomStyle,
  onRemoveCustomStyle,
  onCustomStyleInputChange,
}: StyleSectionProps) {
  const styleRows = splitIntoRows(styles, 3);

  return (
    <View className="mb-8">
      <View className="mb-4">
        <View className="flex-row items-center mb-1.5">
          <View className="w-9 h-9 rounded-xl bg-primary-blue/10 items-center justify-center mr-3">
            <Ionicons name="color-palette" size={20} color="#87CEEB" />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-gray-900">
              Style & Vibe
            </Text>
            <Text className="text-xs text-gray-600 mt-0.5">
              Choose up to 3 styles that match your mood and preferences
            </Text>
          </View>
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16 }}
      >
        <View>
          {styleRows.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row mb-2.5">
              {row.map((style) => {
                const isSelected = selectedStyles.includes(style);
                const isDisabled = !isSelected && selectedStyles.length >= 3;
                return (
                  <SelectionChip
                    key={style}
                    label={style}
                    isSelected={isSelected}
                    isDisabled={isDisabled}
                    onPress={() => onToggleStyle(style)}
                  />
                );
              })}
            </View>
          ))}
          {/* Custom styles row */}
          {customStyles.length > 0 && (
            <View className="flex-row mb-2.5 flex-wrap">
              {customStyles.map((customStyle) => {
                const isSelected = selectedStyles.includes(customStyle);
                const isDisabled = !isSelected && selectedStyles.length >= 3;
                return (
                  <CustomStyleChip
                    key={customStyle}
                    label={customStyle}
                    isSelected={isSelected}
                    isDisabled={isDisabled}
                    onPress={() => onToggleStyle(customStyle)}
                    onRemove={() => onRemoveCustomStyle(customStyle)}
                  />
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
      <CustomStyleInput
        value={customStyleInput}
        onChangeText={onCustomStyleInputChange}
        onSubmit={onAddCustomStyle}
        customStyles={customStyles}
        selectedStylesCount={selectedStyles.length}
        existingStyles={styles}
      />
    </View>
  );
}
