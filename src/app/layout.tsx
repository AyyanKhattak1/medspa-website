import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";
import { siteUrl } from "@/lib/site";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: "ÉLAN | Medical Aesthetics",
  description: "Medical aesthetics consultations, treatment information, practitioner profiles, and clinic details.",
  alternates: siteUrl ? { canonical: "/" } : undefined,
  openGraph: {
    title: "ÉLAN | Medical Aesthetics",
    description: "Medical aesthetics consultations, treatment information, practitioner profiles, and clinic details.",
    type: "website",
    siteName: "ÉLAN Medical Aesthetics",
    url: siteUrl ? "/" : undefined,
  },
  twitter: {
    card: "summary",
    title: "ÉLAN | Medical Aesthetics",
    description: "Medical aesthetics consultations, treatment information, practitioner profiles, and clinic details.",
  },
  robots: siteUrl
    ? { index: true, follow: true }
    : { index: false, follow: false, noarchive: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${instrumentSans.variable} antialiased bg-[#FBF9F5] text-[#141312] selection:bg-[#E7DDD7] selection:text-[#141312]`}
      >
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
