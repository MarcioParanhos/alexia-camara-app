"use client";

import { useEffect } from "react";
import { applyTheme, parseThemeMode, THEME_EVENT, THEME_STORAGE_KEY, type SavedTheme } from "@/lib/palettes";

// Aplica paleta + modo (claro/escuro/automático) salvos no navegador na
// hora (sem piscar), confirma com a conta e acompanha o aparelho no automático.
export function ThemeProvider() {
  useEffect(() => {
    let current: SavedTheme | null = null;
    let tocou = false;
    const apply = (t: SavedTheme | null) => { if (t) { current = t; applyTheme(t.paletteId, t.customColor, t.customColors, t.mode); } };
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.paletteId) apply({ paletteId: saved.paletteId, customColor: saved.customColor ?? null, customColors: saved.customColors ?? null, mode: parseThemeMode(saved.mode) });
      }
    } catch {}
    // troca pelo botão do navbar ou pela Aparência: acompanha sem reaplicar
    const onTema = (e: Event) => { tocou = true; current = (e as CustomEvent<SavedTheme>).detail; };
    window.addEventListener(THEME_EVENT, onTema);
    fetch("/api/me/theme")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.paletteId && !tocou) apply({ paletteId: data.paletteId, customColor: data.customColor, customColors: data.customColors, mode: parseThemeMode(data.mode) });
      })
      .catch(() => {});
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => { if (current?.mode === "automatico") apply(current); };
    mq.addEventListener?.("change", onChange);
    return () => { window.removeEventListener(THEME_EVENT, onTema); mq.removeEventListener?.("change", onChange); };
  }, []);
  return null;
}
