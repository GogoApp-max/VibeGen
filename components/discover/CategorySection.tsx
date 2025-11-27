import { categories } from "@/constants/discover";
import { splitIntoRows } from "@/utils/arrayUtils";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";
import { CustomCategoryChip } from "./CustomCategoryChip";
import { CustomCategoryInput } from "./CustomCategoryInput";
import { SelectionChip } from "./SelectionChip";

interface CategorySectionProps {
  selectedCategories: string[];
  customCategories: string[];
  customCategoryInput: string;
  onToggleCategory: (category: string) => void;
  onAddCustomCategory: () => void;
  onRemoveCustomCategory: (category: string) => void;
  onCustomCategoryInputChange: (text: string) => void;
}

export function CategorySection({
  selectedCategories,
  customCategories,
  customCategoryInput,
  onToggleCategory,
  onAddCustomCategory,
  onRemoveCustomCategory,
  onCustomCategoryInputChange,
}: CategorySectionProps) {
  const categoryRows = splitIntoRows(categories, 3);

  return (
    <View className="mb-8">
      <View className="mb-4">
        <View className="flex-row items-center mb-1">
          <View className="w-8 h-8 rounded-lg bg-primary-blue/10 items-center justify-center mr-2">
            <Ionicons name="pricetag" size={18} color="#87CEEB" />
          </View>
          <Text className="text-base font-semibold text-gray-900">
            Category
          </Text>
        </View>
        <Text className="text-xs text-gray-500">
          Choose your preferred place types
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 16 }}
      >
        <View>
          {categoryRows.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row mb-2.5">
              {row.map((category) => {
                const isSelected = selectedCategories.includes(category);
                const isDisabled =
                  !isSelected && selectedCategories.length >= 5;
                return (
                  <SelectionChip
                    key={category}
                    label={category}
                    isSelected={isSelected}
                    isDisabled={isDisabled}
                    onPress={() => onToggleCategory(category)}
                  />
                );
              })}
            </View>
          ))}
          {/* Custom categories row */}
          {customCategories.length > 0 && (
            <View className="flex-row mb-2.5 flex-wrap">
              {customCategories.map((customCategory) => {
                const isSelected = selectedCategories.includes(customCategory);
                const isDisabled =
                  !isSelected && selectedCategories.length >= 5;
                return (
                  <CustomCategoryChip
                    key={customCategory}
                    label={customCategory}
                    isSelected={isSelected}
                    isDisabled={isDisabled}
                    onPress={() => onToggleCategory(customCategory)}
                    onRemove={() => onRemoveCustomCategory(customCategory)}
                  />
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
      <CustomCategoryInput
        value={customCategoryInput}
        onChangeText={onCustomCategoryInputChange}
        onSubmit={onAddCustomCategory}
        customCategories={customCategories}
        selectedCategoriesCount={selectedCategories.length}
        existingCategories={categories}
      />
    </View>
  );
}
