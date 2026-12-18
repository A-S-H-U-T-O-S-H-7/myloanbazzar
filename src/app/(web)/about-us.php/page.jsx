import AboutUs from "@/components/Web/AboutUs";

export const metadata = {
  title: "About ATD Money - Reliable Digital Loan Platform for Salaried Professionals in India",
  description:
    "Learn about ATD Money's mission to provide secure, transparent, and fast payday and salary loans online. Discover our commitment to responsible digital lending in India.",
  openGraph: {
    title: "About ATD Money: Trusted Instant Personal & Payday Loans in India",
    description:
      "Discover ATD Money - Your RBI-approved partner for quick personal and payday loans up to \u20B950 Thousand. 10+ years of secure lending, zero paperwork, and 24/7 support for Indians. Learn our story!",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/about-us.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/about-us.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "Meet ATD Money: Your Go-To for Fast Salary Advances",
    description:
      "India's reliable partner for payday loans & emergency cash. Empowering salaried pros with quick, hassle-free funding since day one.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money team delivering online instant loans in India",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <AboutUs />
    </div>
  );
}

export default page;

