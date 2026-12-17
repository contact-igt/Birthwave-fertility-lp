import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { content } from "./content";
import "./globals.css";
import "./reference.css";

const jakarta = localFont({
  src: "./fonts/jakarta.woff2",
  weight: "200 800",
  variable: "--font-jakarta",
  display: "swap",
});

const poppins = localFont({
  src: [
    { path: "./fonts/poppins-400.woff2", weight: "400" },
    { path: "./fonts/poppins-500.woff2", weight: "500" },
    { path: "./fonts/poppins-600.woff2", weight: "600" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: content.seo.title,
  description: content.seo.description,
  robots: { index: false, follow: false },
  openGraph: {
    title: content.seo.title,
    description: content.seo.description,
    siteName: "The Birthwave",
    locale: "en_IN",
    type: "website",
    images: [{
      url: "https://www.thebirthwave.in/images/web-ready/planning2.jpg",
      width: 682,
      height: 1024,
      alt: "A preconception consultation at The Birthwave",
    }],
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${jakarta.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
