import BrandTheme from "@/components/Web/BrandTheme";

// Customer page: use the MyLoan Bazar brand colours.
export default function Layout({ children }) {
  return (
    <>
      <BrandTheme />
      {children}
    </>
  );
}
