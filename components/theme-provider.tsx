"use client";

import { useEffect } from "react";
import { applyPalette, THEME_STORAGE_KEY } from "@/lib/palettes";

// Aplica a paleta salva no navegador na hora (sem piscar) e depois
// confirma com a preferência salva na conta do usuário.
export function ThemeProvider() {
  useEffect(() => {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) {
        const { paletteId, customColor, customColors } = JSON.parse(raw);
        if (paletteId) applyPalette(paletteId, customColor, customColors);
      }
    } catch {}
    fetch("/api/me/theme")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.paletteId) applyPalette(data.paletteId, data.customColor, data.customColors);
      })
      .catch(() => {});
  }, []);
  return null;
}
