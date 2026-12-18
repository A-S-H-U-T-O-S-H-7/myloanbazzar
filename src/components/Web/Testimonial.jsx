"use client";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { ChevronLeft, ChevronRight, MapPin, Quote, Sparkles } from "lucide-react";
import { FaStar } from "react-icons/fa";

const reviews = [
  {
    image: "/2t.jpg",
    name: "Ashish Dager",
    location: "Ghaziabad",
    testimonial:
      "I found ATD Money suitable as per my needs and requirements. They guys takes least time to approve a loan and offer sensible interest rates. And the best thing about ATD Money is lower paper work as an applicant is required to fill just a simple online loan application form."
  },
  {
    image: "/3t.jpg",
    name: "Surender Singh",
    location: "Noida",
    testimonial:
      "Until I was not familiar with such services that ATD Money is offering, I was not believing in the fact that getting a loan could be so quick and easy. Many thanks to ATD Money for offering such a responsive and useful facility."
  },
  {
    image: "/kenua.jpeg",
    name: "Kaiomarz Jimmy",
    location: "Kekuna",
    testimonial:
      "Overall ATD MONEY IS A VERY GOOD APP FOR SALARIED BORROWERS . All the staff are very very coooerative. And by the end of the day the loan amount gets credited also quickly.. One of the best apo in finance."
  },
  {
    image: "/4t.jpg",
    name: "Mohit Yadav",
    location: "Greater Noida",
    testimonial:
      "Applying for a small loan at ATD Money is a hassle free procedure that I have never seen such an instant loan approval before. The interest rate, responsiveness, and support are also up to the mark. Kudos to team ATD."
  }
];

const RATING = 5;

function Stars({ size = "h-4 w-4" }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`Rated ${RATING} out of 5`}>
      {Array.from({ length: RATING }).map((_, i) => (
        <FaStar key={i} className={`${size} text-[#F8C503] drop-shadow-sm`} aria-hidden="true" />
      ))}
    </div>
  );
}

const Testimonial = () => {
  // Pause the auto-scroll for people who ask their system for less motion.
  const handleSwiper = (swiper) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      swiper.autoplay?.stop();
    }
  };

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#FFF6EE] via-[#FFF1E6] to-[#FFE9D6] py-16 md:py-24"
    >
      {/* Decorative background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#F8C503]/20 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#E43A13]/15 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(rgba(227,104,12,0.25) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)"
          }}
        />
      </div>

      <div className="container relative mx-auto px-4 md:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F6CFAE] bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#C95509] shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Customer Stories
          </span>
          <h2
            id="testimonials-heading"
            className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#3A0C0C] md:text-5xl"
          >
            What Our{" "}
            <span className="bg-gradient-to-r from-[#E3680C] via-[#E4520F] to-[#E43A13] bg-clip-text text-transparent">
              Customers
            </span>{" "}
            Are Saying
          </h2>
          <p className="mt-4 text-base text-slate-600 md:text-lg">
            Real stories from real people who loved their experience with us
          </p>

          <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/80 py-2 pl-2 pr-5 shadow-md shadow-[#E3680C]/10 ring-1 ring-[#F6D9C2] backdrop-blur">
            <div className="flex -space-x-3">
              {reviews.map(({ image, name }) => (
                <Image
                  key={name}
                  src={image}
                  alt=""
                  width={80}
                  height={80}
                  sizes="36px"
                  className="h-9 w-9 rounded-full border-2 border-white object-cover"
                />
              ))}
            </div>
            <div className="text-left">
              <Stars size="h-3.5 w-3.5" />
              <p className="text-xs font-medium text-slate-600">Loved by our borrowers</p>
            </div>
          </div>
        </div>

        {/* Carousel */}
        <div className="relative mt-12 md:mt-14">
          <Swiper
            modules={[Navigation, Pagination, Autoplay, A11y, Keyboard]}
            onSwiper={handleSwiper}
            spaceBetween={24}
            slidesPerView={1}
            rewind
            speed={600}
            autoplay={{ delay: 5500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            keyboard={{ enabled: true, onlyInViewport: true }}
            navigation={{ prevEl: ".testimonial-prev", nextEl: ".testimonial-next" }}
            pagination={{ el: ".testimonial-pagination", clickable: true }}
            a11y={{ prevSlideMessage: "Previous review", nextSlideMessage: "Next review" }}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 }
            }}
            className="!px-1 !pb-6 !pt-3"
          >
            {reviews.map((review) => (
              <SwiperSlide key={review.name} className="!h-auto">
                <ReviewCard {...review} />
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Controls */}
          <div className="mt-6 flex items-center justify-center gap-5">
            <button
              type="button"
              aria-label="Previous review"
              className="testimonial-prev flex h-11 w-11 items-center justify-center rounded-full border border-[#F3C9A6] bg-white text-[#E3680C] shadow-md transition hover:-translate-x-0.5 hover:border-transparent hover:bg-gradient-to-br hover:from-[#E3680C] hover:to-[#E43A13] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3680C]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              className="testimonial-pagination flex !w-auto items-center [&_.swiper-pagination-bullet]:!mx-1 [&_.swiper-pagination-bullet]:!h-2.5 [&_.swiper-pagination-bullet]:!w-2.5 [&_.swiper-pagination-bullet]:!rounded-full [&_.swiper-pagination-bullet]:!bg-[#E3680C] [&_.swiper-pagination-bullet]:!opacity-25 [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet]:duration-300 [&_.swiper-pagination-bullet-active]:!w-8 [&_.swiper-pagination-bullet-active]:!opacity-100"
            />

            <button
              type="button"
              aria-label="Next review"
              className="testimonial-next flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#E3680C] to-[#E43A13] text-white shadow-lg shadow-[#E3680C]/30 transition hover:translate-x-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3680C]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

function ReviewCard({ image, name, location, testimonial }) {
  return (
    <figure className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#F6D9C2] bg-white/90 p-6 shadow-[0_12px_32px_-14px_rgba(227,104,12,0.35)] backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:border-[#F2B98A] hover:shadow-[0_26px_50px_-18px_rgba(227,104,12,0.5)] md:p-7">
      {/* Corner glow and accent bar */}
      <span
        aria-hidden="true"
        className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,#FFDDBF_0%,rgba(255,221,191,0)_70%)] transition-transform duration-500 group-hover:scale-125"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#F8C503] via-[#E3680C] to-[#E43A13]"
      />

      <div className="relative flex items-start justify-between gap-4">
        <Stars />
        <span
          aria-hidden="true"
          className="flex h-12 w-12 rotate-6 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E3680C] to-[#E43A13] text-white shadow-lg shadow-[#E43A13]/30 transition-transform duration-300 group-hover:rotate-0 group-hover:scale-105"
        >
          <Quote className="h-5 w-5 fill-current" />
        </span>
      </div>

      <blockquote className="relative mt-5 flex-1 text-[15px] leading-relaxed text-slate-700">
        <p>&ldquo;{testimonial}&rdquo;</p>
      </blockquote>

      <figcaption className="relative mt-6 flex items-center gap-4 border-t border-dashed border-[#F3D3BA] pt-5">
        <span className="shrink-0 rounded-full bg-gradient-to-br from-[#F8C503] via-[#E3680C] to-[#E43A13] p-[3px] shadow-md">
          <Image
            src={image}
            alt={`Photo of ${name}`}
            width={112}
            height={112}
            sizes="56px"
            className="h-14 w-14 rounded-full border-2 border-white object-cover"
          />
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-[#3A0C0C]">{name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-[#C95509]">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {location}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export default Testimonial;
