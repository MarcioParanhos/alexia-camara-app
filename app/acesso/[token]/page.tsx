import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { C } from "@/lib/design-tokens";
import { Avatar } from "@/components/avatar";
import { RelatorioDocumento, type ReportSnapshot } from "@/components/relatorio-documento";
import { HistoricoClinico } from "@/components/historico-clinico";
import { Sparkles, Calendar, Activity, TrendingUp, Star, Footprints } from "lucide-react";
import { mesAtual, intervaloDoMes, rotuloMesLongo } from "@/lib/meses";

export const dynamic = "force-dynamic";

export default async function AcessoPublicoPage({ params }: { params: { token: string } }) {
  const link = await prisma.accessLink.findUnique({ where: { token: params.token } });

  if (!link || link.revoked || link.expiresAt < new Date()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: C.surface }}>
        <div className="text-center max-w-sm">
          <h1 className="text-xl font-display font-semibold text-ink mb-2">Link indisponível</h1>
          <p className="text-sm text-inkSoft">
            Este link expirou ou foi desativado. Peça à Alexia Câmara para gerar um novo.
          </p>
        </div>
      </div>
    );
  }

  // Registra o acesso (não bloqueia a renderização se falhar)
  prisma.accessLink.update({ where: { id: link.id }, data: { lastAccessAt: new Date() } }).catch(() => {});

  // Link de um RELATÓRIO específico — mostra o documento, não a trilha geral
  if (link.reportId) {
    const report = await prisma.report.findUnique({ where: { id: link.reportId } });
    if (!report) notFound();

    const snapshot = report.snapshot as unknown as ReportSnapshot;

    return (
      <div className="min-h-screen py-8 sm:py-10 px-3 sm:px-6" style={{ background: C.surfaceAlt }}>
        <p className="text-center text-xs uppercase tracking-[0.18em] mb-6 text-inkFaint">
          Relatório compartilhado — acesso somente leitura, expira em {formatarData(link.expiresAt)}
        </p>
        <RelatorioDocumento snapshot={snapshot} criadoEm={report.createdAt} />
      </div>
    );
  }

  // Link geral da trilha: só o mês vigente, filtrado no banco
  const chaveAtual = mesAtual();
  const { inicio, fim } = intervaloDoMes(chaveAtual);

  const paciente = await prisma.patient.findUnique({
    where: { id: link.patientId },
    include: {
      evolutions: {
        where: { sessionDate: { gte: inicio, lt: fim } },
        orderBy: { sessionDate: "desc" },
      },
      phases: { orderBy: { order: "asc" } },
      professional: { select: { clinicName: true, brandColor: true } },
      _count: { select: { evolutions: true } },
    },
  });

  if (!paciente) notFound();

  const totalPrevisto = paciente.phases.reduce((s, f) => s + f.plannedSessions, 0);
  const totalRegistrado = paciente._count.evolutions;
  const adesao =
    totalPrevisto > 0 ? Math.min(100, Math.round((totalRegistrado / totalPrevisto) * 100)) : null;
  const sessoesNoMes = paciente.evolutions.length;
  const ultimaDor = paciente.evolutions[0]?.painLevel ?? null;
  const marcos = paciente.evolutions.filter((e) => e.highlighted);
  const nomeMes = rotuloMesLongo(chaveAtual);
  const brandColor = paciente.professional.brandColor || C.primary;
  const diasTratamento = paciente.startDate
    ? Math.max(0, Math.floor((Date.now() - new Date(paciente.startDate).getTime()) / 86400000))
    : null;

  return (
    <div className="min-h-screen" style={{ background: C.surface }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="flex items-center justify-between mb-7">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] mb-1 text-inkFaint">
              Acompanhamento — acesso somente leitura
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink">
              Como {paciente.name.split(" ")[0]} está indo
            </h1>
          </div>
          <Avatar nome={paciente.name} size={44} />
        </div>

        {/* Hero — trilha percorrida até aqui */}
        <div
          className="relative rounded-2xl p-6 sm:p-9 mb-7 text-white overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${C.primaryDark}, ${brandColor})` }}
        >
          <svg
            aria-hidden
            className="absolute -right-8 -bottom-10 opacity-[0.14] pointer-events-none"
            width="240"
            height="160"
            viewBox="0 0 200 140"
          >
            <path
              d="M4 130 C 40 100, 20 70, 55 55 S 100 20, 130 30 S 175 60, 196 20"
              stroke="white"
              strokeWidth="3"
              strokeDasharray="1 14"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          <p className="text-xs uppercase tracking-wide text-white/70 mb-2">
            {paciente.professional.clinicName || "Fisioterapia"}
          </p>
          <p className="text-lg sm:text-xl leading-relaxed max-w-2xl font-display font-medium mb-4">
            {totalRegistrado === 0
              ? "O tratamento ainda está começando — em breve os primeiros registros aparecem aqui."
              : sessoesNoMes === 0
              ? `Ainda não há sessões registradas em ${nomeMes}. Assim que houver, elas aparecem aqui.`
              : `${sessoesNoMes} ${sessoesNoMes === 1 ? "sessão registrada" : "sessões registradas"} em ${nomeMes}, com acompanhamento contínuo da evolução.`}
          </p>

          {diasTratamento !== null && (
            <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm">
              <Footprints size={13} />
              {diasTratamento === 0 ? "Começou hoje" : `${diasTratamento} dias de trilha percorrida`}
            </span>
          )}
        </div>

        {/* Resumo em três paradas, conectadas por uma linha */}
        <div className="relative grid sm:grid-cols-3 gap-4 mb-9">
          <span
            aria-hidden
            className="hidden sm:block absolute top-[27px] left-[16.6%] right-[16.6%] h-px"
            style={{ background: "var(--primary-soft-2)" }}
          />
          {[
            { label: "Sessões neste mês", valor: String(sessoesNoMes), icon: Calendar },
            { label: "Nível de dor mais recente", valor: ultimaDor !== null ? `${ultimaDor}/10` : "—", icon: Activity },
            { label: "Progresso do plano", valor: adesao !== null ? `${adesao}%` : "—", icon: TrendingUp },
          ].map((s, i) => (
            <div key={i} className="relative rounded-xl p-5 bg-white border border-line">
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center mb-3"
                style={{ background: `${brandColor}1A` }}
              >
                <s.icon size={16} style={{ color: brandColor }} />
              </span>
              <p className="text-2xl font-display font-semibold text-ink">{s.valor}</p>
              <p className="text-xs mt-1 text-inkFaint">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Marcos do mês */}
        {marcos.length > 0 && (
          <div className="mb-9">
            <p className="text-xs uppercase tracking-[0.18em] mb-4 text-inkFaint flex items-center gap-1.5">
              <Sparkles size={12} /> Marcos recentes
            </p>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 -mx-1 px-1 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible sm:pb-0 sm:mx-0 sm:px-0">
              {marcos.slice(0, 6).map((m) => (
                <div
                  key={m.id}
                  className="snap-start shrink-0 w-[250px] sm:w-auto rounded-xl p-4 border"
                  style={{ background: "#FBF3E1", borderColor: "#EEDBA6" }}
                >
                  <div className="flex items-center gap-1.5 mb-2 text-[11px] font-mono" style={{ color: "var(--accent-dark)" }}>
                    <Star size={11} fill="var(--accent-light)" color="var(--accent-light)" /> {formatarDataCurta(m.sessionDate)}
                  </div>
                  <p className="text-sm leading-relaxed text-inkSoft line-clamp-4">{m.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs uppercase tracking-[0.18em] mb-4 text-inkFaint">Linha do tempo · {nomeMes}</p>

        <HistoricoClinico historico={paciente.clinicalHistory} abertoPorPadrao />

        {paciente.evolutions.length === 0 ? (
          <div className="rounded-xl p-8 text-center bg-white border border-dashed border-line">
            <Footprints size={20} className="mx-auto mb-3 text-inkFaint" />
            <p className="text-sm text-inkFaint">Ainda não há registros em {nomeMes}.</p>
          </div>
        ) : (
          <div>
            {paciente.evolutions.map((ev, i) => {
              const ultimo = i === paciente.evolutions.length - 1;
              return (
                <div key={ev.id} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    {ev.highlighted ? (
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        style={{ background: "var(--accent-soft-3)" }}
                      >
                        <Star size={11} fill="var(--accent-light)" color="var(--accent-light)" />
                      </span>
                    ) : (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 my-[6px]"
                        style={{ background: i === 0 ? brandColor : "var(--primary-soft)" }}
                      />
                    )}
                    {!ultimo && <span className="w-px flex-1 my-1" style={{ background: "var(--primary-soft-2)" }} />}
                  </div>

                  <div className={`flex-1 min-w-0 ${ultimo ? "pb-0" : "pb-5"}`}>
                    <div className="rounded-xl p-4 bg-white border border-line">
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <p className="text-sm font-medium text-ink truncate">{ev.title}</p>
                        <span className="text-[11px] font-mono text-inkFaint shrink-0">
                          {formatarDataCurta(ev.sessionDate)}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-inkSoft">{ev.note}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-center text-[11px] mt-10 text-inkFaint">
          Acesso somente leitura fornecido por {paciente.professional.clinicName || "Alexia Câmara"}.
        </p>
      </div>
    </div>
  );
}

function formatarDataCurta(data: Date) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" }).format(
    new Date(data),
  );
}

function formatarData(data: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(data));
}