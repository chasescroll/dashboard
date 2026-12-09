import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/provider/provider";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  display: "swap",
});

const APP_NAME = "Chasescroll";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Discover. Connect. Elevate Your Events",
  manifest: "/manifest.json",
  applicationName: "Chasescroll",
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={raleway.variable} suppressHydrationWarning>
      <body style={{ fontFamily: raleway.style.fontFamily }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
