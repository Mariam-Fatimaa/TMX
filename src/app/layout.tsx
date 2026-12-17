import type { Metadata } from "next";
import { Geist } from "next/font/google";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import Chatbot from "@/components/chatbot/chatbot";

import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://tmx-digital-solutions.vercel.app"
  ),

  title: "TMX Digital Solutions",

  description:
    "Design and development solutions for modern digital businesses.",

  openGraph: {
    title: "TMX Digital Solutions",
    description:
      "We Design. We Develop. You Grow.",
    url: "https://tmx-digital-solutions.vercel.app",
    siteName: "TMX Digital Solutions",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "TMX Digital Solutions",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "TMX Digital Solutions",
    description: "We Design. We Develop. You Grow.",
    images: ["public/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={geist.className}>

        <Navbar />

        <main>{children}</main>

        <Footer />
        <Chatbot />

      </body>
    </html>
  );
}