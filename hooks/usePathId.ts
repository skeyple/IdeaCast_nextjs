import { usePathname } from "next/navigation";

// Статическая сборка знает только заглушку маршрута, поэтому настоящий id берём из адреса.
// Сегмент стоит перед id: /podcasts/12/edit, сегмент "podcasts" → 12
export function usePathId(segment: string): number | null {
  const parts = usePathname().split("/").filter(Boolean);
  const raw = parts[parts.indexOf(segment) + 1];
  return raw && /^\d+$/.test(raw) ? Number(raw) : null;
}
