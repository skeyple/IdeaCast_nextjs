import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.join(ROOT, "uploads");
mkdirSync(UPLOAD_DIR, { recursive: true });

// Подключение берётся из DATABASE_URL (mysql://user:password@host:3306/ideacast).
// Схема — prisma/schema.prisma, таблицы создаёт `npm run db:deploy`
export const prisma = new PrismaClient();

// Prisma кладёт при ошибке уникальности код P2002
export const isDuplicate = (e) => e?.code === "P2002";
