import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "MyDocs",
  description: "Secure personal document vault",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#0B0F19] text-[#F9FAFB]">
        <AuthProvider>
          {children}
          <Toaster position="top-right" toastOptions={{ style: { background: "#161E2E", color: "#F9FAFB", border: "1px solid #273449" } }} />
        </AuthProvider>
      </body>
    </html>
  );
}
