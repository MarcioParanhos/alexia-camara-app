"use client";

import { useEffect, useRef, useState } from "react";
import { Check, MonitorSmartphone, Moon, Sun } from "lucide-react";
import {
  applyTheme, parseCustomColors, parseThemeMode, readSavedTheme, resolveDark,
  THEME_EVENT, type SavedTheme, type ThemeMode,
} from "@/lib/palettes";

const MODOS: { id: ThemeMode; rotulo: string; ajuda: string; Icone: typeof Sun }[] = [
  { id: "claro", rotulo: "Claro", ajuda: "Sempre claro", Icone: Sun },
  { id: "escuro", rotulo: "Noturno", ajuda: "Sempre escuro", Icone: Moon },
  { id: "automatico", rotulo: "Automático", ajuda: "Segue o aparelho", Icone: MonitorSmartphone },
];

// Botão do navbar: troca claro/noturno/automático na hora, salva na conta
// e no navegador, sincronizado com o seletor da Aparência.
export function BotaoModo() {
  const [modo, setModo] = useState<ThemeMode>("claro");
  const [escuro, setEscuro] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const temaRef = useRef<SavedTheme | null>(null);
  const tocouRef = useRef(false);

  useEffect(() => {
    const sincronizar = (t: SavedTheme) => {
      temaRef.current = t;
      setModo(t.mode);
      setEscuro(resolveDark(t.mode));
    };
    const salvo = readSavedTheme();
    if (salvo) sincronizar(salvo);
    else setEscuro(document.documentElement.dataset.mode === "escuro");

    fetch("/api/me/theme")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        // se a pessoa já trocou pelo botão, não volta para o valor antigo
        if (data?.paletteId && !tocouRef.current) {
          sincronizar({
            paletteId: data.paletteId,
            customColor: data.customColor ?? null,
            customColors: parseCustomColors(data.customColors, data.customColor),
            mode: parseThemeMode(data.mode),
          });
        }
      })
      .catch(() => {});

    const onTema = (e: Event) => sincronizar((e as CustomEvent<SavedTheme>).detail);
    window.addEventListener(THEME_EVENT, onTema);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onAparelho = () => { if (temaRef.current?.mode === "automatico") setEscuro(mq.matches); };
    mq.addEventListener?.("change", onAparelho);
    return () => {
      window.removeEventListener(THEME_EVENT, onTema);
      mq.removeEventListener?.("change", onAparelho);
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setAberto(false); }
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [aberto]);

  async function escolher(novo: ThemeMode) {
    setAberto(false);
    if (novo === modo) return;
    tocouRef.current = true;
    setErro(false);
    const tema = temaRef.current ?? readSavedTheme() ?? {
      paletteId: document.documentElement.dataset.palette ?? "verde",
      customColor: null, customColors: null, mode: novo,
    };
    // muda na hora, na paleta atual do usuário
    applyTheme(tema.paletteId, tema.customColor, tema.customColors, novo);
    try {
      const resp = await fetch("/api/me/theme", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: novo }),
      });
      if (!resp.ok) throw new Error();
    } catch {
      // fica salvo no navegador; a conta sincroniza na próxima troca
      setErro(true);
    }
  }

  const IconeAtual = modo === "automatico" ? MonitorSmartphone : escuro ? Moon : Sun;
  const rotuloAtual = MODOS.find((m) => m.id === modo)?.rotulo ?? "Claro";

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors hover:bg-surface"
        style={{ border: "1px solid var(--primary-soft-2)", background: "var(--surface)" }}
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label={`Modo do sistema: ${rotuloAtual}. Trocar modo`}
        title={`Modo ${rotuloAtual.toLowerCase()} — trocar`}
      >
        <IconeAtual size={16} color="var(--primary-dark)" strokeWidth={2.25} />
      </button>

      {aberto && (
        <div
          role="menu"
          aria-label="Modo do sistema"
          className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-line shadow-lg z-50 overflow-hidden origin-top-right"
        >
          <p className="px-3.5 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-inkFaint whitespace-nowrap">
            Modo do sistema
          </p>
          <ul className="py-1">
            {MODOS.map(({ id, rotulo, ajuda, Icone }) => {
              const ativo = modo === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={ativo}
                    onClick={() => escolher(id)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-surface flex items-center gap-2.5"
                    style={ativo ? { background: "var(--primary-soft-2)" } : undefined}
                  >
                    <Icone size={16} color="var(--primary-dark)" className="shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink leading-tight whitespace-nowrap">{rotulo}</span>
                      <span className="block text-[11px] text-inkFaint leading-tight whitespace-nowrap">{ajuda}</span>
                    </span>
                    {ativo && <Check size={15} color="var(--primary-mid)" className="shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>
          {erro && (
            <p className="px-3.5 pb-3 text-[11px] leading-snug text-attention">
              Modo aplicado neste aparelho; não foi possível salvar na conta agora.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
