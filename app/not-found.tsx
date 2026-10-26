import Nav from "@/components/Nav/Nav";
import Button from "@/components/Button/Button";

export default function NotFound() {
  return (
    <>
      <Nav variant="guest" />
      <main style={{ display: "grid", placeItems: "center", gap: 20, padding: "80px 20px", textAlign: "center" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 48 }}>Page not found</h1>
        <p>This episode took a coffee break. Let&apos;s get you back to the catalog.</p>
        <Button href="/podcasts">Browse podcasts</Button>
      </main>
    </>
  );
}
