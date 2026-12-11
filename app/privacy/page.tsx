import type { Metadata } from "next";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/Card";
import { ChevronRight, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy \u2014 Together Booth",
  description: "Privacy Policy for Together Booth. Learn how we collect, use, and protect your personal information.",
  openGraph: {
    title: "Privacy Policy \u2014 Together Booth",
    description: "Privacy Policy for Together Booth.",
    type: "website",
    locale: "en_US",
    siteName: "Together Booth",
  },
  robots: "index, follow",
};

const sections = [
  { id: "introduction", title: "1. Introduction" },
  { id: "information-collected", title: "2. Information We Collect" },
  { id: "camera-microphone", title: "3. Camera and Microphone Permissions" },
  { id: "how-we-use", title: "4. How We Use Information" },
  { id: "storage", title: "5. How We Store Information" },
  { id: "sharing", title: "6. Sharing of Information" },
  { id: "guest-access", title: "7. Guest Access and Shared Memories" },
  { id: "retention", title: "8. Data Retention" },
  { id: "user-rights", title: "9. User Rights" },
  { id: "children", title: "10. Children\u2019s Privacy" },
  { id: "security", title: "11. Security" },
  { id: "international", title: "12. International Data Transfers" },
  { id: "changes", title: "13. Changes to This Policy" },
  { id: "contact", title: "14. Contact Us" },
];

