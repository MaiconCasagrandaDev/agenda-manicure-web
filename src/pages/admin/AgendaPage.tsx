import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext, useSearchParams } from "react-router";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { getDayAppointments, type AdminAppointment, type DayAgenda } from "../../api/adminAppointments";
import { getCalendarMonth, type CalendarMonth } from "../../api/calendar";
import { ApiError } from "../../api/errors";
import { useBusiness } from "../../business/BusinessContext";
import { layoutDay } from "../../lib/dayGrid";
import {
  addDaysToDate,
  addMonths,
  formatPrice,
  formatSlotDate,
  monthName,
  monthOf,
  monthTitle,
  todayInBrazil,
  weekOf,
  weekdayOf,
} from "../../lib/format";
import { nowInBrazil } from "../../lib/hours";
import type { AdminOutletContext } from "./AdminLayout";
import { AppointmentSheet } from "./AppointmentSheet";
import { DayGrid } from "./DayGrid";
import { CalendarLegend, MonthCalendar, WeekStrip, type DaysByDate } from "./MonthCalendar";

const DAYS_AWAY = 365; // até 1 ano para trás e para frente (o calendário da API vai a 12 meses)
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Resumos dos meses que a tela precisa (mês do calendário + semana do celular).
// "version" muda depois de confirmar/cancelar: busca tudo de novo.
function useCalendarMonths(months: string[], version: number) {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState<Record<string, CalendarMonth>>({});
  const key = [...new Set(months)].sort().join(",");

  useEffect(() => {
    let ignore = false;
    const wanted = key.split(",");
    Promise.all(wanted.map((m) => getCalendarMonth(m)))
      .then((list) => {
        if (ignore) return;
        setLoaded((current) => ({ ...current, ...Object.fromEntries(list.map((c) => [`${c.month}@${version}`, c])) }));
      })
      .catch((err) => {
        // Sem o resumo a agenda continua funcionando (só sem os números); sessão expirada vai ao login
        if (!ignore && err instanceof ApiError && err.status === 401) navigate("/admin/login", { replace: true });
      });
    return () => {
      ignore = true;
    };
  }, [key, version, navigate]);

  // Junta os dias de todos os meses num só mapa: "2026-12-16" → resumo do dia
  const days: DaysByDate = {};
  for (const m of key.split(",")) {
    for (const d of loaded[`${m}@${version}`]?.days ?? []) days[d.date] = d;
  }
  return days;
}

