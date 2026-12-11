"use client";

import { useEffect } from "react";
import { applyTheme, parseThemeMode, THEME_STORAGE_KEY, type ThemeMode } from "@/lib/palettes";

// Aplica paleta + modo (claro/escuro/automático) salvos no navegador na
// hora (sem piscar), confirma com a conta e acompanha o aparelho no automático.
export function ThemeProvider() {
  useEffect(() => {
    let current: { paletteId: string; customColor: string | null; customColors: any; mode: ThemeMode } | null = null;
    const apply = (t: typeof current) => { if (t) { current = t; applyTheme(t.paletteId, t.customColor, t.customColors, t.mode); } };
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.paletteId) apply({ paletteId: saved.paletteId, customColor: saved.customColor ?? null, customColors: saved.customColors ?? null, mode: parseThemeMode(saved.mode) });
      }
    } catch {}
    fetch("/api/me/theme")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.paletteId) apply({ paletteId: data.paletteId, customColor: data.customColor, customColors: data.customColors, mode: parseThemeMode(data.mode) });
      })
      .catch(() => {});
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => { if (current?.mode === "automatico") apply(current); };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return null;
}
