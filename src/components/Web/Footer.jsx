import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import { IoLogoGooglePlaystore } from "react-icons/io5";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaPinterestP,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

// Business details shown in the footer: update them here.
const BRAND = "MyLoan Bazar";
const LEGAL_NAME = "ATD Financial Services Pvt. Ltd.";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.atdmoney.quick";

const ADDRESS = {
  line1: "1st Floor, C 316, B & C, Sector 10",
  line2: "Noida, Gautam Buddha Nagar",
  line3: "Uttar Pradesh 201301, India",
};

const PHONES = [
  { label: "+91 120 434 8458", href: "tel:+911204348458" },
  { label: "+91 99995 89229", href: "tel:+919999589229" },
];

const EMAIL = "info@atdmoney.com";

const SOCIAL_LINKS = [
  { name: "Facebook", url: "https://www.facebook.com/atdmoney", Icon: FaFacebookF },
  { name: "Instagram", url: "https://www.instagram.com/atdmoneyindia/", Icon: FaInstagram },
  { name: "YouTube", url: "https://www.youtube.com/channel/UCclz8GoGt6S4vCHsDTCTLlQ", Icon: FaYoutube },
  { name: "Pinterest", url: "https://in.pinterest.com/atdmoney/", Icon: FaPinterestP },
  { name: "LinkedIn", url: "https://www.linkedin.com/company/atdmoney2/", Icon: FaLinkedinIn },
  { name: "X (Twitter)", url: "https://x.com/MoneyAtd", Icon: FaXTwitter },
];

const LINK_GROUPS = [
  {
    id: "footer-quick-links",
    title: "Quick Links",
    links: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about-us.php" },
      { label: "Apply for a Loan", href: "/loans.php" },
      { label: "Blogs", href: "/blogs" },
      { label: "Customer Reviews", href: "/review.php" },
      { label: "FAQs", href: "/faq.php" },
    ],
  },
  {
    id: "footer-help-links",
    title: "Help & Policies",
    links: [
      { label: "Contact Us", href: "/contact-us.php" },
      { label: "Grievance Redressal", href: "/contact-us.php#grievance-officer" },
      { label: "Privacy Policy", href: "/privacy-policy.php" },
      { label: "Refund Policy", href: "/refund-policy.php" },
      { label: "Terms of Use", href: "/terms-of-use.php" },
      { label: "Disclaimer", href: "/disclaimer.php" },
    ],
  },
];

