import type { Metadata, Viewport } from "next";
import { Caveat, Onest, Unbounded } from "next/font/google";
import AuthProvider from "@/components/AuthProvider/AuthProvider";
import "@/styles/global.scss";

const display = Unbounded({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-display" });
const body = Onest({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: { default: "IdeaCast — podcasts by students, for students", template: "%s · IdeaCast" },
  description:
    "Listen to real English podcasts recorded by students. Read the transcript, save new words and upload your own episode.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff4e3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
