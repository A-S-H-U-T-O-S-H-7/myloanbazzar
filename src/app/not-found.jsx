import Footer from "@/components/Web/Footer";
import Navbar from "@/components/Web/Navbar";
import Link from "next/link";
import BrandTheme from "@/components/Web/BrandTheme";

export default function NotFound() {
  return (
    <>
    <BrandTheme />
    <Navbar/>
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 to-white text-slate-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-cyan-300/30 blur-3xl" />
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-emerald-300/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-300/20 blur-3xl" />
      </div>

      <section className="relative mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-6 py-20">
        <div className="w-full rounded-3xl border border-slate-400 bg-linear-to-br from-indigo-300 via-blue-100 to-blue-400 p-8 text-center shadow-xl backdrop-blur-sm sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-600">
            Error 404
          </p>
          <h1 className="mt-4 text-4xl font-bold text-slate-800 sm:text-6xl">Page Not Found</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            The page you requested does not exist or may have been moved.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-cyan-600 px-7 text-sm font-semibold text-white transition hover:bg-cyan-700 shadow-sm"
            >
              Go To Home
            </Link>
            <Link
              href="/contact-us.php"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-7 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 shadow-sm"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </main>
    <Footer/>
    </>
  );
}