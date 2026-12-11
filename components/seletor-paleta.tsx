"use client";

import { useEffect, useState } from "react";
import { Check, Palette, Sun, Moon, MonitorSmartphone } from "lucide-react";
import {
  PALETTES, applyTheme, varsForMode, resolveDark, parseThemeMode, parseCustomColors, DEFAULT_CUSTOM_COLORS,
  THEME_EVENT, THEME_STORAGE_KEY, type CustomColors, type SavedTheme, type ThemeMode,
} from "@/lib/palettes";

function MiniPrevia({ vars }: { vars: Record<string, string> }) {
  return (
    <div className="rounded-lg p-2.5 overflow-hidden" style={{ background: vars["--bg"], border: `1px solid ${vars["--line"]}` }}>
      <div className="flex items-center gap-2 mb-2">
        <span className="w-4 h-4 rounded-full shrink-0" style={{ background: vars["--primary-soft"] }} />
        <span className="h-1.5 rounded-full flex-1 min-w-0" style={{ background: vars["--ink"], opacity: 0.75 }} />
      </div>
      <div className="rounded-md p-2 mb-2" style={{ background: vars["--card"] ?? "#fff", border: `1px solid ${vars["--line"]}` }}>
        <span className="block h-1.5 rounded-full w-3/4 mb-1.5" style={{ background: vars["--ink-soft"], opacity: 0.6 }} />
        <span className="block h-1.5 rounded-full w-1/2" style={{ background: vars["--ink-faint"], opacity: 0.6 }} />
      </div>
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="text-[9px] leading-none font-semibold text-white rounded-md px-2 py-1.5 whitespace-nowrap shrink-0" style={{ background: vars["--primary-mid"] }}>
          Botão
        </span>
        <span className="text-[9px] leading-none font-semibold rounded-full px-1.5 py-1.5 whitespace-nowrap shrink-0" style={{ background: vars["--accent-soft-2"], color: vars["--accent-dark"] }}>
          Destaque
        </span>
      </div>
    </div>
  );
}

const CAMPOS: { key: keyof CustomColors; rotulo: string; ajuda: string }[] = [
  { key: "primary", rotulo: "Cor principal", ajuda: "Botões, títulos e destaques" },
  { key: "accent", rotulo: "Cor de destaque", ajuda: "Selos, avisos e detalhes" },
  { key: "background", rotulo: "Cor de fundo", ajuda: "Fundo das telas do sistema" },
];