export default function PrivacyPage() {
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
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-accent" aria-hidden="true" />
            <h1 className="font-display font-semibold text-4xl md:text-5xl text-charcoal">Privacy Policy</h1>
          </div>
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
              Together Booth (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) respects your privacy. This Privacy Policy explains how we collect, use, store, and share your information when you use our photobooth platform.
            </p>
            <p className="text-muted-foreground mb-4">
              Together Booth is operated by <strong>[Legal Operator Name \u2014 REQUIRES OWNER INPUT]</strong>. This Policy applies to the Together Booth website, mobile application, and related services (collectively, the &quot;Service&quot;).
            </p>
            <p className="text-muted-foreground mb-4">
              By using the Service, you agree to the collection and use of information as described in this Policy. If you do not agree, please do not use the Service.
            </p>
          </section>

          <section id="information-collected" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">2. Information We Collect</h2>
            <p className="text-muted-foreground mb-4">
              We collect only the information necessary to provide the Service. The categories below reflect actual data processing based on the current implementation.
            </p>

            <h3 className="font-medium text-charcoal mb-2">2.1 Account Information</h3>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Email address:</strong> Collected during registration for authentication and account recovery.</li>
              <li><strong>Password:</strong> Securely hashed by Supabase Auth; we never store or see your plaintext password.</li>
            </ul>

            <h3 className="font-medium text-charcoal mb-2">2.2 Profile Information</h3>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Display name:</strong> Provided by you during signup or profile updates.</li>
              <li><strong>Avatar image:</strong> Optional upload stored in Supabase Storage (private bucket).</li>
            </ul>

            <h3 className="font-medium text-charcoal mb-2">2.3 User-Generated Content</h3>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Photographs:</strong> Captured via the photobooth feature, composed client-side, and optionally uploaded to Supabase Storage.</li>
              <li><strong>Captions:</strong> Optional text added to photographs.</li>
              <li><strong>Favorites and albums:</strong> Organizational metadata you create.</li>
            </ul>

            <h3 className="font-medium text-charcoal mb-2">2.4 Invitation and Room Information</h3>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Room metadata:</strong> Room ID, status, expiration, creator information.</li>
              <li><strong>Invitation tokens:</strong> High-entropy tokens for private Room access (hashed in database).</li>
              <li><strong>Guest sessions:</strong> Temporary identifiers for guest participants (no persistent account).</li>
              <li><strong>Participant display names:</strong> Provided by each participant when joining.</li>
            </ul>

            <h3 className="font-medium text-charcoal mb-2">2.5 Technical Information</h3>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>IP address:</strong> Processed by Supabase and Vercel for connection routing and security.</li>
              <li><strong>Browser/device information:</strong> User agent, screen size (for responsive rendering).</li>
              <li><strong>Application logs:</strong> Error logs, performance metrics (no photo content logged).</li>
            </ul>
          </section>

          <section id="camera-microphone" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">3. Camera and Microphone Permissions</h2>
            <h3 className="font-medium text-charcoal mb-2">3.1 Why Permissions Are Requested</h3>
            <p className="text-muted-foreground mb-4">
              The Service requests camera permission to capture live video for the photobooth feature. Microphone access is not currently requested by the application.
            </p>

            <h3 className="font-medium text-charcoal mb-2">3.2 Local Processing and Transmission</h3>
            <p className="text-muted-foreground mb-4">
              <strong>Video streams are transmitted peer-to-peer via WebRTC</strong> between participants in the same Room for real-time preview. The application uses a STUN server (Google\u2019s public STUN) for NAT traversal. A TURN server may be required for restrictive networks.
            </p>
            <p className="text-muted-foreground mb-4">
              The composed photograph is generated <strong>entirely in the browser</strong> using the Canvas API. Only the final composed image (if saved) is uploaded to Supabase Storage.
            </p>

            <h3 className="font-medium text-charcoal mb-2">3.3 Photograph Upload</h3>
            <p className="text-muted-foreground mb-4">
              Photographs are only uploaded to Supabase Storage when you explicitly choose &quot;Save to memories&quot; or when a registered couple captures a photo in a registered booth. Guest booth photos are stored locally in browser storage unless the user downloads them.
            </p>

            <h3 className="font-medium text-charcoal mb-2">3.4 No Continuous Recording</h3>
            <p className="text-muted-foreground mb-4">
              The Service does not record, store, or transmit continuous video or audio. Video streams exist only during the active session for real-time preview and are discarded when the session ends or the user leaves.
            </p>

            <h3 className="font-medium text-charcoal mb-2">3.5 Denied Permissions</h3>
            <p className="text-muted-foreground mb-4">
              If you deny camera permission, the photobooth feature will not function. You can still browse memories, albums, and settings. You may grant permission later through your browser settings.
            </p>
          </section>

          <section id="how-we-use" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">4. How We Use Information</h2>
            <p className="text-muted-foreground mb-4">
              We use collected information only for the following purposes:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Authentication:</strong> Verifying identity, managing sessions, password reset.</li>
              <li><strong>Profile management:</strong> Displaying your name and avatar to your partner.</li>
              <li><strong>Connecting participants:</strong> Matching invitation tokens, establishing WebRTC connections.</li>
              <li><strong>Photobooth functionality:</strong> Real-time video preview, synchronized capture, photo composition.</li>
              <li><strong>Memory storage:</strong> Saving photographs, captions, albums, and favorites for authorized users.</li>
              <li><strong>Security:</strong> Detecting abuse, enforcing rate limits, preventing unauthorized access.</li>
              <li><strong>Troubleshooting:</strong> Diagnosing errors, monitoring performance.</li>
            </ul>
            <p className="text-muted-foreground mb-4">
              We do not use your photographs or personal information for advertising, profiling, or training machine learning models.
            </p>
          </section>

          <section id="storage" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">5. How We Store Information</h2>
            <h3 className="font-medium text-charcoal mb-2">5.1 Database (Supabase PostgreSQL)</h3>
            <p className="text-muted-foreground mb-4">
              All structured data (profiles, couples, rooms, participants, photos metadata, albums) is stored in a Supabase PostgreSQL database with Row Level Security (RLS) enabled on all user-owned tables. RLS policies enforce that only authorized partners can access their shared data.
            </p>

            <h3 className="font-medium text-charcoal mb-2">5.2 File Storage (Supabase Storage)</h3>
            <p className="text-muted-foreground mb-4">
              Photographs and avatars are stored in private Supabase Storage buckets. Access is controlled by RLS policies that verify couple membership. Signed URLs with short expiration are used for temporary access.
            </p>

            <h3 className="font-medium text-charcoal mb-2">5.3 Hosting (Vercel)</h3>
            <p className="text-muted-foreground mb-4">
              The frontend is hosted on Vercel. Vercel processes IP addresses and request logs for edge delivery and DDoS protection. Refer to Vercel\u2019s privacy policy for their data practices.
            </p>

            <h3 className="font-medium text-charcoal mb-2">5.4 Express Backend (If Deployed)</h3>
            <p className="text-muted-foreground mb-4">
              <strong>[REQUIRES CONFIRMATION \u2014 If the Express API backend is deployed, describe its hosting provider and data processing here. If not deployed, remove this section.]</strong>
            </p>

            <h3 className="font-medium text-charcoal mb-2">5.5 Encryption</h3>
            <p className="text-muted-foreground mb-4">
              Data is encrypted in transit via TLS 1.2+. At-rest encryption is provided by Supabase\u2019s infrastructure (managed PostgreSQL and Storage). We do not implement application-layer encryption beyond platform defaults.
            </p>
          </section>

          <section id="sharing" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">6. Sharing of Information</h2>
            <p className="text-muted-foreground mb-4">
              We do not sell your personal information. Information is shared only as follows:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>With your partner:</strong> Profile, photographs, albums, and memories are shared exclusively with your authorized partner in a couple.</li>
              <li><strong>With invited guests:</strong> Display names and camera streams are shared temporarily during an active Room session.</li>
              <li><strong>Service providers:</strong> Supabase (database, auth, storage, realtime), Vercel (hosting, edge network). These providers process data on our behalf under data processing agreements.</li>
              <li><strong>Legal requirements:</strong> We may disclose information if required by law, court order, or to protect rights and safety.</li>
            </ul>
          </section>

          <section id="guest-access" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">7. Guest Access and Shared Memories</h2>
            <h3 className="font-medium text-charcoal mb-2">7.1 Guest Participation</h3>
            <p className="text-muted-foreground mb-4">
              Guests join Rooms via private invitation links without creating an account. A temporary guest session identifier is created and stored in the browser\u2019s localStorage.
            </p>
            <h3 className="font-medium text-charcoal mb-2">7.2 What Guests Can Access</h3>
            <p className="text-muted-foreground mb-4">
              During an active session, guests can see their own and their partner\u2019s live camera preview. After capture, both participants see the composed photograph preview. Guests do not have access to the couple\u2019s permanent gallery, albums, or past memories.
            </p>
            <h3 className="font-medium text-charcoal mb-2">7.3 Invitation Link Security</h3>
            <p className="text-muted-foreground mb-4">
              Invitation tokens are high-entropy, unguessable strings hashed before database storage. Links expire after 24 hours. Users must not share invitation links publicly. Anyone with a valid link can join the Room until it fills (maximum 2 participants) or expires.
            </p>
            <h3 className="font-medium text-charcoal mb-2">7.4 Protecting Your Invitation</h3>
            <p className="text-muted-foreground mb-4">
              Treat invitation links like passwords. Share only via private channels (direct message, email). If you believe a link was compromised, create a new Room.
            </p>
          </section>

          <section id="retention" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">8. Data Retention</h2>
            <h3 className="font-medium text-charcoal mb-2">8.1 Account Data</h3>
            <p className="text-muted-foreground mb-4">
              Account and profile data are retained while your account is active. Upon account deletion, data is deleted in accordance with our deletion procedures and applicable law.
            </p>
            <h3 className="font-medium text-charcoal mb-2">8.2 Photographs and Memories</h3>
            <p className="text-muted-foreground mb-4">
              Saved photographs and memories are retained indefinitely until deleted by an authorized partner.
            </p>
            <h3 className="font-medium text-charcoal mb-2">8.3 Guest Sessions</h3>
            <p className="text-muted-foreground mb-4">
              Guest session data (display names, Room participation) expires with the Room (24 hours after creation). Local browser storage of guest photos persists until cleared by the user.
            </p>
            <h3 className="font-medium text-charcoal mb-2">8.4 Logs and Analytics</h3>
            <p className="text-muted-foreground mb-4">
              Application logs are retained for <strong>[REQUIRES OWNER INPUT \u2014 Specify retention period, e.g., 30 days, 90 days, or per provider defaults]</strong>.
            </p>
            <p className="text-muted-foreground mb-4">
              <strong>[REQUIRES LEGAL CONFIRMATION \u2014 Data retention periods must comply with applicable law and be confirmed by legal counsel.]</strong>
            </p>
          </section>

          <section id="user-rights" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">9. User Rights</h2>
            <p className="text-muted-foreground mb-4">
              Depending on your jurisdiction, you may have the following rights regarding your personal information:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Access:</strong> Request a copy of your personal data.</li>
              <li><strong>Correction:</strong> Update inaccurate or incomplete information.</li>
              <li><strong>Deletion:</strong> Request deletion of your account and associated data.</li>
              <li><strong>Portability:</strong> Receive your data in a structured, machine-readable format.</li>
              <li><strong>Restriction/Objection:</strong> Limit or object to certain processing.</li>
              <li><strong>Withdraw consent:</strong> Where processing is based on consent.</li>
            </ul>
            <p className="text-muted-foreground mb-4">
              To exercise these rights, contact us at <strong>[privacy@togetherbooth.example \u2014 REQUIRES OWNER INPUT]</strong>. We will respond within the timeframes required by applicable law.
            </p>
            <p className="text-muted-foreground mb-4">
              <strong>[REQUIRES LEGAL CONFIRMATION \u2014 Applicable privacy laws (GDPR, CCPA, etc.) depend on your business location, user base, and data processing activities. Legal counsel must confirm which rights apply and how to fulfill them.]</strong>
            </p>
          </section>

          <section id="children" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">10. Children\u2019s Privacy</h2>
            <p className="text-muted-foreground mb-4">
              Together Booth is not directed at children. We do not knowingly collect personal information from children.
            </p>
            <p className="text-muted-foreground mb-4">
              <strong>[REQUIRES LEGAL CONFIRMATION \u2014 The minimum age for use must be determined based on applicable law (e.g., 13 under COPPA, 16 under GDPR Article 8, or higher per local law) and confirmed by legal counsel. If children\u2019s data may be processed, additional safeguards and parental consent mechanisms are required.]</strong>
            </p>
            <p className="text-muted-foreground mb-4">
              If you believe a child has provided personal information, contact us immediately at the address in Section 14.
            </p>
          </section>

          <section id="security" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">11. Security</h2>
            <p className="text-muted-foreground mb-4">
              We implement reasonable technical and organizational measures to protect your information:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li>TLS encryption for all data in transit</li>
              <li>Supabase Row Level Security for database access control</li>
              <li>Private Storage buckets with signed URLs</li>
              <li>Supabase Auth for authentication (bcrypt-hashed passwords, JWT tokens)</li>
              <li>Rate limiting on API endpoints</li>
              <li>Secure HTTP headers (via Helmet on Express backend)</li>
              <li>CORS restricted to known origins</li>
            </ul>
            <p className="text-muted-foreground mb-4">
              No system is 100% secure. We cannot guarantee absolute security. You are responsible for keeping your credentials confidential and reporting suspected breaches.
            </p>
          </section>

          <section id="international" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">12. International Data Transfers</h2>
            <p className="text-muted-foreground mb-4">
              Your information may be processed in countries other than your own. Our primary infrastructure providers are:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Supabase:</strong> Database hosted in <strong>ap-northeast-1 (Tokyo)</strong> region. Review Supabase\u2019s data processing addendum for transfer mechanisms.</li>
              <li><strong>Vercel:</strong> Edge network global; primary functions may execute in US regions. Review Vercel\u2019s privacy policy.</li>
              <li><strong>Express backend:</strong> <strong>[REQUIRES CONFIRMATION \u2014 Specify hosting region if deployed.]</strong></li>
            </ul>
            <p className="text-muted-foreground mb-4">
              We rely on Standard Contractual Clauses and provider certifications for cross-border transfers where required.
            </p>
          </section>

          <section id="changes" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">13. Changes to This Policy</h2>
            <p className="text-muted-foreground mb-4">
              We may update this Policy to reflect changes in our practices or legal requirements. Material changes will be communicated via email, in-app notification, or by posting the revised Policy with an updated &quot;Last updated&quot; date. Your continued use constitutes acceptance.
            </p>
          </section>

          <section id="contact" className="prose prose-charcoal max-w-none">
            <h2 className="font-display font-semibold text-2xl text-charcoal mb-4">14. Contact Us</h2>
            <p className="text-muted-foreground mb-4">
              For privacy questions, requests, or concerns:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
              <li><strong>Privacy Contact Email:</strong> [privacy@togetherbooth.example \u2014 REQUIRES OWNER INPUT]</li>
              <li><strong>Legal Operator:</strong> [Legal Operator Name \u2014 REQUIRES OWNER INPUT]</li>
              <li><strong>Address:</strong> [Business Address \u2014 REQUIRES OWNER INPUT IF REQUIRED BY LAW]</li>
            </ul>
            <p className="text-muted-foreground text-sm">
              <em>Note: The above contact information uses placeholders. The legal operator must replace these with actual verified information before the Policy is considered complete and compliant.</em>
            </p>
          </section>
        </div>

        <footer className="mt-16 pt-8 border-t border-border">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:text-charcoal transition-colors"
            >
              Read our Terms of Service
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