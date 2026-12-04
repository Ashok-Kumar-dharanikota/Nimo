import React from 'react';

export default function PrivacyPolicyWeb() {
  return (
    <article className="max-w-3xl mx-auto py-8">
      <header className="mb-10 pb-6 border-b border-surfaceContainer">
        <h1 className="font-jakarta text-[36px] font-bold text-primary tracking-tight mb-3">
          Privacy Policy
        </h1>
        <p className="font-jakarta text-[14px] text-onSurfaceVariant/60">
          Last Updated: October 5, 2026
        </p>
      </header>

      <section className="space-y-8 font-jakarta text-[16px] leading-[26px] text-onSurfaceVariant">
        {/* Local-First Privacy Guard */}
        <div className="bg-surfaceContainerLow border border-outlineVariant/40 rounded-2xl p-6 mb-6">
          <h3 className="text-primary font-semibold text-[18px] mb-2">Local-First Privacy Guard</h3>
          <p className="text-[15px] text-onSurfaceVariant">
            Nimo is built as a local-first application. All of your personal journal entries, reflections, streak counts, and intentions are stored entirely on your physical device. We do not sync, store, or backup your personal journaling content to remote servers.
          </p>
        </div>

        {/* 1. Information We Collect */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">1. Information We Collect</h2>
          <p className="mb-4">
            Nimo is intentionally architected to minimize data collection:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              <strong className="text-primary">Personal Content:</strong> Your journal entries, reflections, tags, voice memos, and habits stay exclusively on your device in local databases (SQLite and MMKV).
            </li>
            <li>
              <strong className="text-primary">Optional Google Sign-In:</strong> If you choose to sign in with Google, we receive basic profile details (your name, email address, and profile picture) to personalize your experience and facilitate user-controlled backups. This profile information is stored locally on your device and is not collected or stored on our remote servers.
            </li>
            <li>
              <strong className="text-primary">No Account Requirement:</strong> You can use Nimo completely anonymously without signing in.
            </li>
          </ul>
        </div>

        {/* 2. Local Storage & On-Device AI */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">2. Local Storage & On-Device AI Guarantee</h2>
          <p className="mb-4">
            Your data is stored securely using local on-device database systems. This data can only be accessed through the Nimo application on your physical device.
          </p>
          <p className="mb-4">
            <strong className="text-primary">Local AI Guarantee:</strong> All AI features (including natural language chat and semantic search) are executed locally on your device using on-device models. Your journal entries and queries are never sent to external AI cloud APIs (such as OpenAI or Anthropic).
          </p>
          <p className="font-semibold text-primary">
            Important Note: Because Nimo is local-first, if you delete the application from your device without creating a personal cloud backup, your saved entries and settings will be permanently removed, as we do not maintain server-side copies.
          </p>
        </div>

        {/* 3. Third-Party Analytics (Vexo Analytics) & Google Play Data Safety */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">3. Third-Party Analytics (Vexo Analytics)</h2>
          <p className="mb-4">
            To ensure app stability, detect performance regressions, and understand how users navigate the application, Nimo utilizes <strong className="text-primary">Vexo Analytics</strong>, a third-party analytics service provider.
          </p>
          <p className="mb-4">
            In accordance with Google Play Store's Data Safety standards, the following data types are collected and processed:
          </p>
          
          <div className="bg-surfaceContainerLow border border-outlineVariant/40 rounded-2xl p-6 mb-4 space-y-4">
            <div>
              <h4 className="text-primary font-semibold text-[16px] mb-1">Device or Other IDs</h4>
              <p className="text-[15px] text-onSurfaceVariant">
                An anonymous, randomly generated installation identifier. This identifier distinguishes unique app instances and sessions without identifying you personally or linking to your personal identity.
              </p>
            </div>
            <div className="border-t border-outlineVariant/30 pt-4">
              <h4 className="text-primary font-semibold text-[16px] mb-1">App Interactions</h4>
              <p className="text-[15px] text-onSurfaceVariant">
                Aggregated, anonymized interaction metrics, such as screens viewed, button taps, and feature navigation paths. This data helps us understand user behavior, improve app navigation, and enhance the overall experience.
              </p>
            </div>
            <div className="border-t border-outlineVariant/30 pt-4">
              <h4 className="text-primary font-semibold text-[16px] mb-1">Diagnostics & Crash Logs</h4>
              <p className="text-[15px] text-onSurfaceVariant">
                Diagnostic reports, stack traces, and crash logs generated when an unexpected error occurs. This allows us to quickly diagnose and fix technical bugs and ensure high performance.
              </p>
            </div>
          </div>

          <div className="bg-surfaceContainerLow border border-outlineVariant/40 rounded-2xl p-5 mb-4">
            <p className="text-[15px] font-semibold text-primary mb-1">
              Strict Content Isolation:
            </p>
            <p className="text-[15px] text-onSurfaceVariant">
              Vexo Analytics does NOT have access to, receive, or process any of your personal journal entries, notes, reflections, thoughts, or Google account credentials. Your journal content remains strictly isolated on your device.
            </p>
          </div>

          <p className="mb-2">
            We do not sell, rent, or trade your data. We do not use third-party advertising networks, nor do we track users across unrelated apps or websites.
          </p>
        </div>

        {/* 4. Data Security & Encryption in Transit */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">4. Data Security & Encryption in Transit</h2>
          <p className="mb-4">
            We prioritize the security of your data:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              <strong className="text-primary">Encrypted in Transit:</strong> All data transmitted to Vexo Analytics or other network endpoints is fully encrypted in transit using industry-standard HTTPS and Transport Layer Security (TLS) cryptographic protocols.
            </li>
            <li>
              <strong className="text-primary">On-Device Security:</strong> Because personal data resides locally on your device, it is protected by your device operating system's security architecture. We recommend utilizing a secure device passcode, PIN, or biometric lock to safeguard your physical device.
            </li>
          </ul>
        </div>

        {/* 5. Data Deletion & User Rights */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">5. Data Deletion & User Rights</h2>
          <p className="mb-4">
            In compliance with Google Play Store's Data Safety policies and applicable privacy laws, users have the right to request the deletion of their analytics data.
          </p>
          <div className="bg-surfaceContainerLow border border-outlineVariant/40 rounded-2xl p-6 mb-4">
            <h4 className="text-primary font-semibold text-[16px] mb-2">How to Request Analytics Data Deletion:</h4>
            <p className="text-[15px] text-onSurfaceVariant mb-3">
              If you wish to request the deletion of any anonymous analytics data, crash logs, or identifiers associated with your device instance, please contact us by email:
            </p>
            <p className="text-[15px] text-primary font-medium mb-3">
              Email:{' '}
              <a 
                href="mailto:ashok.d.paul@gmail.com?subject=Nimo%20Data%20Deletion%20Request"
                className="text-sage font-semibold underline hover:opacity-80 transition-opacity"
              >
                ashok.d.paul@gmail.com
              </a>
            </p>
            <p className="text-[14px] text-onSurfaceVariant/80">
              Please include "Data Deletion Request" in your subject line. Upon receiving your request, we will promptly process it and coordinate with our analytics provider to purge the associated analytics records.
            </p>
          </div>
          <p className="text-[15px] text-onSurfaceVariant">
            To delete your local journal entries, settings, and on-device records, you can clear the app data or uninstall the Nimo app from your device at any time.
          </p>
        </div>

        {/* 6. Children's Privacy */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">6. Children's Privacy</h2>
          <p className="mb-4">
            Nimo is not directed to individuals under the age of 13. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us so we can take immediate corrective measures.
          </p>
        </div>

        {/* 7. Changes to this Privacy Policy */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">7. Changes to this Privacy Policy</h2>
          <p className="mb-4">
            We may update our Privacy Policy periodically to reflect changes in our practices, services, or legal obligations. Any updates will be posted on this page with an updated "Last Updated" date.
          </p>
        </div>

        {/* 8. Contact Us */}
        <div>
          <h2 className="text-primary font-bold text-[22px] mb-3 tracking-tight">8. Contact Us</h2>
          <p>
            If you have any questions, feedback, or inquiries regarding this Privacy Policy or your data privacy, please contact us at:{' '}
            <a 
              href="mailto:ashok.d.paul@gmail.com" 
              className="text-sage font-semibold underline hover:opacity-80 transition-opacity"
            >
              ashok.d.paul@gmail.com
            </a>
            .
          </p>
        </div>
      </section>
    </article>
  );
}
