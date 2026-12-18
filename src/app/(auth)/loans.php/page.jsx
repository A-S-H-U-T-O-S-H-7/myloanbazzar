import UserSignupPage from '@/components/Web/(basic-registration)/UserSignup'
import React from 'react'

const loansSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: "Instant Payday Loan",
      provider: {
        "@type": "Organization",
        name: "ATD Money",
      },
      areaServed: "India",
      description:
        "Online Instant Short term payday loans for salaried professionals with fast approval.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://atdmoney.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Loans",
          item: "https://atdmoney.com/loans.php",
        },
      ],
    },
  ],
};

export const metadata = {
  title: "ATD Money Loans - Instant Payday & Salary Loans Online",
  description:
    "Explore instant payday and salary loan options with ATD Money. Fast approval, digital process, and quick disbursal designed for salaried professionals in India.",
  openGraph: {
    title: "ATD Money Loans: Instant Personal & Payday Loans Up to \u20B950 Thousand Online",
    description:
      "Explore fast personal and payday loans from \u20B95,000 to \u20B950 Thousand t at ATD Money. Instant approval, no docs, low rates, easy EMI. Apply 24/7 from anywhere in India - secure & simple!",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/loans.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/loans.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "Online Instant Loans for Salaried Employees at ATD Money",
    description:
      "Unlock payday advances & salary boosts up to \u20B950K in minutes. No hassle, zero delays-just quick cash for India's working pros.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
        alt: "ATD Money instant loan app in India",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(loansSchema) }}
      />
      <UserSignupPage/>
    </div>
  )
}

export default page

