import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Sophia | Visual Knowledge",
  description: "Local-first visual knowledge management.",
  icons: { icon: '/favicon.ico' } // Standard icon
};

import { ThemeProvider } from "@/components/providers/ThemeProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full w-full overflow-hidden">
      <body className={cn(
        inter.variable,
        "h-full w-full bg-stone-50 dark:bg-stone-950 overflow-hidden font-sans antialiased text-stone-900 dark:text-stone-100 transition-colors duration-300"
      )}>
        <ThemeProvider />
        {children}
      </body>
    </html>
  );
}
