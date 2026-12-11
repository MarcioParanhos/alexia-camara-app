import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PALETTE_IDS } from "@/lib/palettes";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { themePalette: true, themeColor: true },
  });
  return NextResponse.json({
    paletteId: user?.themePalette ?? "verde",
    customColor: user?.themeColor ?? null,
  });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const paletteId = body?.paletteId;
  const customColor = body?.customColor ?? null;
  if (typeof paletteId !== "string" || ![...PALETTE_IDS, "personalizada"].includes(paletteId)) {
    return NextResponse.json({ error: "Paleta inválida." }, { status: 400 });
  }
  if (paletteId === "personalizada" && !/^#[0-9A-Fa-f]{6}$/.test(customColor ?? "")) {
    return NextResponse.json({ error: "Escolha uma cor válida." }, { status: 400 });
  }
  await prisma.user.update({
    where: { id: session.user.id },
    data: { themePalette: paletteId, themeColor: paletteId === "personalizada" ? customColor : null },
  });
  return NextResponse.json({ ok: true, paletteId, customColor });
}
