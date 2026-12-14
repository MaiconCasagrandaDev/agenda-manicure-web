import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext, useSearchParams } from "react-router";
import { getDayAppointments, type AdminAppointment, type DayAgenda } from "../../api/adminAppointments";
import { ApiError } from "../../api/errors";
import { useBusiness } from "../../business/BusinessContext";
import { layoutDay } from "../../lib/dayGrid";
import { addDaysToDate, formatPrice, formatSlotDate, todayInBrazil } from "../../lib/format";
import { nowInBrazil } from "../../lib/hours";
import type { AdminOutletContext } from "./AdminLayout";
import { AppointmentSheet } from "./AppointmentSheet";
import { DayGrid } from "./DayGrid";

const DAYS_AWAY = 365; // até 1 ano para trás e para frente (o calendário da API vai a 12 meses)
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function AgendaPage() {
  const { setPendingCount } = useOutletContext<AdminOutletContext>();
  const { business } = useBusiness();
  const navigate = useNavigate();
  const today = todayInBrazil();
  const minDate = addDaysToDate(today, -DAYS_AWAY);
  const maxDate = addDaysToDate(today, DAYS_AWAY);

  // O dia fica no endereço (?dia=2026-12-16): F5 e "voltar" mantêm o dia
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get("dia") ?? "";
  const date = DATE_PATTERN.test(param) && param >= minDate && param <= maxDate ? param : today;

  const [agenda, setAgenda] = useState<DayAgenda | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0); // muda depois de confirmar/cancelar: busca o dia de novo
  const [selected, setSelected] = useState<AdminAppointment | null>(null);
  const [nowMinute, setNowMinute] = useState(() => nowInBrazil().minute);
  const nowRef = useRef<HTMLDivElement>(null);
  const scrolledFor = useRef<string | null>(null); // rola até "agora" uma vez por dia aberto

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
  }, [date, reloadKey, navigate, setPendingCount]);

  // A linha "agora" anda a cada minuto
  useEffect(() => {
    const timer = setInterval(() => setNowMinute(nowInBrazil().minute), 60_000);
    return () => clearInterval(timer);
  }, []);

  const loaded = agenda?.date === date ? agenda : null; // evita mostrar o dia anterior enquanto carrega

  // Abriu hoje: rola a tela até a linha "agora"
  useEffect(() => {
    if (!loaded || date !== today || scrolledFor.current === date) return;
    scrolledFor.current = date;
    nowRef.current?.scrollIntoView({ block: "center" });
  }, [loaded, date, today]);

  function goTo(newDate: string) {
    if (newDate < minDate || newDate > maxDate) return;
    setSelected(null);
    // "replace": as setas não enchem o histórico do navegador
    setSearchParams(newDate === today ? {} : { dia: newDate }, { replace: true });
  }

  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const layout = loaded
    ? layoutDay({ weekday, hours: business.hours, appointments: loaded.appointments, blocks: loaded.blocks })
    : null;

  // Resumo: atendimentos (confirmados + já atendidos), valor e pendentes
  const booked = loaded?.appointments.filter((a) => a.status !== "PENDING") ?? [];
  const pending = loaded ? loaded.appointments.length - booked.length : 0;
  const totalCents = booked.reduce((sum, a) => sum + Math.round(Number(a.totalPrice) * 100), 0);

  return (
    <>
      <h1 className="text-2xl font-semibold text-ink">Agenda</h1>

      {/* Navegação por dia */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Dia anterior"
          disabled={date <= minDate}
          onClick={() => goTo(addDaysToDate(date, -1))}
          className="rounded-xl border border-line px-4 py-2 text-xl text-ink transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-30"
        >
          ‹
        </button>

        <div className="text-center">
          <p className="text-lg font-semibold text-ink">{date === today ? "Hoje" : formatSlotDate(date)}</p>
          {date === today ? (
            <p className="text-sm text-muted">{formatSlotDate(date)}</p>
          ) : (
            <button type="button" onClick={() => goTo(today)} className="text-sm font-semibold text-primary">
              Voltar para hoje
            </button>
          )}
        </div>

        <button
          type="button"
          aria-label="Próximo dia"
          disabled={date >= maxDate}
          onClick={() => goTo(addDaysToDate(date, 1))}
          className="rounded-xl border border-line px-4 py-2 text-xl text-ink transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-30"
        >
          ›
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      {!loaded && !error && <p className="mt-6 text-muted">Carregando agenda...</p>}

      {loaded && layout && (
        <>
          <p className="mt-5 text-sm text-muted">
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
            <div className="mt-4 rounded-2xl border border-dashed border-line p-6 text-center text-muted">
              Você não atende neste dia.
            </div>
          )}
        </>
      )}

      {/* key: cada atendimento abre um painel novo, sem sobrar estado do anterior */}
      {selected && (
        <AppointmentSheet
          key={selected.id}
          appointment={selected}
          onClose={(changed) => {
            setSelected(null);
            if (changed) setReloadKey((n) => n + 1);
          }}
        />
      )}
    </>
  );
}
