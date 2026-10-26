import EpisodeLoader from "@/components/EpisodeLoader/EpisodeLoader";

// Статическая сборка: настоящий id подставляет браузер, а сервер отдаёт эту страницу для любого /podcasts/:id
export const generateStaticParams = () => [{ id: "0" }];
export const dynamicParams = false;

export default function Page() {
  return <EpisodeLoader />;
}
