import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PALETTE_IDS, parseCustomColors, parseThemeMode, THEME_MODES } from "@/lib/palettes";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { themePalette: true, themeColor: true, themeCustomColors: true, themeMode: true },
  });
  return NextResponse.json({
    paletteId: user?.themePalette ?? "verde",
    customColor: user?.themeColor ?? null,
    customColors: parseCustomColors(user?.themeCustomColors, user?.themeColor),
    mode: parseThemeMode(user?.themeMode),
  });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const paletteId = body?.paletteId;
  const customColors = parseCustomColors(body?.customColors, body?.customColor ?? null);
  const customColor = customColors.primary;
  const mode = body?.mode === undefined ? undefined : parseThemeMode(body.mode);
  if (body?.mode !== undefined && !THEME_MODES.includes(body.mode)) {
    return NextResponse.json({ error: "Modo inválido." }, { status: 400 });
  }
  // botão do navbar: troca só o modo, sem mexer na paleta salva
  if (paletteId === undefined && mode) {
    await prisma.user.update({ where: { id: session.user.id }, data: { themeMode: mode } });
    return NextResponse.json({ ok: true, mode });
  }
  if (typeof paletteId !== "string" || ![...PALETTE_IDS, "personalizada"].includes(paletteId)) {
    return NextResponse.json({ error: "Paleta inválida." }, { status: 400 });
  }
  if (paletteId === "personalizada") {
    for (const c of [customColors.primary, customColors.accent, customColors.background]) {
      if (!/^#[0-9A-Fa-f]{6}$/.test(c)) {
        return NextResponse.json({ error: "Escolha cores válidas." }, { status: 400 });
      }
    }
  }
  await prisma.user.update({
    where: { id: session.user.id },
    data: { themePalette: paletteId, themeColor: paletteId === "personalizada" ? customColor : null, themeCustomColors: paletteId === "personalizada" ? JSON.stringify(customColors) : null, ...(mode ? { themeMode: mode } : {}) },
  });
  return NextResponse.json({ ok: true, paletteId, customColor, customColors, mode: mode ?? "claro" });
}
