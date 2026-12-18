// Marks a page as part of the public website / customer area so the MyLoan Bazar brand
// colours apply (see "brand-theme" in src/app/globals.css). Renders nothing visible.
export default function BrandTheme() {
  return <span className="brand-theme" hidden aria-hidden="true" />;
}