export function SeletorPaleta() {
  const [aplicada, setAplicada] = useState("verde");
  const [coresAplicadas, setCoresAplicadas] = useState<CustomColors>(DEFAULT_CUSTOM_COLORS);
  const [escolhida, setEscolhida] = useState("verde");
  const [cores, setCores] = useState<CustomColors>(DEFAULT_CUSTOM_COLORS);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [modoAplicado, setModoAplicado] = useState<ThemeMode>("claro");
  const [modo, setModo] = useState<ThemeMode>("claro");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) {
        const { paletteId, customColor, customColors, mode } = JSON.parse(raw);
        setModoAplicado(parseThemeMode(mode)); setModo(parseThemeMode(mode));
        if (paletteId) {
          const parsed = parseCustomColors(customColors, customColor);
          setAplicada(paletteId); setEscolhida(paletteId);
          setCoresAplicadas(parsed); setCores(parsed);
        }
      }
    } catch {}
    fetch("/api/me/theme")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.paletteId) {
          const parsed = parseCustomColors(data.customColors, data.customColor);
          setAplicada(data.paletteId); setEscolhida(data.paletteId);
          setModoAplicado(parseThemeMode(data.mode)); setModo(parseThemeMode(data.mode));
          setCoresAplicadas(parsed); setCores(parsed);
        }
      })
      .catch(() => {});
    // botão do navbar trocou o modo: reflete aqui na hora
    const onTema = (e: Event) => {
      const t = (e as CustomEvent<SavedTheme>).detail;
      setModo(t.mode); setModoAplicado(t.mode);
    };
    window.addEventListener(THEME_EVENT, onTema);
    return () => window.removeEventListener(THEME_EVENT, onTema);
  }, []);

  const mudou =
    modo !== modoAplicado ||
    escolhida !== aplicada ||
    (escolhida === "personalizada" && JSON.stringify(cores) !== JSON.stringify(coresAplicadas));

  async function aplicar() {
    setSalvando(true); setErro(null);
    try {
      const resp = await fetch("/api/me/theme", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paletteId: escolhida,
          customColor: escolhida === "personalizada" ? cores.primary : null,
          customColors: escolhida === "personalizada" ? cores : null,
          mode: modo,
        }),
      });
      if (!resp.ok) throw new Error("Não foi possível salvar a paleta.");
      applyTheme(escolhida, cores.primary, cores, modo);
      setAplicada(escolhida); setModoAplicado(modo);
      setCoresAplicadas(cores);
      setSalvo(true);
      setTimeout(() => setSalvo(false), 1800);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setSalvando(false);
    }
  }

  const escuro = resolveDark(modo);
  const varsPersonalizada = varsForMode("personalizada", cores.primary, cores, escuro);

  const cardStyle = (ativa: boolean, vars: Record<string, string>) => ({
    border: `2px solid ${ativa ? vars["--primary-mid"] : "var(--line)"}`,
    boxShadow: ativa ? `0 0 0 3px ${vars["--primary-soft"]}` : "none",
  });

  const MODOS: { id: ThemeMode; rotulo: string; ajuda: string; Icone: typeof Sun }[] = [
    { id: "claro", rotulo: "Claro", ajuda: "Sempre claro", Icone: Sun },
    { id: "escuro", rotulo: "Noturno", ajuda: "Sempre escuro", Icone: Moon },
    { id: "automatico", rotulo: "Automático", ajuda: "Segue o aparelho", Icone: MonitorSmartphone },
  ];

  return (
    <div>
      <p className="text-sm font-semibold text-ink mb-1">Modo do sistema</p>
      <p className="text-xs text-inkFaint mb-3">O modo noturno combina com a paleta escolhida.</p>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 mb-5" role="radiogroup" aria-label="Modo do sistema">
        {MODOS.map(({ id, rotulo, ajuda, Icone }) => {
          const ativo = modo === id;
          return (
            <button key={id} type="button" role="radio" aria-checked={ativo} onClick={() => setModo(id)}
              className="rounded-xl bg-white p-3 text-left min-w-0 transition-shadow"
              style={{ border: `2px solid ${ativo ? "var(--primary-mid)" : "var(--line)"}`, boxShadow: ativo ? "0 0 0 3px var(--primary-soft)" : "none" }}>
              <Icone size={18} className="text-inkSoft mb-1.5" />
              <span className="block text-[13px] font-semibold text-ink leading-tight whitespace-nowrap">{rotulo}</span>
              <span className="block text-[11px] text-inkFaint leading-snug mt-0.5">{ajuda}</span>
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 mb-5">
        {PALETTES.map((p) => {
          const ativa = escolhida === p.id;
          const pvars = varsForMode(p.id, null, null, escuro);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setEscolhida(p.id)}
              className="text-left rounded-xl p-2 sm:p-2.5 bg-white transition-shadow min-w-0 overflow-hidden"
              style={cardStyle(ativa, pvars)}
              aria-pressed={ativa}
            >
              <MiniPrevia vars={pvars} />
              <span className="flex items-center gap-1.5 mt-2 px-0.5 min-w-0">
                <span className="flex -space-x-1 shrink-0">
                  {[pvars["--primary"], pvars["--primary-mid"], pvars["--accent-light"]].map((c) => (
                    <span key={c} className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-white" style={{ background: c }} />
                  ))}
                </span>
                <span className="text-[12px] sm:text-[13px] font-semibold text-ink leading-tight">{p.nome}</span>
                {aplicada === p.id && <Check size={13} className="text-primary shrink-0" />}
              </span>
              <span className="block text-[11px] leading-snug text-inkFaint px-0.5 mt-0.5">{p.descricao}</span>
            </button>
          );
        })}

        {/* paleta criada pelo usuário */}
        <button
          type="button"
          onClick={() => setEscolhida("personalizada")}
          className="text-left rounded-xl p-2 sm:p-2.5 bg-white transition-shadow min-w-0 overflow-hidden"
          style={cardStyle(escolhida === "personalizada", varsPersonalizada)}
          aria-pressed={escolhida === "personalizada"}
        >
          <MiniPrevia vars={varsPersonalizada} />
          <span className="flex items-center gap-1.5 mt-2 px-0.5 min-w-0">
            <span className="flex -space-x-1 shrink-0">
              {[cores.primary, cores.accent, cores.background].map((c) => (
                <span key={c} className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-white" style={{ background: c }} />
              ))}
            </span>
            <span className="text-[12px] sm:text-[13px] font-semibold text-ink leading-tight">Personalizada</span>
            {aplicada === "personalizada" && <Check size={13} className="text-primary shrink-0" />}
          </span>
          <span className="block text-[11px] leading-snug text-inkFaint px-0.5 mt-0.5">Você cria as suas cores</span>
        </button>
      </div>

      {escolhida === "personalizada" && (
        <div className="mb-5 rounded-xl border border-line bg-white p-3.5 sm:p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink mb-1">
            <Palette size={15} className="text-inkSoft shrink-0" /> Crie a sua paleta
          </p>
          <p className="text-xs text-inkFaint mb-3.5">Escolha as três cores e veja a prévia ao vivo.</p>

          <div className="grid gap-2.5 sm:grid-cols-3 mb-4">
            {CAMPOS.map(({ key, rotulo, ajuda }) => (
              <label key={key} className="flex sm:flex-col items-center sm:items-start gap-3 rounded-lg border border-line p-3 min-w-0 cursor-pointer">
                <input
                  type="color"
                  value={cores[key]}
                  onChange={(e) => setCores((c) => ({ ...c, [key]: e.target.value }))}
                  className="w-11 h-11 rounded-lg cursor-pointer shrink-0"
                  style={{ border: "1px solid var(--line)", padding: 2, background: "#fff" }}
                  aria-label={rotulo}
                />
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-ink leading-tight">{rotulo}</span>
                  <span className="block text-[11px] text-inkFaint leading-snug mt-0.5">{ajuda}</span>
                  <span className="block text-[11px] font-mono text-inkSoft uppercase mt-1">{cores[key]}</span>
                </span>
              </label>
            ))}
          </div>

          {/* prévia ao vivo */}
          <div className="rounded-xl p-3.5 overflow-hidden" style={{ background: varsPersonalizada["--bg"], border: `1px solid ${varsPersonalizada["--line"]}` }}>
            <div className="flex items-center gap-2 mb-3 min-w-0">
              <span className="w-6 h-6 rounded-full shrink-0" style={{ background: varsPersonalizada["--primary-soft"] }} />
              <span className="text-sm font-semibold truncate" style={{ color: varsPersonalizada["--ink"] }}>Prévia do sistema</span>
              <span className="ml-auto text-[10px] leading-none font-semibold rounded-full px-2 py-1.5 whitespace-nowrap shrink-0" style={{ background: varsPersonalizada["--accent-soft-2"], color: varsPersonalizada["--accent-dark"] }}>
                Destaque
              </span>
            </div>
            <div className="rounded-lg p-3 mb-3" style={{ background: varsPersonalizada["--card"] ?? "#fff", border: `1px solid ${varsPersonalizada["--line"]}` }}>
              <p className="text-[13px] font-semibold leading-tight" style={{ color: varsPersonalizada["--ink"] }}>Card do sistema</p>
              <p className="text-xs leading-snug mt-0.5" style={{ color: varsPersonalizada["--ink-soft"] }}>Texto de apoio na sua paleta.</p>
            </div>
            <span className="inline-block text-xs font-semibold text-white rounded-lg px-4 py-2" style={{ background: varsPersonalizada["--primary-mid"] }}>
              Botão principal
            </span>
          </div>
        </div>
      )}

      {erro && <p className="text-sm text-attention mb-3">{erro}</p>}

      <div className="flex items-center justify-end gap-3">
        {salvo && (
          <span className="flex items-center gap-1.5 text-xs text-primary">
            <Check size={13} /> Aparência aplicada
          </span>
        )}
        <button
          type="button"
          onClick={aplicar}
          disabled={salvando || !mudou}
          className="rounded-lg px-5 py-2.5 text-sm font-medium text-white bg-primary disabled:opacity-50 whitespace-nowrap"
        >
          {salvando ? "Aplicando..." : mudou ? "Aplicar aparência" : "Aparência atual"}
        </button>
      </div>
      <p className="text-xs text-inkFaint mt-3">
        A escolha fica salva na sua conta e vale em todos os aparelhos. Relatórios e portal da família mantêm a cor da sua marca.
      </p>
    </div>
  );
}
