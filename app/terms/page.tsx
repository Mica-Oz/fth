import type { Metadata } from "next";
import Icon from "@/app/ui/Icon";
import LegalDoc, { type LegalSection } from "./_components/LegalDoc";

export const metadata: Metadata = { title: "Terms of use" };

// Text carried over verbatim from the previous site (main: app/components/termsAndConditions.tsx).
const SECTIONS: LegalSection[] = [
  {
    id: "introduction",
    title: "Introduction",
    body: (
      <p>
        Welcome to FreeTaxHistory.com. These Terms of Use govern your use of our website, and by accessing or using the site, you agree to
        comply with and be bound by these terms. If you do not agree to these terms, please do not use our website.
      </p>
    ),
  },
  {
    id: "use-of-the-website",
    title: "Use of the website",
    body: (
      <>
        <p>You may use the website only for lawful purposes and in accordance with these Terms. You agree not to:</p>
        <ul>
          <li>Use the website in any way that violates applicable local, state, or federal laws.</li>
          <li>Attempt to gain unauthorized access to our systems or networks.</li>
          <li>Use any automated systems to scrape, download, or extract data from the website without prior written consent.</li>
        </ul>
      </>
    ),
  },
  {
    id: "services",
    title: "Services",
    body: (
      <p>
        FreeTaxHistory.com provides tax-related services, including access to tax history information and related content. All services
        provided are subject to availability and may be modified or discontinued at our discretion.
      </p>
    ),
  },
  {
    id: "user-account",
    title: "User account",
    body: (
      <p>
        To access certain features or services, you may be required to create an account. You agree to provide accurate and complete
        information and to keep your account information secure. You are responsible for all activities under your account.
      </p>
    ),
  },
  {
    id: "content",
    title: "Content",
    body: (
      <p>
        All content on the website, including text, images, graphics, and logos, is owned by or licensed to FreeTaxHistory.com and is
        protected by copyright laws. You may not reproduce, distribute, or create derivative works of any content from the website without
        our express written consent.
      </p>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: (
      <p>
        While we strive to provide accurate and up-to-date information, FreeTaxHistory.com makes no warranties, express or implied,
        regarding the accuracy or completeness of the content. We disclaim any liability for errors or omissions in the content, or for
        any damages arising from the use of the site.
      </p>
    ),
  },
  {
    id: "limitation-of-liability",
    title: "Limitation of liability",
    body: (
      <p>
        To the fullest extent permitted by law, FreeTaxHistory.com shall not be liable for any indirect, incidental, special, or
        consequential damages, including loss of data or business interruptions, resulting from the use or inability to use the website.
      </p>
    ),
  },
  {
    id: "indemnification",
    title: "Indemnification",
    body: (
      <p>
        You agree to indemnify and hold harmless FreeTaxHistory.com, its affiliates, officers, employees, and agents from any claims,
        damages, losses, or expenses arising from your use of the website or violation of these Terms.
      </p>
    ),
  },
  {
    id: "changes-to-terms",
    title: "Changes to terms",
    body: (
      <p>
        We reserve the right to modify these Terms at any time. Any changes will be posted on this page, and your continued use of the
        website after such changes signifies your acceptance of the updated Terms.
      </p>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law",
    body: (
      <p>
        These Terms are governed by and construed in accordance with the laws of the state of California. Any disputes arising from these
        Terms shall be resolved in the courts located in Tustin, CA.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms of use"
      lede="The rules for using FreeTaxHistory.com. Please read them before you create an account or request a report."
      updated="Carried over from the previous FreeTaxHistory.com site"
      other={{ href: "/privacy", label: "Privacy policy" }}
      notice={
        <div className="notice notice-blue">
          <Icon name="info" />
          <span>
            FreeTaxHistory.com is a private company, not the IRS. Your report is prepared from IRS transcripts we receive with your signed
            Form 8821. Tax resolution services are provided separately by Legal Tax Defense under their own engagement terms.
          </span>
        </div>
      }
      sections={SECTIONS}
    />
  );
}
