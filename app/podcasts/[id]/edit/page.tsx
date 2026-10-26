import type { Metadata } from "next";
import EditEpisode from "@/components/UploadView/EditEpisode";

export const metadata: Metadata = { title: "Edit episode" };
export const generateStaticParams = () => [{ id: "0" }];
export const dynamicParams = false;

export default function Page() {
  return <EditEpisode />;
}
