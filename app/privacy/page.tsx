import type { Metadata } from "next";
import Icon from "@/app/ui/Icon";
import LegalDoc, { type LegalSection } from "@/app/terms/_components/LegalDoc";

export const metadata: Metadata = { title: "Privacy policy" };

// Sections 1–11 (except 4) are carried over from the previous site (main: app/components/termsAndConditions.tsx).
// Section 4 is new draft language covering tax data and has not been reviewed by counsel.
const SECTIONS: LegalSection[] = [
  {
    id: "introduction",
    title: "Introduction",
    body: (
      <p>
        This Privacy Policy explains how FreeTaxHistory.com collects, uses, and protects your personal information. By using our website,
        you agree to the terms of this policy.
      </p>
    ),
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: (
      <>
        <p>We may collect personal information, including but not limited to:</p>
        <ul>
          <li>
            <strong>Personal identification information:</strong> name, email address, phone number, and mailing address.
          </li>
          <li>
            <strong>Non-personal information:</strong> browser type, IP address, and website usage data.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-your-information",
    title: "How we use your information",
    body: (
      <>
        <p>We use the information we collect for:</p>
        <ul>
          <li>Providing and improving our services.</li>
          <li>Responding to your inquiries and providing customer support.</li>
          <li>Sending promotional emails about new products or services that may interest you (with your consent).</li>
          <li>Complying with legal obligations.</li>
        </ul>
      </>
    ),
  },
  {
    id: "tax-information",
    title: "Tax information we obtain for you",
    draft: true,
    body: (
      <>
        <p>
          To prepare your report, we collect your Social Security number or business EIN, and the details needed to complete IRS Form 8821.
          With your signed Form 8821, we request your IRS account and wage and income transcripts. Form 8821 gives read-only access: it does
          not let us file returns, make payments, or represent you before the IRS. You can revoke it at any time.
        </p>
        <p>
          We use your tax information to prepare and explain your report. If you ask for help resolving what it shows, we share it with our
          resolution partner, Legal Tax Defense, so they can review your options. If you buy the optional $49 full report and strategy
          meeting, your payment is handled by a third-party payment processor under its own privacy terms.
        </p>
        <p>Your SSN is encrypted in transit and at rest, and is masked after you enter it.</p>
      </>
    ),
  },
  {
    id: "sharing-of-your-information",
    title: "Sharing of your information",
    body: (
      <p>
        We do not sell, trade, or rent your personal information to third parties. We may share your information with trusted service
        providers who assist us in operating the website, conducting our business, or servicing you, so long as those parties agree to keep
        this information confidential.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security of your information",
    body: (
      <p>
        We use a variety of security measures to maintain the safety of your personal information. However, no method of electronic
        transmission or storage is 100% secure. While we strive to use commercially acceptable means to protect your personal information,
        we cannot guarantee its absolute security.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and tracking technologies",
    body: (
      <p>
        We may use cookies, web beacons, and similar technologies to enhance your user experience. Cookies help us remember your
        preferences and track usage patterns. You can control cookie settings through your browser.
      </p>
    ),
  },
  {
    id: "third-party-links",
    title: "Third-party links",
    body: (
      <p>
        Our website may contain links to third-party websites. We are not responsible for the content or privacy practices of these sites
        and encourage you to review their privacy policies.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <p>
        You have the right to access, correct, or delete your personal information. If you wish to exercise these rights, please contact us
        at <a href="mailto:support@freetaxhistory.com">support@freetaxhistory.com</a>.
      </p>
    ),
  },
  {
    id: "childrens-privacy",
    title: "Children’s privacy",
    body: (
      <p>
        Our website is not intended for children under the age of 13. We do not knowingly collect personal information from children. If
        we become aware that a child under 13 has provided us with personal information, we will take steps to delete that information.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this privacy policy",
    body: (
      <p>
        We may update this Privacy Policy from time to time. Any changes will be posted on this page, and your continued use of the website
        signifies your acceptance of the updated policy.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact information",
    body: (
      <>
        <p>If you have any questions about this Privacy Policy, please contact us at:</p>
        <address>
          Email: <a href="mailto:support@freetaxhistory.com">support@freetaxhistory.com</a>
          <br />
          Phone: (888) 555-0142
          <br />
          Address: 1810 E Sahara Ave, Suite 334, Las Vegas, NV 89104
        </address>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy policy"
      lede="What we collect, why, who sees it, and how to have it corrected or deleted."
      updated="Draft — pending legal review"
      other={{ href: "/terms", label: "Terms of use" }}
      notice={
        <div className="notice notice-amber">
          <Icon name="alert" />
          <span>
            <b>Draft — pending legal review.</b> This policy is carried over from the previous site. Section 4, covering tax information and
            Form 8821, is new draft language and is marked as such. It is not final until reviewed by counsel.
          </span>
        </div>
      }
      sections={SECTIONS}
    />
  );
}
