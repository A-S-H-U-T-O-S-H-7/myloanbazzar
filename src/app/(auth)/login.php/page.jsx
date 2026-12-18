import MobileLogin from '@/components/Web/login/Login'
import React from 'react'

export const metadata = {
  title: "ATD Money Login | Secure Access to Your Loan Account",
  description:
  "Log in to your ATD Money account to track loan status, manage repayments, and access secure payday and salary loan services anytime, anywhere in India.",
  openGraph: {
    title: "Login to ATD Money: Manage Your Instant Personal & Payday Loans in India",
    description:
      "Secure login to your ATD Money account. Track instant loan applications, repayments, EMI, and limits up to \u20B950, Thousand. Fast, safe access - trusted by 50k in India.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/login.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/login.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money Login: Access Your Quick Cash",
    description:
      "Returning salaried user? Log in fast for payday advances & salary boosts. Track loans, repayments-your emergency funds dashboard awaits.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "Secure ATD Money login for online instant loans in India",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <MobileLogin/>
    </div>
  )
}

export default page
