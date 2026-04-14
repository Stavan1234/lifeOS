import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
// Make sure the import matches EXACTLY the filename
import { SplashScreen } from "@/components/shared/SplashScreen";
// NOT SPlashScreen, NOT splashscreen
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LifeOS - Personal Execution System",
  description: "One system that tracks what you should do, what you did, and how you live",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SplashScreen gifDurationMs={2000} />
        {children}
      </body>
    </html>
  );
}
