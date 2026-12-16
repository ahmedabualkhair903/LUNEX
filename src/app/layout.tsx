
import type { Metadata } from "next";
import "./globals.css";

import StoreProvider from "@/store/StoreProvider";
import LocaleProvider from "@/components/layout/LocaleProvider";
import StoreMetadata from "@/components/layout/StoreMetadata";

export const metadata: Metadata = {
  description: "LUNEX - اكتشف منتجاتك المفضلة واستمتع بتجربة تسوق سهلة ومميزة.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <StoreProvider>
          <StoreMetadata />
          <LocaleProvider />
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
