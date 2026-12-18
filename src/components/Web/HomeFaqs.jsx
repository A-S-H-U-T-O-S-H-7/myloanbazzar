"use client";

import { useState } from "react";
import Link from "next/link";
import { homeFaqData } from "./homeFaqData";

export default function HomeFaqs() {
  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <section aria-labelledby="home-faq-heading" className="bg-[#fff6ee] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:pt-5">
          <span className="inline-flex rounded-full bg-teal-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">
            Help center
          </span>
          <h2 id="home-faq-heading" className="mt-5 max-w-md text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 max-w-md text-base leading-7 text-slate-600">
            Find quick answers about loan costs, eligibility, and getting your funds.
          </p>
          <Link
            href="/faq.php"
            className="mt-8 hidden w-fit items-center gap-2 rounded-full bg-teal-700 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 lg:inline-flex"
          >
            Explore more FAQs <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div>
          <div className="space-y-3">
            {homeFaqData.map((faq, index) => (
              <div
                key={faq.question}
                className={`rounded-2xl border bg-white shadow-sm ${activeIndex === index ? "border-teal-300 shadow-md" : "border-teal-100"}`}
              >
                <button
                  type="button"
                  aria-expanded={activeIndex === index}
                  aria-controls={`home-faq-answer-${index}`}
                  onClick={() => setActiveIndex((current) => current === index ? null : index)}
                  className="flex w-full cursor-pointer items-start gap-4 rounded-2xl px-5 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:px-6"
                >
                  <span aria-hidden="true" className="pt-0.5 text-sm font-semibold text-teal-600">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-base font-semibold leading-6 text-slate-900 sm:text-lg">
                    {faq.question}
                  </span>
                  <span aria-hidden="true" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xl font-light text-teal-700 transition-transform ${activeIndex === index ? "rotate-45" : ""}`}>
                    +
                  </span>
                </button>
                <div
                  id={`home-faq-answer-${index}`}
                  hidden={activeIndex !== index}
                  className="whitespace-pre-line px-5 pb-5 pl-[3.75rem] text-sm leading-7 text-slate-600 sm:px-6 sm:pl-[4.25rem] sm:text-base"
                >
                  {faq.answer}
                </div>
              </div>
            ))}
          </div>
          <Link
            href="/faq.php"
            className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-teal-700 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 lg:hidden"
          >
            Explore more FAQs <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
