import Link from "next/link";
import HeroSection from "@/components/Web/HeroSection";
import Features from "@/components/Web/Features";
import AppDownload from "@/components/Web/AppDownload";
import Testimonial from "@/components/Web/Testimonial";
import VideoSection from "@/components/Web/VideoSection";
import Calculator from "@/components/Web/Calculator";
import UniqueStats from "@/components/Web/UniqueStats";
import PersonalFinanceComponent from "@/components/Web/PersonalFinance";
import Blog from "@/components/Web/blogs/Blog";
import HomeFaqs from "@/components/Web/HomeFaqs";
import { homeFaqData } from "@/components/Web/homeFaqData";

const homeFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaqData.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: {
      "@type": "Answer",
      text: answer,
    },
  })),
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ATD Money",
  url: "https://atdmoney.com/",
  logo: "https://atdmoney.com/atdlogo.png",
  description:
    "ATD Money provides instant payday or personal loans online and salary advance loans for salaried professionals in India.",
  founder: "ATD Financial Services Pvt Ltd",
  areaServed: "India",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Customer Support",
    areaServed: "IN",
  },
};

const financialSchema ={
 "@context": "https://schema.org",
 "@type": "FinancialService",
 "name": "ATD Money",
 "url": "https://atdmoney.com/",
 "serviceType": "Instant Payday Loans",
 "areaServed": "India",
 "provider": {
   "@type": "Organization",
   "name": "ATD Financial Services Pvt Ltd"
 }
}

export const metadata = {
  title: "Instant Payday Loan Online for Salaried Employees in India – ATD Money",
  description:
    "Need urgent cash before payday? ATD Money offers fast, secure, and fully digital payday and salary loans with quick approval and hassle-free disbursal across India.",
  verification: {
    google: "lrwRBprs6xg2ag0kbD8aG-KE4X-JUDEW5PlQJDQh8g0",
  },
  openGraph: {
    title: "ATD Money: Instant Personal Loans Up to \u20B95 Lakh | Apply Online in 2 Mins",
    description:
      "Get quick personal loans from \u20B93,000 to \u20B950k with ATD Money. No paperwork, instant approval, flexible EMI. Safe, RBI-approved lender for salaried & self-employed in India. Apply now!",
    images: [
      {
        url: "https://atdmoney.com/assets/og-image-personal-loan.jpg",
      },
    ],
    url: "https://atdmoney.com",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money: Online Instant Payday & Salary Advanced Loans in India",
    description:
      "Get quick cash loans up to \u20B950,000 for salaried users. Fast approval, minimal docs, direct bank transfer.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money Personal loans app in India",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(financialSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqSchema) }}
      />
      <HeroSection />
      <UniqueStats />
      <Calculator />
      <Features />
      <AppDownload />
      <PersonalFinanceComponent />
      <VideoSection />
      <Testimonial />
      <HomeFaqs />
      <Blog />
    </div>
  );
}

export default page;
