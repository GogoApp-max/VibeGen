import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface FAQItem {
  question: string;
  answer: string;
}

const faqSections: { title: string; items: FAQItem[] }[] = [
  {
    title: "Getting Started",
    items: [
      {
        question: "How does VibeGen work?",
        answer:
          "Select your location on the map, choose categories and styles, then generate personalized AI recommendations for your perfect spots.",
      },
      {
        question: "Do I need an account?",
        answer:
          "You can use VibeGen without an account, but creating one lets you save favorites and manage your subscription.",
      },
    ],
  },
  {
    title: "Subscriptions",
    items: [
      {
        question: "What plans are available?",
        answer:
          "Free: 3 AI recommendations per month. Pro: $2.99/month or $29.99/year for unlimited recommendations, unlimited location searches, and unlimited saved favorites.",
      },
      {
        question: "How do I cancel?",
        answer:
          "Cancel anytime through App Store settings. Go to Settings → [Your Name] → Subscriptions → VibeGen → Cancel. Your subscription remains active until the end of the billing period.",
      },
    ],
  },
  {
    title: "Features",
    items: [
      {
        question: "How do I save recommendations?",
        answer:
          "Saving recommendations is a Pro feature. Tap the save icon on any recommendation to add it to your Collection. Pro subscribers get unlimited saves. Free users can use the app but cannot save items.",
      },
      {
        question: "Can I add custom categories or styles?",
        answer:
          "Yes! Type your custom category or style in the input field and tap add to personalize your recommendations. You can add up to 5 custom categories and 10 custom styles.",
      },
      {
        question: "How does the search history exclusion work?",
        answer:
          "If enabled, VibeGen automatically excludes places shown in your recent searches (last 7 days) to provide fresh recommendations. You can toggle this feature in the Discover screen. Your search history is automatically cleared every 3 months.",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        question: "How do I reset my password?",
        answer:
          "On the sign-in screen, tap 'Forgot Password' and enter your email. You'll receive reset instructions via email.",
      },
      {
        question: "How do I delete my account?",
        answer:
          "Go to Settings → Delete Account. This permanently removes all your data and cannot be undone.",
      },
    ],
  },
];

function FAQSection({ title, items }: { title: string; items: FAQItem[] }) {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const toggleItem = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  return (
    <View className="mb-6">
      <Text className="text-xl font-bold text-gray-900 mb-4">{title}</Text>
      {items.map((item, index) => {
        const isExpanded = expandedItems.has(index);
        return (
          <View key={index} className="mb-3">
            <TouchableOpacity
              onPress={() => toggleItem(index)}
              activeOpacity={0.7}
              className="bg-white rounded-xl p-4 border border-gray-200"
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-base font-semibold text-gray-900 flex-1 mr-3">
                  {item.question}
                </Text>
                <Ionicons
                  name={isExpanded ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#6B7280"
                />
              </View>
            </TouchableOpacity>
            {isExpanded && (
              <View className="bg-gray-50 rounded-b-xl px-4 py-3 border-l border-r border-b border-gray-200">
                <Text className="text-base text-gray-700 leading-6">
                  {item.answer}
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function HelpCenter() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-gray-50">
      <SettingsHeader title="Help Center" showBackButton={true} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Help Center
          </Text>
        </View>

        {faqSections.map((section, index) => (
          <FAQSection key={index} title={section.title} items={section.items} />
        ))}

        <View className="mt-4 mb-6 bg-white rounded-xl p-4 border border-gray-200">
          <View className="flex-row items-start">
            <Ionicons name="mail-outline" size={24} color="#4A90E2" />
            <View className="ml-3 flex-1">
              <Text className="text-lg font-semibold text-gray-900 mb-2">
                Need more help?
              </Text>
              <Text className="text-base text-gray-900">
                Email:{" "}
                <Text className="font-semibold text-primary-blue">
                  gogoapps29@gmail.com
                </Text>
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
