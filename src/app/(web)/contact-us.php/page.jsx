import ContactUs from '@/components/Web/contact/Contactus';
import React from 'react'

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "FinancialService",
  name: "ATD Financial Services Pvt Ltd",
  address: {
    "@type": "PostalAddress",
    addressCountry: "India",
  },
  url: "https://atdmoney.com/",
};

export const metadata = {
  title: "Contact ATD Money | Customer Support for Payday & Salary Loans",
  description:
  "Get in touch with ATD Money for queries about payday loans, salary loans, applications, or repayments. Our support team is here to assist you quickly and securely.",
  openGraph: {
    title: "Contact ATD Money: 24/7 Support for Apply for Online Instant Personal & Payday Loans in India",
    description:
      "Reach ATD Money anytime, anywhere for fast personal/payday loans up to \u20B950 thousand. Call, email, or chat - RBI-approved, secure help from real experts. Get approved in minutes!",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/contact-us.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/contact-us.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "Contact ATD Money: Instant Loan Help Awaits",
    description:
      "Quick support for payday advances & salary cash needs. Chat, call or email-your fast funding questions answered 24/7 for salaried Indians.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money contact support for quick loans in India",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <ContactUs/>
    </div>
  )
}

export default page




