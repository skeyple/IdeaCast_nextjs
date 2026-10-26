import { readFileSync } from "node:fs";

// Список вузов лежит в server/config/universities.json: добавить вуз можно, не трогая код.
// Меняется файл — перезапустите сервер.
export const UNIVERSITIES = JSON.parse(readFileSync(new URL("./config/universities.json", import.meta.url), "utf8"));

export const isUniversity = (code) => UNIVERSITIES.some((u) => u.code === code);
