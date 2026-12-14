import type { AdminAppointment, DayBlock } from "../api/adminAppointments";
import type { WorkingHours } from "../api/business";
import { nowInBrazil } from "./hours";

// Contas da grade de horários do dia (função pura: sem tela, sem API).
// Tudo em "minutos desde a meia-noite" em Brasília: 540 = 09:00.

export const PX_PER_MINUTE = 1.6; // 30 min = 48px: cabe nome + serviço com folga para o dedo

export type Span = { start: number; end: number };

// "16:00" → 960 ("24:00" → 1440)
export const timeToMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

// Instante da API → minuto do dia em Brasília
export const minuteOf = (iso: string) => nowInBrazil(new Date(iso)).minute;

export function appointmentSpan(a: AdminAppointment): Span {
  const start = minuteOf(a.startsAt);
  const end = minuteOf(a.endsAt);
  return { start, end: end > start ? end : 24 * 60 };
}

export type DayLayout = {
  range: Span | null; // de que hora a que hora a grade vai (null: dia fechado e vazio)
  working: Span[]; // faixas do expediente
  breaks: Span[]; // dentro da grade, fora do expediente (almoço, antes de abrir...)
  blocks: (DayBlock & Span)[]; // bloqueios recortados à grade
};

export function layoutDay(params: {
  weekday: number;
  hours: WorkingHours[];
  appointments: AdminAppointment[];
  blocks: DayBlock[];
}): DayLayout {
  const working = params.hours
    .filter((h) => h.weekday === params.weekday)
    .map((h) => ({ start: h.startMinute, end: h.endMinute }))
    .sort((a, b) => a.start - b.start);

  // A grade cobre o expediente e qualquer atendimento fora dele, em horas cheias
  const spans = [...working, ...params.appointments.map(appointmentSpan)];
  if (spans.length === 0) return { range: null, working, breaks: [], blocks: [] };
  const range = {
    start: Math.floor(Math.min(...spans.map((s) => s.start)) / 60) * 60,
    end: Math.ceil(Math.max(...spans.map((s) => s.end)) / 60) * 60,
  };

  // Buracos entre as faixas do expediente (e antes/depois dele) dentro da grade
  const breaks: Span[] = [];
  let cursor = range.start;
  for (const w of working) {
    if (w.start > cursor) breaks.push({ start: cursor, end: w.start });
    cursor = Math.max(cursor, w.end);
  }
  if (cursor < range.end) breaks.push({ start: cursor, end: range.end });

  // Bloqueio de dia inteiro (00:00–24:00) aparece só no trecho da grade
  const blocks = params.blocks
    .map((b) => ({
      ...b,
      start: Math.max(timeToMinutes(b.from), range.start),
      end: Math.min(timeToMinutes(b.to), range.end),
    }))
    .filter((b) => b.end > b.start);

  return { range, working, breaks, blocks };
}
