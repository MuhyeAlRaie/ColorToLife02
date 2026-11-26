import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { getActiveClient } from "@/lib/config/clients";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const client = getActiveClient();

export const metadata: Metadata = {
  title: `${client.brand.name} - Color It. Bring It to Life. Play With It.`,
  description: client.brand.tagline.en,
  keywords: [
    "coloring",
    "3D characters",
    "augmented reality",
    "kids activities",
    "interactive worksheets",
  ],
  authors: [{ name: client.brand.name }],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/favicon-64.png",
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    title: client.brand.name,
    description: client.brand.tagline.en,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: client.pwa.themeColor,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
