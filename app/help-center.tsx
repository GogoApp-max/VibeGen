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
          "VibeGen uses AI to generate personalized travel recommendations based on your preferences. Simply select your location on the map, choose categories (like restaurants, attractions, etc.), pick your preferred style or vibe, and specify how many spots you'd like. Our AI will then suggest the perfect destinations for you.",
      },
      {
        question: "Do I need to create an account?",
        answer:
          "You can browse and generate recommendations without an account. However, creating an account allows you to save your favorite recommendations, access them across devices, and manage your subscription if you choose to upgrade.",
      },
      {
        question: "How do I select a location?",
        answer:
          "Tap on the map to select your desired location. You can also search for a specific address or place name. The app will use this location to find nearby recommendations that match your preferences.",
      },
    ],
  },
  {
    title: "Subscriptions & Billing",
    items: [
      {
        question: "What subscription plans are available?",
        answer:
          "VibeGen offers a free tier with 3 AI recommendations per month, plus two subscription tiers: Basic ($2.99/month or $29.99/year) with 30 AI recommendations per month, and Pro ($4.99/month or $49.99/year) with 100 AI recommendations per month. Free users can save up to 10 favorites, while Basic and Pro plans include unlimited location searches, unlimited favorites, and support.",
      },
      {
        question: "How do I cancel my subscription?",
        answer:
          "You can cancel your subscription at any time through your App Store account settings. Go to Settings → [Your Name] → Subscriptions, find VibeGen, and tap Cancel Subscription. Your subscription will remain active until the end of the current billing period.",
      },
      {
        question: "Will I be charged automatically?",
        answer:
          "Yes, subscriptions automatically renew unless canceled at least 24 hours before the end of the current period. Your account will be charged for renewal within 24 hours prior to the end of the current period. You can manage this in your App Store settings.",
      },
      {
        question: "Can I get a refund?",
        answer:
          "Refunds are handled according to Apple's refund policy. You can request a refund through Apple's support system. Any unused portion of a free trial period will be forfeited when you purchase a subscription.",
      },
      {
        question: "What happens if I exceed my monthly recommendation limit?",
        answer:
          "If you reach your monthly limit, you'll need to wait until the next billing cycle (monthly limits reset at the start of each month) or upgrade to a higher tier. Free users get 3 recommendations per month, Basic users get 30, and Pro users get 100.",
      },
    ],
  },
  {
    title: "Features & Functionality",
    items: [
      {
        question: "How many categories can I select?",
        answer:
          "You can select up to 5 categories at a time. This helps ensure focused and relevant recommendations. You can also create custom categories if the predefined ones don't match your needs.",
      },
      {
        question: "Can I add custom categories or styles?",
        answer:
          "Yes! You can create custom categories and styles to better match your preferences. Simply type your custom category or style in the input field and tap add. This helps personalize your recommendations even further.",
      },
      {
        question: "How do I save recommendations?",
        answer:
          "After generating recommendations, you can tap the save icon on any recommendation you like. Saved recommendations are stored in your Collection tab and can be accessed anytime, even offline. Free users can save up to 10 favorites, while Basic and Pro subscribers can save unlimited favorites.",
      },
      {
        question: "Can I share recommendations with others?",
        answer:
          "Yes, you can share recommendations with friends and family. Each recommendation includes details like address, description, and contact information that you can share.",
      },
      {
        question: "How accurate are the recommendations?",
        answer:
          "Our AI uses real-time data and Google Search to provide accurate recommendations. However, we recommend verifying information like opening hours and availability before visiting, as details may change.",
      },
    ],
  },
  {
    title: "Account Management",
    items: [
      {
        question: "How do I change my account information?",
        answer:
          "You can update your name and email address through the Settings screen. Tap on your profile section to make changes to your account information.",
      },
      {
        question: "How do I delete my account?",
        answer:
          "You can delete your account at any time by going to Settings → Delete Account. This will permanently remove all your data, including saved recommendations and preferences. This action cannot be undone.",
      },
      {
        question: "Can I use VibeGen on multiple devices?",
        answer:
          "Yes, if you're signed in with the same account, your saved recommendations and preferences will sync across all your devices.",
      },
      {
        question: "I forgot my password. How do I reset it?",
        answer:
          "On the sign-in screen, tap 'Forgot Password' and enter your email address. You'll receive instructions to reset your password via email.",
      },
    ],
  },
  {
    title: "Troubleshooting",
    items: [
      {
        question:
          "The app is not generating recommendations. What should I do?",
        answer:
          "First, check your internet connection. Recommendations require an active internet connection. If the problem persists, try closing and reopening the app, or restart your device. If issues continue, contact our support team.",
      },
      {
        question: "The map is not loading or showing my location.",
        answer:
          "Make sure location permissions are enabled in your device settings. Go to Settings → Privacy → Location Services and ensure VibeGen has permission to access your location. You can also manually select a location on the map.",
      },
      {
        question: "Recommendations are taking too long to generate.",
        answer:
          "AI recommendations typically take a few seconds to generate. If it's taking longer than usual, check your internet connection. Slow connections may delay the process. Premium subscribers may experience faster processing.",
      },
      {
        question: "I'm not receiving email notifications.",
        answer:
          "Check your spam folder and ensure notifications are enabled in your device settings. Also verify that the email address in your account is correct.",
      },
      {
        question: "The app crashes or freezes.",
        answer:
          "Try closing and reopening the app. If the problem persists, restart your device. Make sure you're using the latest version of the app. If issues continue, contact support with details about when the crash occurs.",
      },
    ],
  },
  {
    title: "Privacy & Security",
    items: [
      {
        question: "How is my location data used?",
        answer:
          "Your location data is used only to provide location-based recommendations. It's processed temporarily and locally, and is not linked to your identity for tracking purposes. We don't store your precise location long-term.",
      },
      {
        question: "Is my payment information secure?",
        answer:
          "Yes, all payments are processed securely through Apple's in-app purchase system. We never have access to your payment details. Apple handles all payment processing securely.",
      },
      {
        question: "Can I use the app without sharing my location?",
        answer:
          "Yes, you can manually select a location on the map without granting location permissions. However, allowing location access provides a better experience with automatic location detection.",
      },
      {
        question: "How can I learn more about privacy?",
        answer:
          "You can view our complete Privacy Policy in the Settings screen. It details how we collect, use, and protect your information.",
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
            Frequently Asked Questions
          </Text>
          <Text className="text-base text-gray-600">
            Find answers to common questions about VibeGen
          </Text>
        </View>

        {faqSections.map((section, index) => (
          <FAQSection key={index} title={section.title} items={section.items} />
        ))}

        <View className="mt-4 mb-6 bg-white rounded-xl p-4 border border-gray-200">
          <View className="flex-row items-start mb-3">
            <Ionicons name="mail-outline" size={24} color="#4A90E2" />
            <View className="ml-3 flex-1">
              <Text className="text-lg font-semibold text-gray-900 mb-1">
                Still need help?
              </Text>
              <Text className="text-base text-gray-600 mb-3">
                Can&apos;t find what you&apos;re looking for? Contact our
                support team and we&apos;ll get back to you as soon as possible.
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
