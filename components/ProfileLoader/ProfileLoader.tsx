"use client";

import { useEffect, useState } from "react";
import ProfileView from "@/components/ProfileView/ProfileView";
import NotFound from "@/app/not-found";
import Nav from "@/components/Nav/Nav";
import { api, ApiError } from "@/lib/api";
import type { PublicProfile } from "@/lib/data";
import { usePathId } from "@/hooks/usePathId";

type State = { id: number | null; data: PublicProfile | null; status: "loading" | "ready" | "missing" | "error" };

// Стена зависит от того, кто смотрит (владелец видит скрытые разделы), поэтому грузим в браузере
export default function ProfileLoader() {
  const id = usePathId("u");
  const [state, setState] = useState<State>({ id, data: null, status: "loading" });

  useEffect(() => {
    if (id === null) return;
    let alive = true;
    api<PublicProfile>(`/users/${id}`)
      .then((data) => {
        if (!alive) return;
        document.title = `${data.user.name} · IdeaCast`;
        setState({ id, data, status: "ready" });
      })
      .catch((e) => alive && setState({ id, data: null, status: e instanceof ApiError && e.status === 404 ? "missing" : "error" }));
    return () => {
      alive = false;
    };
  }, [id]);

  if (id === null || (state.id === id && state.status === "missing")) return <NotFound />;
  if (state.id === id && state.status === "ready" && state.data) return <ProfileView key={id} profile={state.data} />;
  return (
    <>
      <Nav variant="app" />
      <main style={{ padding: "80px 20px", textAlign: "center" }}>
        {state.id === id && state.status === "error" ? "Couldn’t load the profile. Please try again." : "Loading…"}
      </main>
    </>
  );
}