function FooterHeading({ id, children }) {
  return (
    <h2
      id={id}
      className="relative pb-3 text-base font-semibold tracking-wide text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-10 after:rounded-full after:bg-gradient-to-r after:from-[#E3680C] after:to-[#F8C503]"
    >
      {children}
    </h2>
  );
}

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative w-full overflow-hidden bg-gradient-to-b from-[#2A0D08] to-[#130504] text-white/70">
      {/* Brand accent line and soft glows (decorative) */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-[#F8C503] via-[#E3680C] to-[#E43A13]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-[#E3680C]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#E43A13]/10 blur-3xl"
      />

      <div className="container relative mx-auto px-4">
        {/* Call to action */}
        <section
          aria-labelledby="footer-cta-heading"
          className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#E3680C] to-[#E43A13] p-6 shadow-2xl shadow-black/30 md:mt-16 md:flex-row md:items-center md:p-10"
        >
          <div className="max-w-2xl">
            <h2
              id="footer-cta-heading"
              className="text-2xl font-bold leading-tight text-white md:text-3xl"
            >
              Short on cash before payday?
            </h2>
            <p className="mt-2 text-sm text-white/90 md:text-base">
              Apply for a personal loan online with {BRAND}: no paperwork, no
              branch visits, and money sent straight to your bank account.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/loans.php"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-[#C42F0E] shadow-md transition hover:bg-[#FFF4EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Apply Now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/70 px-6 py-3 font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <IoLogoGooglePlaystore className="h-4 w-4" aria-hidden="true" />
              Get the App
            </a>
          </div>
        </section>

        {/* Main footer content */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:py-16 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="col-span-2 space-y-5 lg:col-span-4">
            <Link
              href="/"
              aria-label={`${BRAND} home`}
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white p-1.5 shadow-lg shadow-black/30">
                <Image
                  src="/myloanbazar_logo.png"
                  alt={`${BRAND} logo`}
                  width={246}
                  height={282}
                  sizes="64px"
                  className="h-full w-auto object-contain"
                />
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                MyLoan <span className="text-[#F8C503]">Bazar</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed">
              <strong className="font-semibold text-white">{BRAND}</strong> is a
              fully digital lending platform for salaried professionals in
              India. Apply online, complete your verification from your phone
              and receive funds directly in your bank account, quickly,
              securely and transparently.
            </p>

            <div>
              <p className="mb-3 text-sm font-medium text-white">Follow us</p>
              <ul className="flex flex-wrap gap-2.5">
                {SOCIAL_LINKS.map(({ name, url, Icon }) => (
                  <li key={name}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow us on ${name}`}
                      title={name}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/80 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-[#E3680C] hover:text-white hover:ring-[#E3680C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8C503]"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Link groups */}
          {LINK_GROUPS.map(({ id, title, links }) => (
            <nav
              key={id}
              aria-labelledby={id}
              className="space-y-5 lg:col-span-2"
            >
              <FooterHeading id={id}>{title}</FooterHeading>
              <ul className="space-y-3 text-sm">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="group inline-flex items-center gap-1.5 transition-colors hover:text-[#F8C503] focus-visible:text-[#F8C503] focus-visible:outline-none"
                    >
                      <ChevronRight
                        className="h-3.5 w-3.5 text-[#E3680C] transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Contact */}
          <div className="col-span-2 space-y-5 lg:col-span-4">
            <FooterHeading id="footer-contact">Get in Touch</FooterHeading>
            <address
              aria-labelledby="footer-contact"
              className="space-y-4 text-sm not-italic"
            >
              <p className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/5 text-[#F28C38] ring-1 ring-white/10">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="leading-relaxed">
                  <span className="block font-medium text-white">
                    {LEGAL_NAME}
                  </span>
                  {ADDRESS.line1},
                  <br />
                  {ADDRESS.line2},
                  <br />
                  {ADDRESS.line3}
                </span>
              </p>

              {PHONES.map(({ label, href }) => (
                <a
                  key={href}
                  href={href}
                  className="group flex items-center gap-3 transition-colors hover:text-[#F8C503]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/5 text-[#F28C38] ring-1 ring-white/10 transition group-hover:bg-[#E3680C] group-hover:text-white">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {label}
                </a>
              ))}

              <a
                href={`mailto:${EMAIL}`}
                className="group flex items-center gap-3 break-all transition-colors hover:text-[#F8C503]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/5 text-[#F28C38] ring-1 ring-white/10 transition group-hover:bg-[#E3680C] group-hover:text-white">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                {EMAIL}
              </a>
            </address>

            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-xl bg-black/40 px-4 py-2.5 text-white ring-1 ring-white/15 transition hover:ring-[#E3680C]"
            >
              <IoLogoGooglePlaystore className="h-7 w-7 text-[#F8C503]" aria-hidden="true" />
              <span className="flex flex-col leading-tight">
                <span className="text-[11px] uppercase tracking-wider text-white/70">
                  Get it on
                </span>
                <span className="text-base font-semibold">Google Play</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 bg-black/30">
        <div className="container mx-auto space-y-3 px-4 py-6 text-xs text-white/60">
          <p className="text-center leading-relaxed md:text-left">
            Loans are subject to eligibility checks and credit approval. Please
            read our{" "}
            <Link href="/terms-of-use.php" className="underline decoration-white/30 underline-offset-2 hover:text-[#F8C503]">
              Terms of Use
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy.php" className="underline decoration-white/30 underline-offset-2 hover:text-[#F8C503]">
              Privacy Policy
            </Link>{" "}
            before applying, and borrow responsibly. To report a complaint to
            the RBI, visit the{" "}
            <a
              href="https://sachet.rbi.org.in"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-white/30 underline-offset-2 hover:text-[#F8C503]"
            >
              Sachet portal
            </a>
            .
          </p>
          <div className="flex flex-col items-center justify-between gap-2 border-t border-white/5 pt-3 md:flex-row">
            <p>
              © {year} {LEGAL_NAME} All rights reserved.
            </p>
            <p>
              Designed by{" "}
              <a
                href="https://alltimedata.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#F8C503] hover:underline"
              >
                ALL TIME DATA
              </a>
            </p>
          </div>
          {/* Made by Ashutosh Mohanty */}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
