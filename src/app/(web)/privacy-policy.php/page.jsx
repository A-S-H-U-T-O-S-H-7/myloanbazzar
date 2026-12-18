import PrivacyPolicy from '@/components/Web/PrivacyPolicy'
import React from 'react'

export const metadata = {
  title: "Privacy Policy | ATD Money Data Protection & Security",
  description:
    "Read ATD Money's Privacy Policy to understand how we collect, use, and protect your personal information while providing secure online payday and salary loan services.",
  openGraph: {
    title: "ATD Money Privacy Policy: Secure Your Personal Loan Data",
    description:
      "Learn how ATD Money protects your info for instant personal & payday loans in India. RBI-compliant, encrypted data, no spam - full transparency on privacy for safe borrowing in India.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/privacy-policy.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/privacy-policy.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money Privacy: Your Data, Fully Protected",
    description:
      "Clear policy on how we safeguard your info for payday loans & salary advances. Secure, compliant, and salaried-user focused-no surprises, just trust.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money privacy policy secure icon",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <PrivacyPolicy/>
    </div>
  )
}

export default page

