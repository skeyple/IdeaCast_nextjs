"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Option } from "@/components/Select/Select";

interface University {
  code: string;
  name: string;
}

// Список вузов задаётся на сервере (server/config/universities.json)
export function useUniversities(): Option[] {
  const [options, setOptions] = useState<Option[]>([]);
  useEffect(() => {
    api<University[]>("/auth/universities")
      .then((list) => setOptions(list.map((u) => ({ value: u.code, label: u.name === u.code ? u.code : `${u.code} · ${u.name}` }))))
      .catch(() => {});
  }, []);
  return options;
}
