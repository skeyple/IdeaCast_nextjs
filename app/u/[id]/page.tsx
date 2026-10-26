import ProfileLoader from "@/components/ProfileLoader/ProfileLoader";

// Статическая сборка: настоящий id подставляет браузер, а сервер отдаёт эту страницу для любого /u/:id
export const generateStaticParams = () => [{ id: "0" }];
export const dynamicParams = false;

export default function Page() {
  return <ProfileLoader />;
}
