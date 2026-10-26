import type { Podcast } from "@/lib/data";

// На сервере (SSR) ходим на API напрямую, в браузере — через прокси Next (/api → API_URL)
export const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  cookie?: string; // для SSR: пробрасываем сессию пользователя
}

export async function api<T>(path: string, { method = "GET", body, signal, cookie }: Options = {}): Promise<T> {
  const base = typeof window === "undefined" ? API_URL : "";
  let res: Response;
  try {
    res = await fetch(`${base}/api${path}`, {
      method,
      signal,
      cache: "no-store",
      credentials: "same-origin",
      // Заголовок защищает изменяющие запросы от CSRF — сервер без него их отклоняет
      headers: { "X-Requested-With": "fetch", ...(cookie ? { Cookie: cookie } : {}), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(0, "Can't reach the server. Please try again in a moment.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "Something went wrong", data?.fields);
  return data as T;
}

export interface PodcastPage {
  total: number;
  items: Podcast[];
}

export const errorMessage = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong");
