import type { Metadata } from "next";
import CatalogView from "@/components/CatalogView/CatalogView";

export const metadata: Metadata = { title: "Podcasts" };

export default function Page() {
  return <CatalogView />;
}
