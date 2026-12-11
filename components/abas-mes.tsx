"use client";

import { ReactNode, useState } from "react";

export type AbaMes = {
  chave: string;
  rotulo: string;
  total: number;
  conteudo: ReactNode;
};

export function AbasMes({ abas, chaveAtual }: { abas: AbaMes[]; chaveAtual: string }) {
  const [ativa, setAtiva] = useState<string | undefined>(
    abas.some((a) => a.chave === chaveAtual) ? chaveAtual : abas[0]?.chave,
  );
  const aba = abas.find((a) => a.chave === ativa);

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        className="flex items-center gap-2 mb-5 overflow-x-auto pb-1"
        style={{ scrollbarWidth: "none" }}
      >
        {abas.map((a) => {
          const selecionada = a.chave === ativa;
          const eAtual = a.chave === chaveAtual;
          return (
            <button
              key={a.chave}
              role="tab"
              aria-selected={selecionada}
              onClick={() => setAtiva(a.chave)}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full shrink-0 whitespace-nowrap transition-colors box-shadow-card"
              style={{
                background: selecionada ? "var(--primary-mid)" : "#fff",
                color: selecionada ? "#fff" : "var(--ink-soft)",
                border: `1px solid ${selecionada ? "var(--primary-mid)" : "var(--line)"}`,
              }}
            >
              {eAtual && (
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: selecionada ? "#fff" : "var(--primary)" }}
                />
              )}
              {a.rotulo}
              <span
                className="text-[10px] px-1.5 rounded-full"
                style={{
                  background: selecionada ? "rgba(255,255,255,0.2)" : "#F1EEE4",
                  color: selecionada ? "#fff" : "var(--ink-faint)",
                }}
              >
                {a.total}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel">{aba?.conteudo}</div>
    </div>
  );
}