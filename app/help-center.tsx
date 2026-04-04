import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

interface FAQItem {
  question: string;
  answer: string;
}

const faqSections: { title: string; items: FAQItem[] }[] = [
  {
    title: "Getting Started",
    items: [
      {
        question: "How does DateGen work?",
        answer:
          "DateGen matches places to your date scenario in seconds. Simply select a scenario, choose a location and budget, and let AI generate 3 curated spot recommendations. No decision fatigue—just fast, scenario-matched results.",
      },
      {
        question: "What makes DateGen different?",
        answer:
          "DateGen is scenario-based and built for speed. Instead of overwhelming you with options, we match places to your date scenario and deliver instant curated recommendations. This removes decision anxiety by picking the right spots for the right moment.",
      },
      {
        question: "Do I need an account?",
        answer:
          "You can use DateGen without an account, but creating one lets you save favorites and manage your subscription. Free users get 3 AI recommendations per month.",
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
          "Cancel anytime through App Store settings. Go to Settings → [Your Name] → Subscriptions → DateGen → Cancel. Your subscription remains active until the end of the billing period.",
      },
    ],
  },
  {
    title: "Features",
    items: [
      {
        question: "What date scenarios are available?",
        answer:
          "DateGen offers 6 scenarios: First Date, Late Night, Rainy Date, Casual, Anniversary, and Activity Date. Each scenario generates spot recommendations specifically matched to that vibe and occasion.",
      },
      {
        question: "How do I set my preferences?",
        answer:
          "After choosing a scenario, you'll pick a neighborhood (e.g. Shibuya, Shinjuku, Ginza) and a budget tier — Budget, Mid-Range, or Treat Night. DateGen uses these 3 inputs to generate 3 curated spots instantly.",
      },
      {
        question: "What information do I get about each spot?",
        answer:
          "Every spot includes 6 sections: About (a 2-sentence intro), Why It's Recommended (scenario-specific reasoning), Quick Info (noise level, reservation, dress vibe, signature item), Contact & Hours, a Backup Spot Nearby in case it's full, and Conversation Starters tailored to your scenario.",
      },
      {
        question: "How do I save recommendations?",
        answer:
          "Saving is a Pro feature. Tap the save icon on any spot or plan to add it to your Collection tab. Pro subscribers get unlimited saves. Free users can generate recommendations but cannot save them.",
      },
      {
        question: "What is the date plan (template) feature?",
        answer:
          "The Template tab lets you build a full multi-stop date plan — for example, dinner → drinks → dessert. Each stop is matched to your scenario and budget, and the full plan can be saved to your Collection.",
      },
      {
        question: "How does search history exclusion work?",
        answer:
          "When enabled, DateGen skips spots you've already seen in recent searches (last 7 days) so every generation feels fresh. Toggle this in the Discover screen. History clears automatically every 3 months.",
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
    <View className="mb-5">
      <Text className="text-xs font-bold tracking-widest uppercase text-dategen-accent mb-3">
        {title}
      </Text>
      {items.map((item, index) => {
        const isExpanded = expandedItems.has(index);
        return (
          <View
            key={index}
            className="mb-2 rounded-2xl overflow-hidden bg-white"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 6,
              elevation: 1,
            }}
          >
            <TouchableOpacity
              onPress={() => toggleItem(index)}
              activeOpacity={0.7}
              className="px-4 py-4"
            >
              <View className="flex-row items-center justify-between gap-3">
                <Text className="text-sm font-semibold text-dategen-dark flex-1">
                  {item.question}
                </Text>
                <View className="w-6 h-6 rounded-full bg-dategen-bg items-center justify-center">
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={14}
                    color="#E8739A"
                  />
                </View>
              </View>
            </TouchableOpacity>
            {isExpanded && (
              <View className="px-4 pb-4 border-t border-dategen-border">
                <Text className="text-sm text-gray-500 leading-6 mt-3">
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
  const { t } = useTranslation();

  return (
    <View className="flex-1 bg-dategen-bg">
      <SettingsHeader title={t("helpCenter.title")} showBackButton={true} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6">
          <Text className="text-2xl font-extrabold text-dategen-dark">
            {t("helpCenter.title")}
          </Text>
          <Text className="text-sm text-gray-400 mt-1">
            {t("helpCenter.subtitle")}
          </Text>
        </View>

        {faqSections.map((section, index) => (
          <FAQSection key={index} title={section.title} items={section.items} />
        ))}

        <View
          className="mt-2 mb-4 bg-white rounded-2xl p-4"
          style={{
            shadowColor: "#E8739A",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            elevation: 2,
          }}
        >
          <View className="flex-row items-center gap-3">
            <View className="w-10 h-10 rounded-2xl bg-dategen-pink items-center justify-center">
              <Ionicons name="mail-outline" size={20} color="#E8739A" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-dategen-dark mb-0.5">
                {t("helpCenter.stillNeedHelp")}
              </Text>
              <Text className="text-sm text-gray-500">
                {t("helpCenter.emailUs")}{" "}
                <Text className="font-semibold text-dategen-accent">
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
