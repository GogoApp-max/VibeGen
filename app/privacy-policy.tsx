import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PrivacyPolicy() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-gray-50">
      <SettingsHeader title="Privacy Policy" showBackButton={true} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-sm text-gray-500 mb-6">
          Last Updated:{" "}
          {new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </Text>

        <View className="mb-6">
          <Text className="text-base text-gray-900 leading-6 mb-4">
            <Text className="font-semibold">VibeGen</Text> respects your
            privacy. This Privacy Policy describes how we collect, use, and
            protect your information when you use our mobile application (the
            &quot;App&quot;).
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            1. Information We Collect
          </Text>
          <Text className="text-base text-gray-900 leading-6 mb-3">
            We collect the following types of information to provide our
            services:
          </Text>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Location Data:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              We collect precise or approximate location data to suggest nearby
              destinations and provide personalized travel recommendations. This
              data is processed locally and temporarily to generate
              location-based suggestions. Location data is not linked to your
              identity for tracking purposes and is only used to enhance your
              experience within the App.
            </Text>
          </View>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Usage Data:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              We collect anonymous data on how you interact with the app (e.g.,
              buttons clicked, time spent, features used) to improve performance
              and user experience. This data is aggregated and does not identify
              individual users.
            </Text>
          </View>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Search History:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              When you generate recommendations, we store your search parameters
              (categories, styles, location, number of spots) and the places
              shown to you. This history is used to exclude previously shown
              places from future recommendations (if enabled) and is automatically
              deleted every 3 months. You can disable this feature at any time.
            </Text>
          </View>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Account Information:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              If you register for an account, we collect your email address and
              name. This information is used to manage your account, provide
              personalized recommendations, and save your preferences.
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            2. How We Use Your Information
          </Text>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • To provide the features of the App, including personalized
              travel recommendations and location-based suggestions.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • To improve and personalize your experience by learning your
              preferences and travel interests.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • To process subscription payments via Apple&apos;s in-app
              purchase system.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • To save your favorite recommendations and preferences across
              devices (Pro subscribers only).
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • To improve recommendation quality by excluding places you&apos;ve
              already seen in recent searches (if enabled).
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            3. Data Retention and Deletion (Right to Delete)
          </Text>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Retention:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              We retain your data only as long as your account is active.
              Location data is processed temporarily and is not stored
              long-term. Your search history is automatically cleared every 3
              months to maintain privacy and ensure fresh recommendations.
            </Text>
          </View>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Account Deletion:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              You have the right to delete your account and all associated data
              at any time. You can initiate this process directly within the App
              by navigating to Settings → Delete Account. Once you confirm
              account deletion, all your personal data, saved recommendations,
              search history, custom preferences, and preferences will be
              permanently removed from our systems.
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            4. Third-Party Services
          </Text>
          <Text className="text-base text-gray-900 leading-6 mb-3">
            We may share data with the following third-party providers for
            operational purposes:
          </Text>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Google Maps Platform</Text> - We
              use Google Maps API for geocoding, place search, map display, and
              location services. Your location data may be processed by Google
              in accordance with their privacy policy.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Supabase</Text> - We use
              Supabase for user authentication and database storage. Your
              account information and saved data are stored securely on
              Supabase&apos;s infrastructure.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Google Gemini API</Text> - We
              use Google&apos;s Gemini API to generate personalized travel
              recommendations based on your preferences. Your search queries and
              preferences may be processed by Google to provide recommendations.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Apple</Text> - We use
              Apple&apos;s in-app purchase system for subscription payments.
              Payment information is processed by Apple and is subject to
              Apple&apos;s privacy policy.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">RevenueCat</Text> - We use
              RevenueCat to manage subscriptions and in-app purchases.
              RevenueCat processes subscription data and purchase information in
              accordance with their privacy policy.
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            5. Data Security
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            We implement appropriate technical and organizational measures to
            protect your personal information against unauthorized access,
            alteration, disclosure, or destruction. This includes encryption of
            data in transit and at rest, secure authentication methods, and
            regular security assessments. However, no method of transmission
            over the Internet or electronic storage is 100% secure, and we
            cannot guarantee absolute security.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            6. Your Rights
          </Text>
          <Text className="text-base text-gray-900 leading-6 mb-2">
            Depending on your location, you may have certain rights regarding
            your personal information:
          </Text>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Access</Text> - You can request
              access to your personal data.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Correction</Text> - You can
              update or correct your account information through the App
              settings.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Deletion</Text> - You can delete
              your account and all associated data at any time.
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • <Text className="font-semibold">Data Portability</Text> - You
              can request a copy of your data in a portable format.
            </Text>
          </View>
          <Text className="text-base text-gray-900 leading-6 mt-2">
            To exercise these rights, please contact us at the email address
            provided below.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            7. Children&apos;s Privacy
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            Our App is not intended for children under the age of 13. We do not
            knowingly collect personal information from children under 13. If
            you are a parent or guardian and believe your child has provided us
            with personal information, please contact us immediately. If we
            become aware that we have collected personal information from a
            child under 13, we will take steps to delete such information
            promptly.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            8. Changes to This Privacy Policy
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            We may update this Privacy Policy from time to time to reflect
            changes in our practices or for other operational, legal, or
            regulatory reasons. We will notify you of any material changes by
            posting the new Privacy Policy in the App and updating the
            &quot;Last Updated&quot; date. Your continued use of the App after
            such changes constitutes your acceptance of the updated Privacy
            Policy.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            9. Contact Us
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            If you have questions about this Privacy Policy, please contact us
            at:
          </Text>
          <Text className="text-base text-gray-900 leading-6 mt-2">
            Email: gogoapps29@gmail.com
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