export function AgendaPage() {
  const { setPendingCount } = useOutletContext<AdminOutletContext>();
  const { business } = useBusiness();
  const navigate = useNavigate();
  const today = todayInBrazil();
  const minDate = addDaysToDate(today, -DAYS_AWAY);
  const maxDate = addDaysToDate(today, DAYS_AWAY);
  const canGo = (d: string) => d >= minDate && d <= maxDate;

  // O dia fica no endereço (?dia=2026-12-16): F5 e "voltar" mantêm o dia
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get("dia") ?? "";
  const date = DATE_PATTERN.test(param) && canGo(param) ? param : today;

  const [viewMonth, setViewMonth] = useState(() => monthOf(date)); // mês mostrado no calendário
  const [agenda, setAgenda] = useState<DayAgenda | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0); // muda depois de confirmar/cancelar: busca de novo
  const [selected, setSelected] = useState<AdminAppointment | null>(null);
  const [nowMinute, setNowMinute] = useState(() => nowInBrazil().minute);
  const nowRef = useRef<HTMLDivElement>(null);
  const scrolledFor = useRef<string | null>(null); // rola até "agora" uma vez por dia aberto
  const monthDialog = useRef<HTMLDialogElement>(null);

  const week = weekOf(date);
  const days = useCalendarMonths([viewMonth, monthOf(week[0]), monthOf(week[6])], version);

  useEffect(() => {
    let ignore = false;
    getDayAppointments(date)
      .then((data) => {
        if (ignore) return;
        setAgenda(data);
        setPendingCount(data.pendingCount);
        setError(null);
      })
      .catch((err) => {
        if (ignore) return;
        if (err instanceof ApiError && err.status === 401) navigate("/admin/login", { replace: true });
        else setError("Não foi possível carregar a agenda.");
      });
    return () => {
      ignore = true;
    };
  }, [date, version, navigate, setPendingCount]);

  // A linha "agora" anda a cada minuto
  useEffect(() => {
    const timer = setInterval(() => setNowMinute(nowInBrazil().minute), 60_000);
    return () => clearInterval(timer);
  }, []);

  const loaded = agenda?.date === date ? agenda : null; // evita mostrar o dia anterior enquanto carrega

  // Abriu hoje: rola até a linha "agora"
  useEffect(() => {
    if (!loaded || date !== today || scrolledFor.current === date) return;
    scrolledFor.current = date;
    nowRef.current?.scrollIntoView({ block: "center" });
  }, [loaded, date, today]);

  function goTo(newDate: string) {
    if (!canGo(newDate)) return;
    setSelected(null);
    setViewMonth(monthOf(newDate)); // o calendário acompanha o dia escolhido
    // "replace": trocar de dia não enche o histórico do navegador
    setSearchParams(newDate === today ? {} : { dia: newDate }, { replace: true });
  }

  const minMonth = monthOf(minDate);
  const maxMonth = monthOf(maxDate);

  const layout = loaded
    ? layoutDay({ weekday: weekdayOf(date), hours: business.hours, appointments: loaded.appointments, blocks: loaded.blocks })
    : null;

  // Resumo: atendimentos (confirmados + já atendidos), valor e pendentes
  const booked = loaded?.appointments.filter((a) => a.status !== "PENDING") ?? [];
  const pending = loaded ? loaded.appointments.length - booked.length : 0;
  const totalCents = booked.reduce((sum, a) => sum + Math.round(Number(a.totalPrice) * 100), 0);

  const monthNav = (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Mês anterior"
        disabled={viewMonth <= minMonth}
        onClick={() => setViewMonth((m) => addMonths(m, -1))}
        className="flex size-10 items-center justify-center rounded-lg text-ink transition hover:bg-tint disabled:opacity-30"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <h2 aria-live="polite" className="min-w-44 text-center text-lg font-semibold text-ink">
        {monthTitle(viewMonth)}
      </h2>
      <button
        type="button"
        aria-label="Próximo mês"
        disabled={viewMonth >= maxMonth}
        onClick={() => setViewMonth((m) => addMonths(m, 1))}
        className="flex size-10 items-center justify-center rounded-lg text-ink transition hover:bg-tint disabled:opacity-30"
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );

  const todayButton = date !== today && (
    <button
      type="button"
      onClick={() => goTo(today)}
      className="rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink transition hover:border-primary"
    >
      Hoje
    </button>
  );

  return (
    <>
      {/* Celular: título com o mês (abre o calendário) + faixa da semana */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-semibold text-ink">Agenda</h1>
          <div className="flex items-center gap-2">
            {todayButton}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setViewMonth(monthOf(date));
                monthDialog.current?.showModal();
              }}
              className="flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-primary transition hover:bg-tint"
            >
              {monthName(monthOf(date))}
              <ChevronDown className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="mt-3">
          <WeekStrip selected={date} today={today} days={days} canGo={canGo} onSelect={goTo} />
        </div>
      </div>

      {/* Computador: título + navegação do mês */}
      <div className="hidden items-center justify-between gap-4 lg:flex">
        <h1 className="text-2xl font-semibold text-ink">Agenda</h1>
        <div className="flex items-center gap-3">
          {todayButton}
          {monthNav}
        </div>
      </div>

      <div className="lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
        {/* Computador: o mês inteiro */}
        <div className="hidden lg:block">
          <MonthCalendar month={viewMonth} days={days} selected={date} today={today} canGo={canGo} onSelect={goTo} />
          <CalendarLegend />
        </div>

        {/* O dia: a mesma grade no celular e no computador */}
        <section
          aria-label="Dia escolhido"
          className="lg:sticky lg:top-6 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-line lg:bg-surface lg:px-4 lg:pt-4"
        >
          <p className="mt-5 font-semibold text-ink lg:mt-0">
            {date === today ? `Hoje, ${formatSlotDate(date).toLowerCase()}` : formatSlotDate(date)}
          </p>

          {error && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
          {!loaded && !error && <p className="mt-2 text-muted">Carregando agenda...</p>}

          {loaded && layout && (
            <>
              <p className="mt-0.5 text-sm text-muted">
                {booked.length === 0
                  ? "Nenhum atendimento"
                  : `${booked.length} ${booked.length === 1 ? "atendimento" : "atendimentos"} · ${formatPrice(totalCents / 100)}`}
                {pending > 0 && (
                  <span className="font-semibold text-primary">
                    {" "}
                    · {pending} {pending === 1 ? "pendente" : "pendentes"}
                  </span>
                )}
              </p>

              {layout.range ? (
                <DayGrid
                  label={formatSlotDate(date)}
                  layout={{ ...layout, range: layout.range }}
                  appointments={loaded.appointments}
                  nowMinute={date === today ? nowMinute : null}
                  onSelect={setSelected}
                  nowRef={nowRef}
                />
              ) : (
                <div className="my-4 rounded-2xl border border-dashed border-line p-6 text-center text-muted">
                  Você não atende neste dia.
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Celular: o mês inteiro numa janela por cima (toque num dia escolhe e fecha) */}
      <dialog
        ref={monthDialog}
        aria-label="Escolher dia"
        onClick={(e) => e.target === monthDialog.current && monthDialog.current?.close()}
        className="m-auto mb-0 w-full max-w-md rounded-t-2xl bg-background p-0 backdrop:bg-ink/40"
      >
        <div className="p-4 pb-6">
          <div className="mb-3 flex items-center justify-between">
            {monthNav}
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => monthDialog.current?.close()}
              className="-mr-2 flex size-11 items-center justify-center rounded-full text-muted transition hover:bg-tint hover:text-ink"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <MonthCalendar
            compact
            month={viewMonth}
            days={days}
            selected={date}
            today={today}
            canGo={canGo}
            onSelect={(d) => {
              goTo(d);
              monthDialog.current?.close();
            }}
          />
        </div>
      </dialog>

      {/* key: cada atendimento abre um painel novo, sem sobrar estado do anterior */}
      {selected && (
        <AppointmentSheet
          key={selected.id}
          appointment={selected}
          onClose={(changed) => {
            setSelected(null);
            if (changed) setVersion((n) => n + 1); // recarrega o dia e os números do mês
          }}
        />
      )}
    </>
  );
}
