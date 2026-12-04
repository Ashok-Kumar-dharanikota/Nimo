import { useRouter } from 'expo-router';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PrivacyPolicyNative() {
  const router = useRouter();

  const handleEmailPress = (subject?: string) => {
    const url = subject
      ? `mailto:ashok.d.paul@gmail.com?subject=${encodeURIComponent(subject)}`
      : 'mailto:ashok.d.paul@gmail.com';
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-surfaceVariant">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full bg-surfaceContainerLow active:opacity-75"
        >
          <Text className="text-primary font-bold text-lg">←</Text>
        </TouchableOpacity>
        <Text className="font-jakarta text-[18px] font-bold text-primary ml-4">
          Privacy Policy
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1 px-5 py-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
      >
        <Text className="font-jakarta text-[28px] font-bold text-primary mb-2 tracking-tight">
          Privacy Policy
        </Text>
        <Text className="font-jakarta text-[13px] text-onSurfaceVariant/60 mb-6">
          Last Updated: October 5, 2026
        </Text>

        <View className="bg-surfaceContainerLow rounded-[20px] p-5 border border-surfaceVariant mb-6">
          <Text className="font-jakarta text-[16px] font-bold text-primary mb-1">
            Local-First Privacy Guard
          </Text>
          <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant">
            Nimo is built as a local-first application. All of your personal journal entries, reflections, streak counts, and intentions are stored entirely on your physical device. We do not sync, store, or backup your personal journaling content to remote servers.
          </Text>
        </View>

        <View className="space-y-6">
          {/* 1. Information We Collect */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              1. Information We Collect
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-2">
              Nimo is intentionally architected to minimize data collection:
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-2">
              • <Text className="font-bold text-primary">Personal Content:</Text> Your journal entries, reflections, tags, voice memos, and habits stay exclusively on your device in local databases (SQLite and MMKV).
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-2">
              • <Text className="font-bold text-primary">Optional Google Sign-In:</Text> If you choose to sign in with Google, we receive basic profile details (your name, email address, and profile picture) to personalize your experience and facilitate user-controlled backups. This profile information is stored locally on your device and is not collected or stored on our remote servers.
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant">
              • <Text className="font-bold text-primary">No Account Requirement:</Text> You can use Nimo completely anonymously without signing in.
            </Text>
          </View>

          {/* 2. Local Storage & On-Device AI */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              2. Local Storage & On-Device AI Guarantee
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-2">
              Your data is stored securely using local on-device database systems. This data can only be accessed through the Nimo application on your physical device.
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-2">
              <Text className="font-bold text-primary">Local AI Guarantee:</Text> All AI features (including natural language chat and semantic search) are executed locally on your device using on-device models. Your journal entries and queries are never sent to external AI cloud APIs (such as OpenAI or Anthropic).
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-primary font-semibold">
              Important: Because Nimo is local-first, if you delete the application from your device without creating a personal cloud backup, your saved entries and settings will be permanently removed, as we do not maintain server-side copies.
            </Text>
          </View>

          {/* 3. Third-Party Analytics (Vexo Analytics) & Google Play Data Safety */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              3. Third-Party Analytics (Vexo Analytics)
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-3">
              To ensure app stability, detect performance regressions, and understand how users navigate the application, Nimo utilizes <Text className="font-bold text-primary">Vexo Analytics</Text>, a third-party analytics service provider.
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-3">
              In accordance with Google Play Store's Data Safety standards, the following data types are collected and processed:
            </Text>

            <View className="bg-surfaceContainerLow rounded-[16px] p-4 border border-surfaceVariant space-y-3 mb-3">
              <View>
                <Text className="font-jakarta text-[14px] font-bold text-primary mb-1">
                  Device or Other IDs
                </Text>
                <Text className="font-jakarta text-[13px] leading-[20px] text-onSurfaceVariant">
                  An anonymous, randomly generated installation identifier. This identifier distinguishes unique app instances and sessions without identifying you personally or linking to your personal identity.
                </Text>
              </View>
              <View className="border-t border-surfaceVariant/60 pt-3">
                <Text className="font-jakarta text-[14px] font-bold text-primary mb-1">
                  App Interactions
                </Text>
                <Text className="font-jakarta text-[13px] leading-[20px] text-onSurfaceVariant">
                  Aggregated, anonymized interaction metrics, such as screens viewed, button taps, and feature navigation paths to help us improve app navigation and usability.
                </Text>
              </View>
              <View className="border-t border-surfaceVariant/60 pt-3">
                <Text className="font-jakarta text-[14px] font-bold text-primary mb-1">
                  Diagnostics & Crash Logs
                </Text>
                <Text className="font-jakarta text-[13px] leading-[20px] text-onSurfaceVariant">
                  Diagnostic reports, stack traces, and crash logs generated when an unexpected error occurs, allowing us to resolve technical bugs promptly.
                </Text>
              </View>
            </View>

            <View className="bg-surfaceContainerLow rounded-[16px] p-4 border border-surfaceVariant mb-3">
              <Text className="font-jakarta text-[14px] font-bold text-primary mb-1">
                Strict Content Isolation:
              </Text>
              <Text className="font-jakarta text-[13px] leading-[20px] text-onSurfaceVariant">
                Vexo Analytics does NOT have access to, receive, or process any of your personal journal entries, notes, reflections, thoughts, or Google account credentials. Your journal content remains strictly isolated on your device.
              </Text>
            </View>

            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant">
              We do not sell, rent, or trade your data. We do not use third-party advertising networks, nor do we track users across unrelated apps or websites.
            </Text>
          </View>

          {/* 4. Data Security & Encryption in Transit */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              4. Data Security & Encryption in Transit
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-2">
              • <Text className="font-bold text-primary">Encrypted in Transit:</Text> All data transmitted to Vexo Analytics or other network endpoints is fully encrypted in transit using industry-standard HTTPS and Transport Layer Security (TLS) cryptographic protocols.
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant">
              • <Text className="font-bold text-primary">On-Device Security:</Text> Because personal data resides locally on your device, it is protected by your device operating system's security architecture. We recommend utilizing a secure device passcode, PIN, or biometric lock to safeguard your physical device.
            </Text>
          </View>

          {/* 5. Data Deletion & User Rights */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              5. Data Deletion & User Rights
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-3">
              In compliance with Google Play Store's Data Safety policies and applicable privacy laws, users have the right to request the deletion of their analytics data.
            </Text>
            <View className="bg-surfaceContainerLow rounded-[16px] p-4 border border-surfaceVariant mb-3">
              <Text className="font-jakarta text-[14px] font-bold text-primary mb-2">
                How to Request Analytics Data Deletion:
              </Text>
              <Text className="font-jakarta text-[13px] leading-[20px] text-onSurfaceVariant mb-2">
                If you wish to request the deletion of any anonymous analytics data, crash logs, or identifiers associated with your device instance, please email us directly:
              </Text>
              <TouchableOpacity
                onPress={() => handleEmailPress('Nimo Data Deletion Request')}
                className="mb-2"
              >
                <Text className="font-jakarta text-[14px] font-semibold text-sage underline">
                  ashok.d.paul@gmail.com
                </Text>
              </TouchableOpacity>
              <Text className="font-jakarta text-[12px] leading-[18px] text-onSurfaceVariant/70">
                Please include "Data Deletion Request" in your subject line. Upon receiving your request, we will promptly process it and coordinate with our analytics provider to purge the associated analytics records.
              </Text>
            </View>
            <Text className="font-jakarta text-[13px] leading-[20px] text-onSurfaceVariant">
              To delete your local journal entries, settings, and on-device records, you can clear the app data or uninstall the Nimo app from your device at any time.
            </Text>
          </View>

          {/* 6. Children's Privacy */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              6. Children's Privacy
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant">
              Nimo is not directed to individuals under the age of 13. We do not knowingly collect personal information from children.
            </Text>
          </View>

          {/* 7. Changes to this Privacy Policy */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              7. Changes to this Privacy Policy
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant">
              We may update our Privacy Policy periodically. Any updates will be reflected with an updated "Last Updated" date.
            </Text>
          </View>

          {/* 8. Contact Us */}
          <View>
            <Text className="font-jakarta text-[18px] font-bold text-primary mb-2">
              8. Contact Us
            </Text>
            <Text className="font-jakarta text-[14px] leading-[22px] text-onSurfaceVariant mb-1">
              If you have questions, feedback, or data requests, contact us at:
            </Text>
            <TouchableOpacity onPress={() => handleEmailPress()}>
              <Text className="font-jakarta text-[14px] font-semibold text-sage underline">
                ashok.d.paul@gmail.com
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
