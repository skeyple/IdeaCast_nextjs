import type { Metadata } from "next";
import UploadView from "@/components/UploadView/UploadView";

export const metadata: Metadata = { title: "Upload an episode" };

export default function Page() {
  return <UploadView />;
}
