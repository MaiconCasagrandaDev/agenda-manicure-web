import type { DayBlock } from "./adminAppointments";
import { toApiError } from "./errors";

const API_URL = import.meta.env.VITE_API_URL;

// Um dia no resumo do mês (sem nomes nem telefones: os detalhes vêm da rota do dia)
export type CalendarDay = {
  date: string; // "2026-12-16"
  open: boolean; // tem expediente nesse dia da semana
  confirmed: number; // confirmados + já atendidos
  pending: number;
  blocks: DayBlock[];
};

export type CalendarMonth = {
  month: string; // "2026-12"
  today: string;
  days: CalendarDay[];
};

export async function getCalendarMonth(month: string): Promise<CalendarMonth> {
  const params = new URLSearchParams({ month });
  const response = await fetch(`${API_URL}/admin/calendar?${params}`, { credentials: "include" });
  if (!response.ok) throw await toApiError(response);
  return response.json();
}
