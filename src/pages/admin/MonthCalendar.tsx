import { useEffect, useRef, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import type { CalendarDay } from "../../api/calendar";
import { addDaysToDate, dayAndMonth, monthOf, monthWeeks, weekOf, weekdayName, weekdayOf } from "../../lib/format";

export type DaysByDate = Record<string, CalendarDay | undefined>;

const WEEKDAY_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const WEEKDAY_LETTER = ["D", "S", "T", "Q", "Q", "S", "S"];

// Texto curto do bloqueio do dia: "dia todo", "16:00–18:00" ou "2 bloqueios"
function blockText(day: CalendarDay) {
  if (day.blocks.length === 0) return null;
  if (day.blocks.some((b) => b.full)) return "dia todo";
  if (day.blocks.length > 1) return `${day.blocks.length} bloqueios`;
  const b = day.blocks[0];
  // "16:00" → "16h" (cabe na célula); "16:30" continua "16:30"
  const short = (t: string) => (t.endsWith(":00") ? `${Number(t.slice(0, 2))}h` : t);
  return `${short(b.from)}–${b.to === "24:00" ? "fim do dia" : short(b.to)}`;
}

// O que o leitor de tela fala em cada dia: "Quarta, 16 de dezembro, hoje, 3 confirmadas, 1 pendente"
function describe(date: string, day: CalendarDay | undefined, today: string) {
  const parts = [`${weekdayName(weekdayOf(date))}, ${dayAndMonth(date)}`];
  if (date === today) parts.push("hoje");
  if (day) {
    if (!day.open && day.confirmed + day.pending === 0) parts.push("fechado");
    if (day.confirmed) parts.push(`${day.confirmed} ${day.confirmed === 1 ? "confirmada" : "confirmadas"}`);
    if (day.pending) parts.push(`${day.pending} ${day.pending === 1 ? "pendente" : "pendentes"}`);
    const block = blockText(day);
    if (block) parts.push(`bloqueio: ${block}`);
  }
  return parts.join(", ");
}

// Pontinhos: cheio = confirmada, vazado = pendente (até 4, ou 3 + cadeado; depois "+")
export function DayDots({ day }: { day: CalendarDay | undefined }) {
  if (!day) return null;
  const dots = [...Array(day.confirmed).fill("c"), ...Array(day.pending).fill("p")];
  return (
    <span aria-hidden="true" className="flex h-2 items-center justify-center gap-0.5">
      {dots.slice(0, day.blocks.length > 0 ? 3 : 4).map((kind, i) => (
        <span
          key={i}
          className={`size-1.5 rounded-full ${kind === "c" ? "bg-current" : "border border-current"}`}
        />
      ))}
      {dots.length > (day.blocks.length > 0 ? 3 : 4) && <span className="text-[0.625rem] leading-none font-bold">+</span>}
      {day.blocks.length > 0 && <Lock className="ml-0.5 size-2.5" />}
    </span>
  );
}

type MonthProps = {
  month: string; // "2026-12"
  days: DaysByDate;
  selected: string;
  today: string;
  compact?: boolean; // celular: só número e pontinhos
  canGo: (date: string) => boolean; // limite da agenda (1 ano para cada lado)
  onSelect: (date: string) => void;
};

// Grade do mês, de domingo a sábado. Setas do teclado andam entre os dias.
export function MonthCalendar({ month, days, selected, today, compact = false, canGo, onSelect }: MonthProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  // Dia para onde o foco vai. Segurando a seta, as teclas chegam antes de a tela
  // atualizar: cada uma anda a partir deste dia, e não do botão ainda focado.
  const focusTarget = useRef<string | null>(null);

  useEffect(() => {
    if (focusTarget.current !== selected) return;
    focusTarget.current = null;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${selected}"]`)?.focus();
  }, [selected, month]);

  function handleKey(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const focused = (event.target as HTMLElement).closest<HTMLElement>("[data-date]")?.dataset.date;
    if (!step || !focused) return;
    event.preventDefault();
    const next = addDaysToDate(focusTarget.current ?? focused, step);
    if (!canGo(next)) return;
    focusTarget.current = next;
    onSelect(next);
  }

  // O dia escolhido é o único "tabulável"; se ele é de outro mês, o dia 1
  const tabbable = monthOf(selected) === month ? selected : `${month}-01`;

  return (
    <div ref={gridRef} onKeyDown={handleKey}>
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 pb-1 text-center text-xs font-semibold text-muted">
        {(compact ? WEEKDAY_LETTER : WEEKDAY_SHORT).map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>

      <div className="grid gap-1">
        {monthWeeks(month).map((week) => (
          <div key={week[0]} className="grid grid-cols-7 gap-1">
            {week.map((date) => {
              if (monthOf(date) !== month) return <span key={date} />; // dia de outro mês: vazio
              const day = days[date];
              const isSelected = date === selected;
              const isToday = date === today;
              const closed = day && !day.open && day.confirmed + day.pending === 0;
              const past = date < today;
              const block = day ? blockText(day) : null;

              return (
                <button
                  key={date}
                  type="button"
                  data-date={date}
                  tabIndex={date === tabbable ? 0 : -1}
                  aria-label={describe(date, day, today)}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  onClick={() => onSelect(date)}
                  className={`relative rounded-xl border text-left transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary
                    ${compact ? "flex min-h-12 flex-col items-center justify-center gap-1" : "flex min-h-24 flex-col gap-1 p-2"}
                    ${isSelected ? "border-primary bg-tint" : "border-line bg-surface hover:border-primary"}
                    ${closed ? "bg-hatch" : ""} ${past && !isSelected ? "opacity-55" : ""}`}
                >
                  <span
                    className={`flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums
                      ${isToday ? "bg-primary text-white" : "text-ink"}`}
                  >
                    {Number(date.slice(8, 10))}
                  </span>

                  {compact ? (
                    <span className="text-primary">
                      <DayDots day={day} />
                    </span>
                  ) : (
                    <span aria-hidden="true" className="flex flex-col gap-0.5 text-xs leading-tight">
                      {closed && <span className="text-muted">fechado</span>}
                      {!!day?.confirmed && (
                        <span className="flex items-center gap-1 font-semibold whitespace-nowrap text-ink">
                          <span className="size-2 shrink-0 rounded-full bg-primary" />
                          {day.confirmed}
                          <span className="hidden 2xl:inline">{day.confirmed === 1 ? "confirmada" : "confirmadas"}</span>
                        </span>
                      )}
                      {!!day?.pending && (
                        <span className="flex items-center gap-1 font-semibold whitespace-nowrap text-primary">
                          <span className="size-2 shrink-0 rounded-full border-[1.5px] border-primary" />
                          {day.pending}
                          <span className="hidden 2xl:inline">{day.pending === 1 ? "pendente" : "pendentes"}</span>
                        </span>
                      )}
                      {block && (
                        <span className="flex items-center gap-1 text-muted">
                          <Lock className="size-3 shrink-0" />
                          <span className="truncate">{block}</span>
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// Legenda (só no mês completo do computador)
export function CalendarLegend() {
  return (
    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-primary" /> confirmadas
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2 rounded-full border-[1.5px] border-primary" /> pendentes
      </span>
      <span className="flex items-center gap-1.5">
        <Lock className="size-3" aria-hidden="true" /> bloqueio
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-3 rounded-sm border border-line bg-hatch" /> fechado
      </span>
    </p>
  );
}

type WeekProps = {
  selected: string;
  today: string;
  days: DaysByDate;
  canGo: (date: string) => boolean;
  onSelect: (date: string) => void;
};

// Celular: os 7 dias da semana do dia escolhido, com pontinhos. ‹ › troca a semana.
export function WeekStrip({ selected, today, days, canGo, onSelect }: WeekProps) {
  const week = weekOf(selected);
  const prev = addDaysToDate(selected, -7);
  const next = addDaysToDate(selected, 7);
  const arrow =
    "flex w-8 shrink-0 items-center justify-center rounded-lg text-ink transition hover:bg-tint disabled:opacity-30";

  return (
    <div className="flex items-stretch gap-1">
      <button type="button" aria-label="Semana anterior" disabled={!canGo(prev)} onClick={() => onSelect(prev)} className={arrow}>
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>

      <div className="grid flex-1 grid-cols-7 gap-1">
        {week.map((date) => {
          const isSelected = date === selected;
          const isToday = date === today;
          const day = days[date];
          const closed = day && !day.open && day.confirmed + day.pending === 0;
          return (
            <button
              key={date}
              type="button"
              disabled={!canGo(date)}
              aria-label={describe(date, day, today)}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              onClick={() => onSelect(date)}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border transition
                ${isSelected ? "border-primary bg-primary text-white" : `border-line bg-surface hover:border-primary ${isToday ? "text-primary" : "text-ink"}`}
                ${closed && !isSelected ? "bg-hatch" : ""}`}
            >
              <span className={`text-[0.6875rem] font-semibold ${isSelected ? "text-white/80" : "text-muted"}`}>
                {WEEKDAY_LETTER[weekdayOf(date)]}
              </span>
              <span className={`text-base leading-none font-semibold tabular-nums ${isToday && !isSelected ? "underline underline-offset-4" : ""}`}>
                {Number(date.slice(8, 10))}
              </span>
              <span className={isSelected ? "text-white" : "text-primary"}>
                <DayDots day={day} />
              </span>
            </button>
          );
        })}
      </div>

      <button type="button" aria-label="Próxima semana" disabled={!canGo(next)} onClick={() => onSelect(next)} className={arrow}>
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
