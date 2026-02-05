import type { Metadata } from "next";
import { Inter, Merriweather, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const merriweather = Merriweather({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-serif" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Sophia | Visual Knowledge",
  description: "Local-first visual knowledge management.",
  icons: { icon: '/favicon.ico' } // Standard icon
};

import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ToastContainer } from "@/components/ui/Toast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full w-full overflow-hidden">
      <body className={cn(
        inter.variable,
        merriweather.variable,
        mono.variable,
        "h-full w-full bg-stone-50 dark:bg-stone-950 overflow-hidden font-sans antialiased text-stone-900 dark:text-stone-100 transition-colors duration-300"
      )}>
        <ErrorBoundary>
          <AuthProvider>
            <ThemeProvider />
            {children}
            <ToastContainer />
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
