import Navbar from "@/components/Web/Navbar";
import Footer from "@/components/Web/Footer";
import { Toaster } from "react-hot-toast";
import BrandTheme from "@/components/Web/BrandTheme";

function layout({ children }) {
  return (
    <div>
      <BrandTheme />
      <Navbar />
      {children}
      <Toaster
          reverseOrder={false}
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: { background: "#333", color: "#fff" }
          }}
        />
      <Footer />
    </div>
  );
}

export default layout;
