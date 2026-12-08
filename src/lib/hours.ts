import type { WorkingHours } from "../api/business";
import { TIME_ZONE, addDaysToDate, localDateOf, shortDate, weekdayName } from "./format";

// 540 → "09:00"
export function minutesToTime(minutes: number) {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

// Agora em Brasília: dia da semana e minutos desde a meia-noite
export function nowInBrazil(date = new Date()) {
  const parts = clock.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    weekday: WEEKDAY_INDEX[get("weekday")] ?? 0,
    minute: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export type OpenStatus = { open: boolean; text: string };

// Quantos dias entre duas datas "AAAA-MM-DD"
function daysBetween(from: string, to: string) {
  return Math.round(
    (Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000,
  );
}

// "abre às 13:00", "abre amanhã às 09:00", "abre segunda às 09:00", "abre dia 05/01 às 09:00"
function opensText(daysAhead: number, weekday: number, date: string, minute: number) {
  const time = minutesToTime(minute);
  if (daysAhead === 0) return `abre às ${time}`;
  if (daysAhead === 1) return `abre amanhã às ${time}`;
  if (daysAhead < 7) return `abre ${weekdayName(weekday).toLowerCase()} às ${time}`;
  return `abre dia ${shortDate(date)} às ${time}`;
}

// "Aberto agora · até 18:00" ou "Fechado · abre amanhã às 09:00"
// closedUntil: fim do bloqueio (férias, folga) valendo agora, se houver
export function openStatus(
  hours: WorkingHours[],
  closedUntil: string | null,
  date = new Date(),
): OpenStatus {
  const blocksOf = (weekday: number) =>
    hours.filter((h) => h.weekday === weekday).sort((a, b) => a.startMinute - b.startMinute);

  const now = nowInBrazil(date);
  if (!closedUntil) {
    const current = blocksOf(now.weekday).find(
      (h) => h.startMinute <= now.minute && now.minute < h.endMinute,
    );
    if (current) {
      return { open: true, text: `Aberto agora · até ${minutesToTime(current.endMinute)}` };
    }
  }

  // Procura a próxima abertura a partir de agora, ou do fim do bloqueio
  const from = closedUntil ? new Date(closedUntil) : date;
  const start = nowInBrazil(from);
  const startDate = localDateOf(from);
  const offset = daysBetween(localDateOf(date), startDate); // bloqueio pode acabar daqui a dias

  // No dia em que a busca começa: dentro de um turno (bloqueio acabou no meio
  // dele, reabre na hora) ou um turno mais tarde (ex.: depois do almoço)
  const sameDay = blocksOf(start.weekday).find((h) => h.endMinute > start.minute);
  if (sameDay) {
    const minute = Math.max(sameDay.startMinute, start.minute);
    return {
      open: false,
      text: `Fechado · ${opensText(offset, start.weekday, startDate, minute)}`,
    };
  }

  for (let ahead = 1; ahead <= 7; ahead++) {
    const weekday = (start.weekday + ahead) % 7;
    const first = blocksOf(weekday)[0];
    if (first) {
      const day = addDaysToDate(startDate, ahead);
      return {
        open: false,
        text: `Fechado · ${opensText(offset + ahead, weekday, day, first.startMinute)}`,
      };
    }
  }
  return { open: false, text: "Fechado" };
}

export type WeekRow = { label: string; text: string; weekdays: number[] };

// Semana agrupada, começando na segunda (como se lê no Brasil):
// "Segunda a sexta: 09:00–12:00 · 13:00–18:00", "Sábado: ...", "Domingo: Fechado"
export function weekSchedule(hours: WorkingHours[]): WeekRow[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const textOf = (weekday: number) => {
    const blocks = hours
      .filter((h) => h.weekday === weekday)
      .sort((a, b) => a.startMinute - b.startMinute);
    if (blocks.length === 0) return "Fechado";
    return blocks
      .map((h) => `${minutesToTime(h.startMinute)}–${minutesToTime(h.endMinute)}`)
      .join(" · ");
  };

  const rows: WeekRow[] = [];
  for (const weekday of order) {
    const text = textOf(weekday);
    const last = rows.at(-1);
    // Dias seguidos com o mesmo horário viram uma linha só
    if (last && last.text === text) last.weekdays.push(weekday);
    else rows.push({ label: "", text, weekdays: [weekday] });
  }

  for (const row of rows) {
    const first = weekdayName(row.weekdays[0]);
    const lastDay = weekdayName(row.weekdays.at(-1)!).toLowerCase();
    row.label =
      row.weekdays.length === 1
        ? first
        : row.weekdays.length === 2
          ? `${first} e ${lastDay}`
          : `${first} a ${lastDay}`;
  }
  return rows;
}
