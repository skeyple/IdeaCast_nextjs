import type { Metadata } from "next";
import LibraryView from "@/components/LibraryView/LibraryView";

export const metadata: Metadata = { title: "My library" };

export default function Page() {
  return <LibraryView />;
}
