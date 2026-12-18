import Disclaimer from '@/components/Web/Disclaimer'

export const metadata = {
  title: "Disclaimer | ATD Money Loan Information & Liability Notice",
  description:
  "Read the ATD Money disclaimer to understand important information about our payday and salary loan services, limitations of liability, and website usage terms.",
  openGraph: {
    title: "ATD Money Disclaimer: Transparent Info on Instant Personal Loans in India",
    description:
      "Key disclaimers for instant personal & payday loans at ATD Money. RBI-regulated guidance on risks, eligibility, rates - honest details for informed decisions in India.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/disclaimer.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/disclaimer.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money Disclaimer: Straight Facts",
    description:
      "Key disclaimers on payday loans & salary advances. Honest notes for salaried users-know the details, borrow smart, stay informed without the fluff.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money disclaimer for quick cash loans",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <Disclaimer/>
    </div>
  )
}

export default page
