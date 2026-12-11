import type { Metadata } from "next";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/Card";
import { ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service \u2014 Together Booth",
  description: "Terms of Service for Together Booth. Please read these terms carefully before using our service.",
  openGraph: {
    title: "Terms of Service \u2014 Together Booth",
    description: "Terms of Service for Together Booth.",
    type: "website",
    locale: "en_US",
    siteName: "Together Booth",
  },
  robots: "index, follow",
};

const sections = [
  { id: "introduction", title: "1. Introduction" },
  { id: "eligibility", title: "2. Eligibility and Accounts" },
  { id: "guest-access", title: "3. Guest Access and Invitations" },
  { id: "camera-permissions", title: "4. Camera and Photo Permissions" },
  { id: "user-content", title: "5. User Content and Ownership" },
  { id: "acceptable-use", title: "6. Acceptable Use" },
  { id: "privacy", title: "7. Privacy and Data" },
  { id: "availability", title: "8. Service Availability" },
  { id: "termination", title: "9. Termination" },
  { id: "disclaimers", title: "10. Disclaimers and Limitation of Liability" },
  { id: "changes", title: "11. Changes to Terms" },
  { id: "contact", title: "12. Contact Information" },
];

export default function TermsPage() {
  return (
    <PublicLayout>
      <article className="max-w-3xl mx-auto">
        <header className="mb-12 md:mb-16">
          <Link
            href="/"
            className="font-display font-medium text-2xl md:text-3xl text-foreground hover:opacity-80 transition-opacity inline-block mb-8"
            aria-label="Together Booth home"
          >
            Together Booth
          </Link>
          <h1 className="font-display font-semibold text-4xl md:text-5xl text-charcoal mb-4">Terms of Service</h1>
          <p className="text-muted-foreground text-lg">
            Last updated: December 2026
          </p>
        </header>

        <nav className="mb-12 md:mb-16" aria-label="Table of contents">
          <Card variant="outlined" padding="lg">
            <h2 className="font-display font-semibold text-xl text-charcoal mb-4">Contents</h2>
            <ul className="space-y-2" role="list">
              {sections.map((section) => (
                <li key={section.id}>
                  <Link
                    href={`#${section.id}`}
                    className="text-sm text-muted-foreground hover:text-charcoal transition-colors flex items-center gap-2"
                  >
                    <ChevronRight className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    {section.title}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </nav>

        <div className="space-y-12 md:space-y-16">
          <section id="introduction" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">1. Introduction</h2>
            <p className="text-muted-foreground mb-4">
              Welcome to Together Booth. Together Booth is a private photobooth platform that allows couples and invited guests to connect remotely, take photographs together, and preserve shared memories in a personal digital space.
            </p>
            <p className="text-muted-foreground mb-4">
              These Terms of Service (&quot;Terms&quot;) govern your access to and use of the Together Booth website, mobile application, and related services (collectively, the &quot;Service&quot;). By accessing or using the Service, you agree to be bound by these Terms. If you do not agree to these Terms, you may not use the Service.
            </p>
            <p className="text-muted-foreground mb-4">
              Together Booth is operated by <strong>[Legal Operator Name \u2014 REQUIRES OWNER INPUT]</strong> (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). These Terms constitute a legally binding agreement between you and Together Booth.
            </p>
          </section>

          <section id="eligibility" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">2. Eligibility and Accounts</h2>
            <h3 className="font-medium text-charcoal mb-2">2.1 Registration</h3>
            <p className="text-muted-foreground mb-4">
              To create a permanent account and access certain features, you must register for an account. You must provide accurate, current, and complete information during registration and keep your account information updated.
            </p>
            <h3 className="font-medium text-charcoal mb-2">2.2 Age Requirement</h3>
            <p className="text-muted-foreground mb-4">
              <strong>[REQUIRES LEGAL CONFIRMATION \u2014 Minimum age for account creation must be determined based on applicable law and confirmed by legal counsel.]</strong>
            </p>
            <h3 className="font-medium text-charcoal mb-2">2.3 Account Security</h3>
            <p className="text-muted-foreground mb-4">
              You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. You must notify us immediately of any unauthorized use or security breach.
            </p>
            <h3 className="font-medium text-charcoal mb-2">2.4 Account Termination</h3>
            <p className="text-muted-foreground mb-4">
              We may suspend or terminate your account if you violate these Terms, engage in fraudulent activity, or if required by law. Upon termination, your right to use the Service ceases immediately. Certain provisions survive termination.
            </p>
          </section>

          <section id="guest-access" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">3. Guest Access and Invitations</h2>
            <p className="text-muted-foreground mb-4">
              Together Booth allows users to create temporary photobooth sessions (&quot;Rooms&quot;) and share private invitation links with a partner or guest. Guest access does not require account creation.
            </p>
            <h3 className="font-medium text-charcoal mb-2">3.1 Invitation Links</h3>
            <p className="text-muted-foreground mb-4">
              Invitation links are private and intended only for the invited person. You must not share invitation links publicly, post them on social media, or distribute them to unauthorized individuals.
            </p>
            <h3 className="font-medium text-charcoal mb-2">3.2 Access Restrictions</h3>
            <p className="text-muted-foreground mb-4">
              Guest access is limited to the specific Room and expires according to the session duration. We reserve the right to restrict or revoke access at any time for security, legal, or operational reasons.
            </p>
            <h3 className="font-medium text-charcoal mb-2">3.3 Bypassing Controls</h3>
            <p className="text-muted-foreground mb-4">
              You must not attempt to bypass access controls, guess invitation tokens, or access Rooms without a valid invitation. Such actions violate these Terms and may result in legal consequences.
            </p>
          </section>

          <section id="camera-permissions" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">4. Camera and Photo Permissions</h2>
            <p className="text-muted-foreground mb-4">
              The Service requires camera access to capture photographs. You will be prompted to grant camera permission before using the photobooth feature.
            </p>
            <h3 className="font-medium text-charcoal mb-2">4.1 Consent</h3>
            <p className="text-muted-foreground mb-4">
              You are responsible for obtaining appropriate consent from any person whose image you capture or share using the Service. Together Booth does not verify consent between participants.
            </p>
            <h3 className="font-medium text-charcoal mb-2">4.2 Responsibility for Shared Content</h3>
            <p className="text-muted-foreground mb-4">
              You are solely responsible for the photographs you capture and share. You must not use the Service to capture or distribute illegal, harassing, or non-consensual intimate imagery.
            </p>
          </section>

          <section id="user-content" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">5. User Content and Ownership</h2>
            <h3 className="font-medium text-charcoal mb-2">5.1 Your Content</h3>
            <p className="text-muted-foreground mb-4">
              You retain ownership of all photographs, captions, and other content you create, upload, or share through the Service (&quot;User Content&quot;), subject to applicable law.
            </p>
            <h3 className="font-medium text-charcoal mb-2">5.2 License to Operate</h3>
            <p className="text-muted-foreground mb-4">
              By using the Service, you grant Together Booth a limited, non-exclusive, worldwide, royalty-free license to store, process, display, and transmit your User Content solely for the purpose of operating and providing the Service to you and your authorized partners.
            </p>
            <h3 className="font-medium text-charcoal mb-2">5.3 No Ownership Claim</h3>
            <p className="text-muted-foreground mb-4">
              Together Booth does not claim ownership of your photographs or memories. We do not sell, license, or distribute your User Content to third parties for commercial purposes.
            </p>
            <h3 className="font-medium text-charcoal mb-2">5.4 Prohibited Content</h3>
            <p className="text-muted-foreground mb-4">
              You must not upload, capture, or share content that:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li>Violates any law or regulation</li>
              <li>Infringes intellectual property rights</li>
              <li>Contains harassment, hate speech, or threats</li>
              <li>Depicts non-consensual intimate imagery</li>
              <li>Contains malware or malicious code</li>
            </ul>
          </section>

          <section id="acceptable-use" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">6. Acceptable Use</h2>
            <p className="text-muted-foreground mb-4">
              You agree not to use the Service to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li>Gain unauthorized access to any system, account, or data</li>
              <li>Harass, intimidate, or threaten any person</li>
              <li>Impersonate another person or entity</li>
              <li>Interfere with the security or integrity of the Service</li>
              <li>Violate the privacy of others</li>
              <li>Distribute malware, viruses, or harmful code</li>
              <li>Use the Service for any illegal purpose</li>
              <li>Reverse engineer, decompile, or attempt to extract source code</li>
            </ul>
            <p className="text-muted-foreground mb-4">
              We may monitor usage to enforce these Terms and protect the Service.
            </p>
          </section>

          <section id="privacy" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">7. Privacy and Data</h2>
            <p className="text-muted-foreground mb-4">
              Your personal information is handled in accordance with our <Link href="/privacy" className="text-accent hover:underline">Privacy Policy</Link>. By using the Service, you consent to the collection and use of information as described in the Privacy Policy.
            </p>
          </section>

          <section id="availability" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">8. Service Availability</h2>
            <p className="text-muted-foreground mb-4">
              We strive to maintain high availability but do not guarantee uninterrupted or error-free access. The Service may be temporarily unavailable due to maintenance, upgrades, network issues, or circumstances beyond our control. We may suspend or discontinue any feature at any time with reasonable notice where practicable.
            </p>
          </section>

          <section id="termination" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">9. Termination</h2>
            <h3 className="font-medium text-charcoal mb-2">9.1 Termination by You</h3>
            <p className="text-muted-foreground mb-4">
              You may close your account at any time through the account settings. Upon closure, your profile and associated data will be processed in accordance with our data retention practices and applicable law.
            </p>
            <h3 className="font-medium text-charcoal mb-2">9.2 Termination by Us</h3>
            <p className="text-muted-foreground mb-4">
              We may suspend or terminate your access if you materially breach these Terms, engage in illegal activity, or if required by law. We will provide notice where practicable, except where immediate action is necessary to protect the Service or others.
            </p>
            <h3 className="font-medium text-charcoal mb-2">9.3 Effect of Termination</h3>
            <p className="text-muted-foreground mb-4">
              Upon termination, your right to use the Service ceases. Provisions that by their nature survive termination (including ownership, disclaimers, limitations of liability, and governing law) will remain in effect.
            </p>
          </section>

          <section id="disclaimers" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">10. Disclaimers and Limitation of Liability</h2>
            <h3 className="font-medium text-charcoal mb-2">10.1 No Warranties</h3>
            <p className="text-muted-foreground mb-4">
              THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT.
            </p>
            <h3 className="font-medium text-charcoal mb-2">10.2 Limitation of Liability</h3>
            <p className="text-muted-foreground mb-4">
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, TOGETHER BOOTH AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF DATA, MEMORIES, REVENUE, OR GOODWILL, ARISING OUT OF OR RELATED TO YOUR USE OF THE SERVICE.
            </p>
            <p className="text-muted-foreground mb-4">
              OUR TOTAL LIABILITY FOR ANY CLAIM ARISING FROM THESE TERMS SHALL NOT EXCEED THE GREATER OF (A) THE AMOUNT YOU PAID TO US IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM, OR (B) ONE HUNDRED DOLLARS ($100).
            </p>
            <h3 className="font-medium text-charcoal mb-2">10.3 Consumer Rights</h3>
            <p className="text-muted-foreground mb-4">
              Some jurisdictions do not allow the exclusion or limitation of certain warranties or liabilities. The limitations above apply only to the extent permitted by applicable law. Nothing in these Terms limits your rights as a consumer under applicable law that cannot be contractually waived.
            </p>
          </section>

          <section id="changes" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">11. Changes to Terms</h2>
            <p className="text-muted-foreground mb-4">
              We may update these Terms from time to time. Material changes will be communicated via email, in-app notification, or by posting the revised Terms on this page with an updated &quot;Last updated&quot; date. Your continued use of the Service after changes take effect constitutes acceptance of the new Terms.
            </p>
          </section>

          <section id="contact" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">12. Contact Information</h2>
            <p className="text-muted-foreground mb-4">
              If you have questions about these Terms, please contact us:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Legal Operator:</strong> [Legal Operator Name \u2014 REQUIRES OWNER INPUT]</li>
              <li><strong>Email:</strong> [legal@togetherbooth.example \u2014 REQUIRES OWNER INPUT]</li>
              <li><strong>Address:</strong> [Business Address \u2014 REQUIRES OWNER INPUT IF REQUIRED BY LAW]</li>
            </ul>
            <p className="text-muted-foreground text-sm">
              <em>Note: The above contact information uses placeholders. The legal operator must replace these with actual verified information before the Terms are considered complete and enforceable.</em>
            </p>
          </section>
        </div>

        <footer className="mt-16 pt-8 border-t border-border">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:text-charcoal transition-colors"
            >
              Read our Privacy Policy
            </Link>
            <Link
              href="/"
              className="text-sm text-accent hover:underline"
            >
              \u2190 Back to Together Booth
            </Link>
          </div>
        </footer>
      </article>
    </PublicLayout>
  );
}