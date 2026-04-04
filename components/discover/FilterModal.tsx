import { budgetOptions, distanceOptions, Filter, FilterType, whoOptions } from "@/constants/filters";
import { Ionicons } from "@expo/vector-icons";
import { Modal, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SelectionChip } from "./SelectionChip";

interface FilterModalProps {
  visible: boolean;
  activeFilters: Filter[];
  showCategorySection: boolean;
  showSpotsSelector: boolean;
  onClose: () => void;
  onToggleFilter: (type: FilterType, value: string) => void;
  onRemoveFilter: (type: FilterType) => void;
  onToggleCategorySection: (show: boolean) => void;
  onToggleSpotsSelector: (show: boolean) => void;
}

export function FilterModal({
  visible,
  activeFilters,
  showCategorySection,
  showSpotsSelector,
  onClose,
  onToggleFilter,
  onRemoveFilter,
  onToggleCategorySection,
  onToggleSpotsSelector,
}: FilterModalProps) {
  const getFilterValue = (type: FilterType): string | null => {
    const filter = activeFilters.find((f) => f.type === type);
    return filter ? filter.value : null;
  };

  const isFilterActive = (type: FilterType): boolean => {
    return activeFilters.some((f) => f.type === type);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1">
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          className="flex-1 bg-black/50"
        />
        <View className="bg-white rounded-t-3xl" style={{ maxHeight: "85%" }}>
          {/* Drag Handle */}
          <View className="items-center pt-3 pb-2">
            <View className="w-12 h-1 bg-gray-300 rounded-full" />
          </View>

          {/* Header */}
          <View className="flex-row items-center justify-between px-6 pt-2 pb-4 border-b border-gray-200">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-xl bg-primary-blue/10 items-center justify-center mr-3">
                <Ionicons name="options" size={22} color="#87CEEB" />
              </View>
              <View>
                <Text className="text-xl font-bold text-gray-900">
                  Customize Your Search
                </Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  Add filters to refine your vibe
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="p-2"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={24} color="#666666" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: "100%" }}
          >
            <View className="px-6 pt-6">
              {/* Who Filter - Always visible */}
              <View className="mb-8">
                <View className="flex-row items-center justify-between mb-4">
                  <View className="flex-row items-center flex-1">
                    <View className="w-9 h-9 rounded-xl bg-primary-blue/10 items-center justify-center mr-3">
                      <Ionicons name="people" size={20} color="#87CEEB" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-gray-900">
                        Who are you with?
                      </Text>
                      <Text className="text-xs text-gray-600 mt-0.5">
                        Set the mood for your company
                      </Text>
                    </View>
                  </View>
                  {isFilterActive("who") && (
                    <TouchableOpacity
                      onPress={() => onRemoveFilter("who")}
                      className="px-3 py-1.5 bg-gray-100 rounded-lg"
                    >
                      <Text className="text-xs font-medium text-gray-600">
                        Clear
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View className="flex-row flex-wrap">
                  {whoOptions.map((option) => {
                    const isSelected = getFilterValue("who") === option;
                    return (
                      <SelectionChip
                        key={option}
                        label={option}
                        isSelected={isSelected}
                        isDisabled={false}
                        onPress={() => onToggleFilter("who", option)}
                      />
                    );
                  })}
                </View>
              </View>

              {/* Budget Filter */}
              <View className="mb-8">
                <View className="flex-row items-center justify-between mb-4">
                  <View className="flex-row items-center flex-1">
                    <View className="w-9 h-9 rounded-xl bg-primary-orange/10 items-center justify-center mr-3">
                      <Ionicons name="wallet" size={20} color="#FFB347" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-gray-900">
                        Budget
                      </Text>
                      <Text className="text-xs text-gray-600 mt-0.5">
                        How much are you feeling like spending?
                      </Text>
                    </View>
                  </View>
                  {isFilterActive("budget") && (
                    <TouchableOpacity
                      onPress={() => onRemoveFilter("budget")}
                      className="px-3 py-1.5 bg-gray-100 rounded-lg"
                    >
                      <Text className="text-xs font-medium text-gray-600">
                        Remove
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View className="flex-row flex-wrap">
                  {budgetOptions.map((option) => {
                    const isSelected = getFilterValue("budget") === option;
                    return (
                      <SelectionChip
                        key={option}
                        label={option}
                        isSelected={isSelected}
                        isDisabled={false}
                        onPress={() => onToggleFilter("budget", option)}
                      />
                    );
                  })}
                </View>
              </View>

              {/* Distance Filter */}
              <View className="mb-8">
                <View className="flex-row items-center justify-between mb-4">
                  <View className="flex-row items-center flex-1">
                    <View className="w-9 h-9 rounded-xl bg-primary-blue/10 items-center justify-center mr-3">
                      <Ionicons name="location" size={20} color="#87CEEB" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-gray-900">
                        Distance Tolerance
                      </Text>
                      <Text className="text-xs text-gray-600 mt-0.5">
                        How far are you willing to go?
                      </Text>
                    </View>
                  </View>
                  {isFilterActive("distance") && (
                    <TouchableOpacity
                      onPress={() => onRemoveFilter("distance")}
                      className="px-3 py-1.5 bg-gray-100 rounded-lg"
                    >
                      <Text className="text-xs font-medium text-gray-600">
                        Remove
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View className="flex-row flex-wrap">
                  {distanceOptions.map((option) => {
                    const isSelected = getFilterValue("distance") === option;
                    return (
                      <SelectionChip
                        key={option}
                        label={option}
                        isSelected={isSelected}
                        isDisabled={false}
                        onPress={() => onToggleFilter("distance", option)}
                      />
                    );
                  })}
                </View>
              </View>

              {/* Screen Sections Toggle */}
              <View className="mb-8">
                <View className="mb-4">
                  <View className="flex-row items-center flex-1">
                    <View className="w-9 h-9 rounded-xl bg-primary-blue/10 items-center justify-center mr-3">
                      <Ionicons name="layers" size={20} color="#87CEEB" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-gray-900">
                        Screen Sections
                      </Text>
                      <Text className="text-xs text-gray-600 mt-0.5">
                        Show or hide sections on the main screen
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Category Section Toggle */}
                <View className="mb-4">
                  <View className="flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                    <View className="flex-row items-center flex-1">
                      <View className="w-8 h-8 rounded-lg bg-primary-blue/10 items-center justify-center mr-3">
                        <Ionicons name="pricetag" size={18} color="#87CEEB" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-medium text-gray-900">
                          Category Section
                        </Text>
                        <Text className="text-xs text-gray-500 mt-0.5">
                          Choose what type of place you want
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={showCategorySection}
                      onValueChange={onToggleCategorySection}
                      trackColor={{ false: "#E5E5E5", true: "#87CEEB" }}
                      thumbColor="#FFFFFF"
                      ios_backgroundColor="#E5E5E5"
                    />
                  </View>
                </View>

                {/* Spots Selector Toggle */}
                <View className="mb-4">
                  <View className="flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                    <View className="flex-row items-center flex-1">
                      <View className="w-8 h-8 rounded-lg bg-primary-blue/10 items-center justify-center mr-3">
                        <Ionicons name="map" size={18} color="#87CEEB" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-medium text-gray-900">
                          Number of Spots
                        </Text>
                        <Text className="text-xs text-gray-500 mt-0.5">
                          Select how many places to discover
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={showSpotsSelector}
                      onValueChange={onToggleSpotsSelector}
                      trackColor={{ false: "#E5E5E5", true: "#87CEEB" }}
                      thumbColor="#FFFFFF"
                      ios_backgroundColor="#E5E5E5"
                    />
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View className="px-6 pt-4 pb-6 border-t border-gray-200">
            <TouchableOpacity
              onPress={onClose}
              className="bg-primary-orange rounded-xl py-4 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-base font-semibold text-white">
                Done
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

