import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "@/styles/global.scss"
import AnimationProvider from "@/components/AnimationProvider/AnimationProvider";

const montserrat = Montserrat({
  variable: "--font",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IdeaCast",
  description: "IdeaCast Project - ideas worth learning",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru"
      className={`${montserrat.variable}`}>
      <body className="antialiased">
        <AnimationProvider>
          {children}
        </AnimationProvider>
      </body>
    </html>
  );
}