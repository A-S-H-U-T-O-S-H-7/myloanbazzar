import ReviewsPage from '@/components/Web/ratings_reviews/ReviewsPage'
import React from 'react'

const reviewSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "ATD Money Payday or Personal Loan Service",
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    reviewCount: "250",
  },
};

export const metadata = {
  title: "ATD Money Reviews | Real Customer Experiences & Ratings",
  description:
    "Read genuine customer reviews of ATD Money's payday and salary loan services. Discover real experiences, ratings, and feedback from salaried professionals across India.",
  openGraph: {
    title: "ATD Money Reviews: Real Stories on Instant Personal & Payday Loans in India.",
    description:
      "Read 5-star reviews from satisfied customers at ATD Money. Fast approvals, easy loans up to \u20B950,thousand, top-rated RBI lender. See why thousands trust us for quick cash in India.",
    images: [
      {
        url: "https://atdmoney.com/atdlogo.png",
      },
    ],
    url: "https://atdmoney.com/review.php",
    type: "website",
    siteName: "ATD Money",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
    noimageindex: true,
  },
  alternates: {
    canonical: "https://atdmoney.com/review.php",
  },
  twitter: {
    card: "summary_large_image",
    site: "@MoneyAtd",
    title: "Real ATD Money Reviews: Salaried Cash Wins",
    description:
      "Hear from users who got payday loans & salary advances in minutes. Honest stories of quick approvals, zero stress-your turn for fast funds next.",
    images: [
      {
        url: "https://atdmoney.com/image-personal-loan.png",
        alt: "ATD Money user reviews for instant payday loans in India",
      },
    ],
  },
};


function page() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewSchema) }}
      />
      <ReviewsPage/>
    </div>
  )
}

export default page

