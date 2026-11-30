import { cached } from "@/lib/cache";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { HomeHero } from "@/lib/types";

export const homePath = path.join(process.cwd(), "data", "home.json");

const redisUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const homeKey = "stardust:home";
let writeQueue = Promise.resolve();

function storageHeaders() {
  return { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" };
}

async function redisCommand(command: unknown[]) {
  if (!redisUrl || !redisToken) throw new Error("HOME_STORAGE_NOT_CONFIGURED");
  const response = await fetch(redisUrl, { method: "POST", headers: storageHeaders(), body: JSON.stringify(command), cache: "no-store" });
  if (!response.ok) throw new Error(`HOME_STORAGE_${response.status}`);
  const payload = await response.json() as { result?: unknown; error?: string };
  if (payload.error) throw new Error(payload.error);
  return payload.result;
}

export async function getSeedHomeHero(): Promise<HomeHero> {
  const content = await readFile(homePath, "utf8");
  return JSON.parse(content) as HomeHero;
}

async function readHomeHero(): Promise<HomeHero> {
  const seedHomeHero = await getSeedHomeHero();
  if (!redisUrl || !redisToken) return seedHomeHero;

  try {
    const stored = await redisCommand(["GET", homeKey]);
    if (typeof stored !== "string") return seedHomeHero;
    const parsed = JSON.parse(stored) as HomeHero;
    return parsed && typeof parsed === "object" ? parsed : seedHomeHero;
  } catch (error) {
    console.error("Could not load stored home hero", error);
    return seedHomeHero;
  }
}

export async function saveHomeHero(hero: HomeHero) {
  if (redisUrl && redisToken) {
    await redisCommand(["SET", homeKey, JSON.stringify(hero)]);
    return;
  }
  if (process.env.VERCEL) throw new Error("HOME_STORAGE_NOT_CONFIGURED");

  let writeError: unknown;
  writeQueue = writeQueue.then(async () => {
    try {
      await writeFile(homePath, `${JSON.stringify(hero, null, 2)}\n`, "utf8");
    } catch (error) {
      writeError = error;
    }
  });
  await writeQueue;
  if (writeError) throw writeError;
}

/** Lectura con caché (se renueva al guardar cambios). */
export const getHomeHero = cached(readHomeHero, "getHomeHero");
