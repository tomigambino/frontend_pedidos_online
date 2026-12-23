import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ICONS_STYLESHEET } from "@/lib/icons";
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
  title: "Pedilo",
  description: "Menú y pedidos online.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="preload"
          href={ICONS_STYLESHEET}
          as="style"
        />
        <link
          rel="stylesheet"
          href={ICONS_STYLESHEET}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}