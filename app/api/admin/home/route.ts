import { withRefresh } from "@/lib/cache";
import { NextRequest, NextResponse } from "next/server";
import { adminAuthConfigured, validAdminCredentials } from "@/lib/admin-auth";
import { getHomeHero, saveHomeHero } from "@/lib/home";
import type { HomeHero } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function validRequestCredentials(request: NextRequest) {
  return validAdminCredentials(request.headers.get("x-admin-username") || "", request.headers.get("x-admin-password") || "");
}

function validImage(value: string) {
  return value.startsWith("/") || value.startsWith("https://") ? value : "/stardust-constellations.png";
}

function validAnchor(value: string, fallback: string) {
  return value.startsWith("#") || value.startsWith("/") || value.startsWith("https://") ? value : fallback;
}

function ensureAdmin(request: NextRequest) {
  if (!adminAuthConfigured()) return NextResponse.json({ error: "Falta configurar ADMIN_PASSWORD en el servidor." }, { status: 503 });
  if (!validRequestCredentials(request)) return NextResponse.json({ error: "La sesion de administrador no es valida." }, { status: 401 });
  return null;
}

function storageError(error: unknown) {
  const missing = error instanceof Error && error.message === "HOME_STORAGE_NOT_CONFIGURED";
  return NextResponse.json({ error: missing ? "El almacenamiento de inicio no esta configurado." : "No se pudo guardar el inicio." }, { status: missing ? 503 : 500 });
}

export async function GET(request: NextRequest) {
  const authError = ensureAdmin(request);
  if (authError) return authError;

  try {
    const hero = await getHomeHero();
    return NextResponse.json({ hero });
  } catch (error) {
    console.error("Could not load home hero", error);
    return NextResponse.json({ error: "No se pudo cargar la seccion de inicio." }, { status: 500 });
  }
}

async function handlePUT(request: NextRequest) {
  const authError = ensureAdmin(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const copy = Array.isArray(body.copy)
      ? body.copy.map((item: unknown) => text(item, 700)).filter(Boolean).slice(0, 6)
      : text(body.copy, 2200).split(/\n\s*\n/).map(item => item.trim()).filter(Boolean).slice(0, 6);
    const hero: HomeHero = {
      eyebrow: text(body.eyebrow, 120),
      title: text(body.title, 120),
      highlightedTitle: text(body.highlightedTitle, 120),
      copy,
      primaryLabel: text(body.primaryLabel, 80),
      primaryHref: validAnchor(text(body.primaryHref, 300), "#constelaciones"),
      secondaryLabel: text(body.secondaryLabel, 80),
      secondaryHref: validAnchor(text(body.secondaryHref, 300), "#unirme"),
      image: validImage(text(body.image, 1000)),
      imageAlt: text(body.imageAlt, 180),
      scrollLabel: text(body.scrollLabel, 40),
      scrollHref: validAnchor(text(body.scrollHref, 300), "#proposito"),
    };

    if (hero.eyebrow.length < 3 || hero.title.length < 3 || hero.highlightedTitle.length < 2 || !hero.copy.length) {
      return NextResponse.json({ error: "Completa etiqueta, titulo, palabra destacada y texto principal." }, { status: 400 });
    }
    if (!hero.primaryLabel || !hero.secondaryLabel || !hero.imageAlt || !hero.scrollLabel) {
      return NextResponse.json({ error: "Completa botones, descripcion de imagen y etiqueta inferior." }, { status: 400 });
    }

    await saveHomeHero(hero);
    return NextResponse.json({ hero });
  } catch (error) {
    console.error("Could not update home hero", error);
    return storageError(error);
  }
}

export const PUT = withRefresh(handlePUT);
