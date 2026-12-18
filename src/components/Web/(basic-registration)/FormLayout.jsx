import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Check, Landmark, Zap } from "lucide-react";

// Sign-up flow: salary check → this form → mobile OTP.
const STEPS = [
  { label: "Salary check", state: "done" },
  { label: "Your details", state: "current" },
  { label: "Verify mobile", state: "next" },
];

const BENEFITS = [
  { Icon: Zap, title: "Quick approval", text: "Get a decision on your loan application fast." },
  { Icon: BadgeCheck, title: "100% online", text: "No paperwork and no branch visits." },
  { Icon: Landmark, title: "Straight to your bank", text: "Approved money goes directly to your account." },
];

export const FormLayout = ({ children }) => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FFF6EE] via-[#FFF1E6] to-[#FFE4D2]">
      {/* Soft background glows (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#F8C503]/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-[#E43A13]/15 blur-3xl" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: "radial-gradient(rgba(227,104,12,0.18) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center px-3 py-6 md:px-6 md:py-10">
        <div className="grid w-full overflow-hidden rounded-[28px] bg-white shadow-2xl shadow-[#E3680C]/15 ring-1 ring-[#F6D9C2] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          {/* Brand panel */}
          <aside className="relative overflow-hidden bg-gradient-to-br from-[#E3680C] via-[#E4520F] to-[#C42F0E] p-6 text-white md:p-8 lg:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border-[36px] border-white/10" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#F8C503]/20 blur-2xl" />

            <div className="relative flex h-full flex-col">
              <Link href="/" className="inline-flex items-center gap-3 self-start" aria-label="MyLoan Bazar home">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white p-1.5 shadow-lg shadow-black/20">
                  <Image
                    src="/myloanbazar_logo.png"
                    alt="MyLoan Bazar logo"
                    width={246}
                    height={282}
                    sizes="56px"
                    priority
                    className="h-full w-auto object-contain"
                  />
                </span>
                <span className="text-xl font-extrabold tracking-tight">
                  MyLoan <span className="text-[#FFE27A]">Bazar</span>
                </span>
              </Link>

              <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-white/80">
                Welcome to MyLoan Bazar
              </p>
              <h1 className="mt-2 text-2xl font-extrabold leading-tight md:text-3xl lg:text-[34px]">
                Instant loan from <span className="text-[#FFE27A]">₹3,000</span> to{" "}
                <span className="text-[#FFE27A]">₹50,000</span>
              </h1>
              <p className="mt-3 text-sm text-white/85 md:text-base">
                Create your account to get started.
              </p>

              {/* Progress */}
              <ol className="mt-7 grid grid-cols-3 gap-2.5" aria-label="Sign-up progress">
                {STEPS.map(({ label, state }, i) => (
                  <li key={label} aria-current={state === "current" ? "step" : undefined}>
                    <span
                      className={`block h-1.5 rounded-full ${
                        state === "next" ? "bg-white/25" : "bg-white"
                      } ${state === "current" ? "shadow-[0_0_12px_rgba(255,255,255,0.8)]" : ""}`}
                    />
                    <span className="mt-2 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-white/75">
                      {state === "done" && <Check className="h-3 w-3" aria-hidden="true" />}
                      Step {i + 1}
                    </span>
                    <span className={`block text-xs sm:text-sm ${state === "next" ? "text-white/70" : "font-semibold text-white"}`}>
                      {label}
                    </span>
                  </li>
                ))}
              </ol>

              {/* Benefits (desktop) */}
              <ul className="mt-10 hidden space-y-5 lg:block">
                {BENEFITS.map(({ Icon, title, text }) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                      <Icon className="h-5 w-5 text-[#FFE27A]" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-semibold">{title}</span>
                      <span className="block text-sm text-white/80">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-8 text-sm text-white/85 lg:mt-auto lg:pt-10">
                Already have an account?{" "}
                <Link href="/login.php" className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white">
                  Log in
                </Link>
              </p>
            </div>
          </aside>

          {/* Form */}
          <div className="p-5 sm:p-7 md:p-9 lg:p-10">{children}</div>
        </div>
      </div>
    </div>
  );
};

// A numbered group of fields inside the form.
export const FormSection = ({ step, title, children, columns = true }) => {
  const id = `form-section-${step}`;
  return (
    <div role="group" aria-labelledby={id}>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#E3680C] to-[#E43A13] text-xs font-bold text-white shadow-md shadow-[#E3680C]/30">
          {step}
        </span>
        <h3 id={id} className="text-sm font-bold uppercase tracking-wider text-[#3A0C0C]">
          {title}
        </h3>
        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#F1D2B8] to-transparent" />
      </div>
      {columns ? (
        <div className="grid grid-cols-1 gap-x-5 md:grid-cols-2">{children}</div>
      ) : (
        children
      )}
    </div>
  );
};
