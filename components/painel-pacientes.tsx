"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Calendar, ArrowRight } from "lucide-react";
import { Avatar } from "@/components/avatar";

export type PacienteResumo = {
  id: string;
  name: string;
  diagnosis: string | null;
  idade: number | null;
  adesao: number | null;
  ultima: Date | null;
};

const FILTROS = [
  { key: "todos", label: "Todos", labelCurto: "Todos" },
  { key: "dia", label: "Em dia", labelCurto: "Em dia" },
  { key: "atencao", label: "Atenção necessária", labelCurto: "Atenção" },
] as const;

function corStatus(adesao: number | null) {
  if (adesao === null) return "var(--line)";
  if (adesao >= 85) return "var(--primary-mid)";
  if (adesao >= 60) return "var(--accent-mid)";
  return "#A94A3D";
}

export function PainelPacientes({ pacientes }: { pacientes: PacienteResumo[] }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["key"]>("todos");

  const filtrados = useMemo(() => {
    return pacientes
      .filter((p) => p.name.toLowerCase().includes(busca.trim().toLowerCase()))
      .filter((p) => {
        if (filtro === "todos") return true;
        if (p.adesao === null) return false;
        return filtro === "dia" ? p.adesao >= 80 : p.adesao < 80;
      });
  }, [pacientes, busca, filtro]);

  const contagens = useMemo(
    () => ({
      todos: pacientes.length,
      dia: pacientes.filter((p) => p.adesao !== null && p.adesao >= 80).length,
      atencao: pacientes.filter((p) => p.adesao !== null && p.adesao < 80).length,
    }),
    [pacientes],
  );

  return (
    <div className="w-full min-w-0">
      <div className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 mb-4 box-shadow-card bg-white border border-line transition-colors focus-within:border-primary">
        <Search size={15} className="text-inkFaint shrink-0" />
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar paciente pelo nome..."
          className="bg-transparent outline-none w-full text-sm min-w-0"
        />
      </div>

      <div className="grid grid-cols-3 gap-2 mb-6 sm:flex sm:items-center sm:gap-2">
  {FILTROS.map((f) => (
    <button
      key={f.key}
      onClick={() => setFiltro(f.key)}
      className="flex items-center justify-center gap-1.5 text-xs px-2 sm:px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors box-shadow-card"
      style={{
        background: filtro === f.key ? "var(--primary)" : "#fff",
        color: filtro === f.key ? "#fff" : "var(--ink-soft)",
        border: `1px solid ${filtro === f.key ? "var(--primary)" : "var(--line)"}`,
      }}
    >
      <span className="truncate">
        <span className="sm:hidden">{f.labelCurto}</span>
        <span className="hidden sm:inline">{f.label}</span>
      </span>
      <span
        className="text-[10px] px-1.5 rounded-full shrink-0"
        style={{
          background: filtro === f.key ? "rgba(255,255,255,0.2)" : "#F1EEE4",
          color: filtro === f.key ? "#fff" : "var(--ink-faint)",
        }}
      >
        {contagens[f.key]}
      </span>
    </button>
  ))}
</div>

      {filtrados.length === 0 ? (
        <div className="rounded-xl p-10 text-center bg-white border border-dashed border-line box-shadow-card">
          <Search size={18} className="mx-auto mb-3 text-inkFaint" />
          <p className="text-sm text-inkFaint">
            {pacientes.length === 0 ? "Nenhum paciente cadastrado ainda." : "Nenhum paciente encontrado com esses filtros."}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4 w-full min-w-0">
          {filtrados.map((p) => {
            const cor = corStatus(p.adesao);
            const progresso = p.adesao ?? 0;
            const atencao = p.adesao !== null && p.adesao < 80;
            return (
              <Link
                key={p.id}
                href={`/dashboard/pacientes/${p.id}`}
                className="group relative text-left rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_36px_-16px_rgba(34,41,31,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 bg-white border block w-full min-w-0 overflow-hidden"
                style={{ borderColor: "var(--primary-soft-2)", ["--tw-ring-color" as string]: "var(--primary-mid)" }}
              >
                {/* faixa superior na cor do status, seguindo a paleta do usuário */}
                <span aria-hidden className="block h-1 w-full" style={{ background: `linear-gradient(90deg, ${cor}, var(--primary-soft))` }} />
                <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-[0.55] transition-opacity group-hover:opacity-90" style={{ background: "radial-gradient(circle, var(--primary-soft) 0%, transparent 68%)" }} />

                <div className="relative p-5">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="relative shrink-0 rounded-full p-[3px]"
                      style={{
                        background:
                          p.adesao === null
                            ? "var(--primary-soft-2)"
                            : `conic-gradient(${cor} ${progresso * 3.6}deg, var(--surface-alt) ${progresso * 3.6}deg)`,
                      }}
                    >
                      <div className="rounded-full bg-white p-[2px]">
                        <Avatar nome={p.name} size={48} />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-base leading-snug font-display font-semibold text-ink break-words">{p.name}</p>
                      <span className="mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: "var(--surface)", color: "var(--ink-soft)" }}>
                        {p.idade !== null ? `${p.idade} anos` : "Idade não informada"}
                      </span>
                    </div>

                    {atencao && (
                      <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full shrink-0 bg-attention-soft text-attention ring-1 ring-inset ring-attention/25">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-attention opacity-60" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-attention" />
                        </span>
                        Atenção
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-[13px] leading-relaxed line-clamp-2 text-inkSoft break-words min-h-[2.6em]">
                    {p.diagnosis || "Diagnóstico não informado"}
                  </p>

                  <div className="mt-4 rounded-xl px-3.5 py-3" style={{ background: "color-mix(in srgb, var(--surface) 55%, white)" }}>
                    <div className="flex items-end justify-between gap-3">
                      <span className="text-[11px] font-medium uppercase tracking-wide text-inkFaint">Adesão ao plano</span>
                      {p.adesao !== null ? (
                        <span className="text-xl leading-none font-display font-bold tabular-nums" style={{ color: cor }}>{p.adesao}%</span>
                      ) : (
                        <span className="text-xs font-medium text-inkFaint">Sem dados</span>
                      )}
                    </div>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-full" style={{ background: "var(--surface-alt)" }} role="progressbar" aria-valuenow={p.adesao ?? undefined} aria-valuemin={0} aria-valuemax={100} aria-label="Adesão ao plano">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progresso}%`, background: `linear-gradient(90deg, ${cor}, var(--primary))` }} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-inkFaint min-w-0">
                      <Calendar size={12} className="shrink-0" />
                      <span className="truncate">{p.ultima ? `Último registro em ${formatarData(p.ultima)}` : "Sem registros"}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-xs font-semibold transition-colors" style={{ color: "var(--primary-mid)" }}>
                      Abrir prontuário
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatarData(data: Date) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date(data));
}