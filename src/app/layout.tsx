import type { Metadata } from "next";
import { Noto_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const notoSerif = Noto_Serif({ subsets: ["latin"], variable: "--font-serif" });
const jakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "GiftGenie | The Gift They'll Actually Love",
  description: "AI-curated gifting for the people who matter.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${notoSerif.variable} ${jakartaSans.variable} bg-surface text-text-surface antialiased font-sans`}
      >
        {children}
        <Toaster position="top-center" richColors theme="light" />
      </body>
    </html>
  );
}
