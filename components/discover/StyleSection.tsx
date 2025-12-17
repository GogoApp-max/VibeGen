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
        <View className="flex-row items-center mb-1">
          <View className="w-8 h-8 rounded-lg bg-primary-blue/10 items-center justify-center mr-2">
            <Ionicons name="color-palette" size={18} color="#4A90E2" />
          </View>
          <Text className="text-base font-semibold text-gray-900">
            Style/Vibe
          </Text>
        </View>
        <Text className="text-xs text-gray-500">
          Set the atmosphere you&apos;re looking for
        </Text>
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
