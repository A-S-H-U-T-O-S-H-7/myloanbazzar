import FAQs from '@/components/Web/Faqs'
import React from 'react'

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a payday loan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A payday loan is a online instant short term loan designed to help individuals manage expenses until their next salary.",
      },
    },
    {
      "@type": "Question",
      name: "How fast can I get a loan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Loan approvals and disbursements can be processed quickly for eligible applicants.",
      },
    },
  ],
};

export const metadata = {
  title: "ATD Money FAQs | Payday & Salary Loan Questions Answered",
  description:
  "Find answers to common questions about ATD Money payday and salary loans, eligibility, approval process, repayment terms, and secure online applications in India.",
  openGraph: {
    title: "ATD Money FAQ: Answers on Instant Personal & Payday Loans in India",
    description:
      "Find instant solutions to common queries on online personal/payday loans at ATD Money. Eligibility, approval time, EMI, docs & more - RBI-approved info for easy borrowing in India.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/faq.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/faq.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money FAQ: Loan Answers in Seconds",
    description:
      "Eligibility, approvals, repayments-get instant clarity on salary advances & emergency cash. Fast facts for salaried Indians facing cash crunches.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money FAQ on quick payday loans in India",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <FAQs/>
    </div>
  )
}

export default page
