// Formata como dinheiro brasileiro: 35 → "R$ 35,00"
const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const TIME_ZONE = "America/Sao_Paulo";

const longDate = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
});

const shortTime = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});

const WEEKDAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

export function formatPrice(value: string | number) {
  return currency.format(Number(value));
}

// Minutos em texto: 40 → "40 min", 60 → "1h", 90 → "1h30"
export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h${String(rest).padStart(2, "0")}`;
}

// "2026-10-21T17:00:00.000Z" → "Quarta-feira, 21 de outubro"
export function formatLongDate(iso: string) {
  const text = longDate.format(new Date(iso));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "2026-10-21T17:00:00.000Z" → "14:00"
export function formatTime(iso: string) {
  return shortTime.format(new Date(iso));
}

// 3 → "Quarta"
export function weekdayName(weekday: number) {
  return WEEKDAYS[weekday] ?? "";
}

// "2026-10-21" → "21/10"
export function shortDate(date: string) {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

// "2026-10-21" → "Quarta, 21/10"
export function formatSlotDate(date: string) {
  // Meio-dia em UTC: o dia da semana não muda em nenhum fuso do Brasil
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return `${weekdayName(weekday)}, ${shortDate(date)}`;
}

const dateInBrazil = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// Instante → dia em Brasília: "2026-10-22T16:00:00Z" → "2026-10-22"
export function localDateOf(instant: string | Date) {
  const parts = dateInBrazil.formatToParts(new Date(instant));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

// Hoje em Brasília → "2026-10-21" (mesmo que o celular esteja em outro fuso)
export function todayInBrazil() {
  return localDateOf(new Date());
}

// "2026-10-21" + 1 → "2026-10-22" (cuida da virada de mês e de ano)
export function addDaysToDate(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- Mês (calendário do painel) ----------

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

// "2026-12-16" → 3 (0 = domingo)
export function weekdayOf(date: string) {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

// "2026-12-16" → "2026-12"
export const monthOf = (date: string) => date.slice(0, 7);

// "2026-12" + 1 → "2027-01"
export function addMonths(month: string, n: number) {
  const d = new Date(`${month}-01T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}

// "2026-12" → "Dezembro de 2026"
export function monthTitle(month: string) {
  return `${MONTHS[Number(month.slice(5, 7)) - 1]} de ${month.slice(0, 4)}`;
}

// "2026-12" → "Dezembro"
export const monthName = (month: string) => MONTHS[Number(month.slice(5, 7)) - 1];

// "2026-12-16" → "16 de dezembro"
export function dayAndMonth(date: string) {
  return `${Number(date.slice(8, 10))} de ${monthName(date).toLowerCase()}`;
}

// Semanas do mês (domingo a sábado), com os dias de fora do mês para completar
export function monthWeeks(month: string): string[][] {
  const first = `${month}-01`;
  let day = addDaysToDate(first, -weekdayOf(first)); // volta até o domingo
  const weeks: string[][] = [];
  while (weeks.length === 0 || monthOf(day) === month) {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(day);
      day = addDaysToDate(day, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

// Os 7 dias (domingo a sábado) da semana do dia
export function weekOf(date: string): string[] {
  const sunday = addDaysToDate(date, -weekdayOf(date));
  return Array.from({ length: 7 }, (_, i) => addDaysToDate(sunday, i));
}
