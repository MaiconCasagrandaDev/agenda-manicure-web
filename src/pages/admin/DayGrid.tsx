import type { Ref } from "react";
import { Check, Lock } from "lucide-react";
import type { AdminAppointment } from "../../api/adminAppointments";
import { formatTime } from "../../lib/format";
import { minutesToTime } from "../../lib/hours";
import { PX_PER_MINUTE, appointmentSpan, type DayLayout, type Span } from "../../lib/dayGrid";

type Props = {
  label: string; // "Quarta, 16/12": nome da grade para o leitor de tela
  layout: DayLayout & { range: Span };
  appointments: AdminAppointment[];
  nowMinute: number | null; // só quando o dia é hoje
  onSelect: (a: AdminAppointment) => void;
  nowRef?: Ref<HTMLDivElement>; // para rolar até a linha "agora"
};

const STATUS_TEXT = { PENDING: "pendente", CONFIRMED: "confirmado", DONE: "atendido", CANCELED: "cancelado" };

// Estilo de cada status. Além da cor, muda a BORDA (cheia, tracejada) e há texto:
// quem não distingue bem as cores entende do mesmo jeito.
const STATUS_STYLE = {
  CONFIRMED: "border-l-4 border-primary bg-tint",
  PENDING: "border-2 border-dashed border-primary bg-surface",
  DONE: "border-l-4 border-muted/40 bg-tint opacity-60",
  CANCELED: "",
};

// Grade do dia no padrão dos apps de agenda: horas à esquerda e cada
// atendimento com altura proporcional à duração.
export function DayGrid({ label, layout, appointments, nowMinute, onSelect, nowRef }: Props) {
  const { range } = layout;
  const top = (minute: number) => (minute - range.start) * PX_PER_MINUTE;
  const height = (span: Span) => (span.end - span.start) * PX_PER_MINUTE;

  const hourMarks: number[] = [];
  for (let m = range.start; m <= range.end; m += 30) hourMarks.push(m);

  return (
    <section aria-label={`Horários de ${label}`} className="flex pt-2 pb-4">
      {/* Coluna das horas (decorativa: cada atendimento já diz o próprio horário) */}
      <div aria-hidden="true" className="relative w-12 shrink-0" style={{ height: height(range) }}>
        {hourMarks
          .filter((m) => m % 60 === 0)
          .map((m) => (
            <span
              key={m}
              className="absolute right-2 -translate-y-1/2 text-xs text-muted tabular-nums"
              style={{ top: top(m) }}
            >
              {minutesToTime(m)}
            </span>
          ))}
      </div>

      <div className="relative flex-1 border-l border-line" style={{ height: height(range) }}>
        {/* Linhas: cheia na hora, tracejada na meia hora */}
        {hourMarks.map((m) => (
          <div
            key={m}
            aria-hidden="true"
            className={`absolute inset-x-0 border-t ${m % 60 === 0 ? "border-line" : "border-dashed border-line/70"}`}
            style={{ top: top(m) }}
          />
        ))}

        {/* Fora do expediente (almoço etc.) */}
        {layout.breaks.map((b) => (
          <div
            key={`break-${b.start}`}
            aria-hidden="true"
            className="absolute inset-x-0 flex items-center justify-center bg-hatch opacity-70"
            style={{ top: top(b.start), height: height(b) }}
          >
            {height(b) >= 28 && (
              <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted">fora do expediente</span>
            )}
          </div>
        ))}

        {/* Bloqueios */}
        {layout.blocks.map((b) => (
          <div
            key={`block-${b.id}`}
            className="absolute inset-x-1 overflow-hidden rounded-lg border border-line bg-surface bg-hatch"
            style={{ top: top(b.start), height: height(b) }}
          >
            <p className="m-1.5 inline-flex max-w-[calc(100%-0.75rem)] items-center gap-1.5 rounded-md bg-surface px-2 py-1 text-xs font-semibold text-ink">
              <Lock className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                Bloqueado{b.full ? " o dia todo" : ` ${b.from}–${b.to === "24:00" ? "fim do dia" : b.to}`}
                {b.reason && ` · ${b.reason}`}
              </span>
            </p>
          </div>
        ))}

        {/* Atendimentos */}
        {appointments.map((a) => {
          const span = appointmentSpan(a);
          const h = height(span);
          const services = a.items.map((i) => i.serviceName).join(", ");
          const time = `${formatTime(a.startsAt)}–${formatTime(a.endsAt)}`;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => onSelect(a)}
              aria-label={`${time}, ${a.customerName}, ${services}, ${STATUS_TEXT[a.status]}`}
              className={`absolute inset-x-1 overflow-hidden rounded-lg px-2.5 text-left transition hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${STATUS_STYLE[a.status]} ${h >= 56 ? "py-1.5" : "flex items-center"}`}
              style={{ top: top(span.start) + 1, height: h - 2 }}
            >
              <span className="flex items-center gap-1.5">
                {a.status === "DONE" && <Check className="size-3.5 shrink-0 text-muted" aria-hidden="true" />}
                <span className="truncate text-sm font-semibold text-ink">
                  {h < 56 && <span className="font-normal tabular-nums">{formatTime(a.startsAt)} </span>}
                  {a.customerName}
                </span>
                {a.status === "PENDING" && (
                  <span className="ml-auto shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[0.625rem] font-bold tracking-wide text-white uppercase">
                    Pendente
                  </span>
                )}
              </span>
              {h >= 56 && (
                <span className="block truncate text-xs text-muted">
                  <span className="tabular-nums">{time}</span> · {services}
                </span>
              )}
            </button>
          );
        })}

        {/* Linha "agora" (só hoje, dentro da grade) */}
        {nowMinute !== null && nowMinute >= range.start && nowMinute <= range.end && (
          <div
            ref={nowRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-danger"
            style={{ top: top(nowMinute) }}
          >
            <span className="absolute -top-1.25 -left-1.25 size-2 rounded-full bg-danger" />
          </div>
        )}
      </div>
    </section>
  );
}
