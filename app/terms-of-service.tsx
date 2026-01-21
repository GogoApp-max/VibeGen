import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TermsOfService() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-gray-50">
      <SettingsHeader title="Terms of Service" showBackButton={true} />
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
          <Text className="text-lg font-bold text-gray-900 mb-3">
            1. Agreement to Terms
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            By downloading or using{" "}
            <Text className="font-semibold">VibeGen</Text>, you agree to these
            Terms of Service and the standard Apple Licensed Application End
            User License Agreement (EULA).
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            2. Prohibited Conduct
          </Text>
          <Text className="text-base text-gray-900 leading-6 mb-2">
            You agree not to use the App for any unlawful purpose, harass
            others, or attempt to reverse-engineer the software. Specifically,
            you agree not to:
          </Text>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • Use the App for any illegal or unauthorized purpose
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • Harass, abuse, or harm other users
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • Attempt to reverse-engineer, decompile, or disassemble the
              software
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • Interfere with or disrupt the App&apos;s functionality or
              servers
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • Violate any applicable laws or regulations
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            3. User Generated Content
          </Text>
          <Text className="text-base text-gray-900 leading-6 mb-2">
            You are responsible for any content (including custom categories,
            custom styles, search queries, saved recommendations, and any other
            user-generated content) you create or submit through the App.
          </Text>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • You represent that you own or have the right to use all content
              you submit
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • We have zero tolerance for objectionable content or abusive
              users
            </Text>
          </View>
          <View className="mb-2">
            <Text className="text-base text-gray-900 leading-6">
              • We reserve the right to remove content and ban users who violate
              these guidelines
            </Text>
          </View>
          <Text className="text-base text-gray-900 leading-6 mt-2">
            Objectionable content includes, but is not limited to: hate speech,
            harassment, threats, spam, false information, or content that
            violates intellectual property rights.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            4. Premium Subscriptions
          </Text>
          <Text className="text-base text-gray-900 leading-6 mb-3">
            VibeGen offers premium subscription plans (Basic and Pro) that
            provide enhanced features and increased AI recommendation limits.
            Basic plan includes 30 AI recommendations per month, and Pro plan
            includes 100 AI recommendations per month. Both plans offer
            unlimited location searches, unlimited favorites, and support.
          </Text>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Payment:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              Payment will be charged to your Apple ID account at the
              confirmation of purchase.
            </Text>
          </View>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Auto-Renewal:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              Subscription automatically renews unless it is canceled at least
              24 hours before the end of the current period. Your account will
              be charged for renewal within 24 hours prior to the end of the
              current period.
            </Text>
          </View>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              Management:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              You can manage and cancel your subscriptions by going to your App
              Store account settings after purchase. Cancellation will take
              effect at the end of the current subscription period.
            </Text>
          </View>
          <View className="mb-3">
            <Text className="text-base font-semibold text-gray-900 mb-2">
              No Refunds:
            </Text>
            <Text className="text-base text-gray-900 leading-6">
              Any unused portion of a free trial period, if offered, will be
              forfeited when you purchase a subscription. All purchases are
              final, and refunds are handled according to Apple&apos;s refund
              policy.
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            5. Disclaimer of Warranties
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            The App and its content (including destination suggestions, travel
            recommendations, and location information) are provided &quot;as
            is&quot; without warranty of any kind, either express or implied. We
            do not guarantee the accuracy, completeness, safety, or
            accessibility of suggested locations. You acknowledge that travel
            recommendations are generated using artificial intelligence and may
            contain errors or inaccuracies. You are solely responsible for
            verifying information about any location before visiting.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            6. Limitation of Liability
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            To the maximum extent permitted by law, VibeGen and its operators
            shall not be liable for any indirect, incidental, special,
            consequential, or punitive damages, or any loss of profits or
            revenues, whether incurred directly or indirectly, or any loss of
            data, use, goodwill, or other intangible losses, resulting from your
            use of the App or any content provided through the App.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            7. Intellectual Property
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            The App, including its original content, features, and
            functionality, is owned by VibeGen and is protected by international
            copyright, trademark, patent, trade secret, and other intellectual
            property laws. You may not copy, modify, distribute, sell, or lease
            any part of the App without our prior written consent.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            8. Termination
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            We reserve the right to terminate or suspend your account and access
            to the App immediately, without prior notice or liability, for any
            reason, including if you breach these Terms of Service. Upon
            termination, your right to use the App will cease immediately.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            9. Changes to Terms
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            We reserve the right to modify or replace these Terms of Service at
            any time. If a revision is material, we will provide at least 30
            days notice prior to any new terms taking effect. Your continued use
            of the App after any changes constitutes your acceptance of the new
            Terms of Service.
          </Text>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mb-3">
            10. Contact Information
          </Text>
          <Text className="text-base text-gray-900 leading-6">
            For support or questions regarding these terms, please contact us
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
