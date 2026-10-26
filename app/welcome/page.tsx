import type { Metadata } from "next";
import WelcomeView from "@/components/WelcomeView/WelcomeView";

export const metadata: Metadata = { title: "Finish your profile" };

export default function Page() {
  return <WelcomeView />;
}
