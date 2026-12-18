// app/(auth)/layout.jsx
import { AuthProvider } from "@/lib/AuthContext";
import { UserContextProvider } from "@/lib/UserRegistrationContext";
import '../globals.css';
import BrandTheme from "@/components/Web/BrandTheme";

export const metadata = {
  title: 'ATD Money',
  description: 'Loan Application Platform',
};

export default function AuthLayout({ children }) {
  return (
    <AuthProvider>
      <UserContextProvider>
        <BrandTheme />
        {children}
      </UserContextProvider>
    </AuthProvider>
  );
}
