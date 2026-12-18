import BlogPage from '@/components/Web/blogs/MainPage';
import React from 'react'

const blogSchema = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: "Instant Payday Loans Online in India",
  author: {
    "@type": "Organization",
    name: "ATD Money",
  },
  publisher: {
    "@type": "Organization",
    name: "ATD Money",
    logo: {
      "@type": "ImageObject",
      url: "https://atdmoney.com/images/logo.png",
    },
  },
  datePublished: "2026-01-01",
  mainEntityOfPage: "https://atdmoney.com/blogs",
};

export const metadata = {
  title: "ATD Money Blog | Smart Finance Tips, Payday & Salary Loan Guides",
  description:
  "Explore the ATD Money blog for expert insights on payday loans, salary advances, short-term borrowing, and smart financial tips for salaried professionals in India.",
  openGraph: {
    title: "ATD Money Blogs: Expert Tips on Instant Loans, Finance & Money Management",
    description:
      "Dive into ATD Money blogs for free advice on personal/payday loans, EMI tips, credit scores, and smart borrowing in India. Latest insights from RBI-approved experts - updated weekly",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/blogs",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/blogs",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "ATD Money Blogs: Smart Cash Tips for Salaried Pros",
    description:
      "Discover payday hacks, loan myths busted & emergency fund strategies. Quick reads to master instant salary advances for India's busy workers.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money blog on quick loans and tips",
      },
    ],
  },
};

function page() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <BlogPage/>
    </div>
  )
}

export default page


