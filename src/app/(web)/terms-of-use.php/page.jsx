import TermsOfUse from '@/components/Web/Terms&Condition'
import React from 'react'

export const metadata = {
  title: "Terms of Use | ATD Money Loan Service Agreement",
  description:
    "Read ATD Money's Terms of Use to understand the rules, responsibilities, and conditions governing our online payday and salary loan services in India.",
  openGraph: {
    title: "ATD Money Terms of Use: Clear Rules for Instant Loans",
    description:
      "Review simple terms for instant personal & payday loans at ATD Money. Transparent fees, usage rights, RBI-compliant - everything you need for secure, instant borrowing in India.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/terms-of-use.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/terms-of-use.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money Terms: Simple Loan Rules",
    description:
      "Understand fair terms for payday advances & salary cash. Transparent guidelines for salaried users-quick access, no hidden catches, full clarity upfront.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money terms of use for instant loans",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <TermsOfUse/>
    </div>
  )
}

export default page

