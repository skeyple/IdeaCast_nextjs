"use client";

import NotFound from "@/app/not-found";
import UploadView from "@/components/UploadView/UploadView";
import { usePathId } from "@/hooks/usePathId";

export default function EditEpisode() {
  const id = usePathId("podcasts");
  return id === null ? <NotFound /> : <UploadView editId={id} />;
}
