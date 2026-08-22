import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReduxProvider from "../redux/ReduxProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Relay — Keep the signal.",
    template: "%s — Relay",
  },
  description: "A calmer real-time chat space for direct and group conversations.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Relay",
    title: "Relay — Keep the signal.",
    description: "A calmer real-time chat space for direct and group conversations.",
    url: "/",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Relay — Keep the signal.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Relay — Keep the signal.",
    description: "A calmer real-time chat space for direct and group conversations.",
    images: ["/og-image.svg"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex h-full min-h-full flex-col overflow-x-hidden">
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
