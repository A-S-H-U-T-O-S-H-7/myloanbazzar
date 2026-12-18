import RefundPolicy from '@/components/Web/RefundPolicy'
import React from 'react'

export const metadata = {
  title: "Refund Policy | ATD Money Loan Terms & Guidelines",
  description:
    "Review ATD Money's refund policy to understand applicable charges, cancellations, and repayment-related guidelines for our payday and salary loan services.",
  openGraph: {
    title: "ATD Money Refund Policy: Fair Terms for Personal & Payday Loans",
    description:
      "Understand simple, hassle-free refunds at ATD Money for instant personal loans up to \u20B950 Thousand. Clear rules, quick processing, RBI guidelines - your money protected every step.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/refund-policy.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/refund-policy.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money Refunds: Fair & Fast Policy",
    description:
      "Clear rules on refunds for payday loans & salary advances. Hassle-free process for salaried users-your money back when it matters, no fine print traps.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money refund policy guarantee",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <RefundPolicy/>
    </div>
  )
}

export default page

