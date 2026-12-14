import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { X } from "lucide-react";
import { markReminderSent, updateAppointment, type AdminAppointment } from "../../api/adminAppointments";
import { ApiError } from "../../api/errors";
import { useBusiness } from "../../business/BusinessContext";
import { AppointmentCard } from "../../components/AppointmentCard";
import { formatTime } from "../../lib/format";
import {
  cancellationMessage,
  confirmationMessage,
  declineMessage,
  reminderMessage,
  whatsappLink,
} from "../../lib/whatsapp";

type Props = {
  appointment: AdminAppointment;
  onClose: (changed: boolean) => void; // changed: a Agenda recarrega o dia
};

// Depois de agir: o que aconteceu, para mostrar o botão de avisar a cliente
type Result = { kind: "confirmed" | "declined" | "canceled"; appointment: AdminAppointment };

const RESULT_TITLE = { confirmed: "Horário confirmado", declined: "Pedido recusado", canceled: "Agendamento cancelado" };

const primary =
  "flex-1 rounded-xl bg-primary py-3 text-center font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50";
const secondary =
  "flex-1 rounded-xl border border-line py-3 text-center font-semibold text-ink transition hover:border-primary disabled:opacity-50";

// Painel do atendimento: sobe de baixo no celular (centralizado no computador).
// <dialog> nativo com showModal(): o navegador cuida do foco, do Esc e do fundo.
export function AppointmentSheet({ appointment: a, onClose }: Props) {
  const { business } = useBusiness();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const changed = useRef(false);
  const [step, setStep] = useState<"idle" | "declining" | "canceling">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reminderSentAt, setReminderSentAt] = useState(a.reminderSentAt);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const close = () => dialogRef.current?.close(); // dispara o onClose do <dialog>
  const [openedAt] = useState(() => Date.now()); // hora em que o painel abriu (fixa durante a renderização)
  const isPast = new Date(a.endsAt).getTime() < openedAt;

  async function act(action: "confirm" | "decline" | "cancel", blockSlot = false) {
    setBusy(true);
    setError(null);
    try {
      const updated = await updateAppointment(a.id, action, { blockSlot });
      changed.current = true;
      // Cancelou porque a cliente pediu: ela já sabe, não precisa avisar
      if (action === "cancel" && !blockSlot) return close();
      const kind = action === "confirm" ? "confirmed" : action === "decline" ? "declined" : "canceled";
      setResult({ kind, appointment: updated });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return navigate("/admin/login", { replace: true });
      setError(err instanceof ApiError ? err.message : "Sem conexão com o servidor.");
    } finally {
      setBusy(false);
    }
  }

  // O link abre o WhatsApp na hora; a anotação vai para a API em segundo plano
  function handleReminder() {
    markReminderSent(a.id)
      .then(() => {
        changed.current = true;
        setReminderSentAt(new Date().toISOString());
      })
      .catch(() => setError("Não foi possível marcar o lembrete como enviado."));
  }

  function resultMessage(r: Result) {
    if (r.kind === "confirmed") return confirmationMessage(r.appointment, business.name);
    if (r.kind === "declined") return declineMessage(r.appointment);
    return cancellationMessage(r.appointment);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sheet-title"
      onClose={() => onClose(changed.current)}
      // Toque no fundo escuro fecha (o fundo conta como o próprio <dialog>)
      onClick={(e) => e.target === dialogRef.current && close()}
      className="m-auto mb-0 max-h-[85dvh] w-full max-w-md rounded-t-2xl bg-background p-0 backdrop:bg-ink/40 lg:mb-auto lg:rounded-2xl"
    >
      <div className="p-4 pb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="sheet-title" className="font-semibold text-ink">
            {a.status === "PENDING" ? "Pedido de horário" : "Atendimento"}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="-mr-2 flex size-11 items-center justify-center rounded-full text-muted transition hover:bg-tint hover:text-ink"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <AppointmentCard
          appointment={result?.appointment ?? a}
          showDate
          note={
            a.status === "DONE"
              ? "Atendimento concluído"
              : reminderSentAt && !result
                ? `Lembrete enviado às ${formatTime(reminderSentAt)}`
                : undefined
          }
        />

        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-4">
          {result ? (
            // Depois de agir: avisar a cliente
            <>
              <p className="text-sm font-semibold text-ink">{RESULT_TITLE[result.kind]}</p>
              <div className="mt-3 flex gap-2">
                <a
                  href={whatsappLink(a.client.phone, resultMessage(result))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primary}
                >
                  Avisar no WhatsApp
                </a>
                <button type="button" onClick={close} className={`${secondary} flex-none px-6`}>
                  Ok
                </button>
              </div>
            </>
          ) : step === "declining" ? (
            <>
              <p className="text-sm font-semibold text-ink">Recusar este pedido?</p>
              <p className="mt-1 text-xs text-muted">O horário fica bloqueado para outras clientes.</p>
              <div className="mt-3 flex gap-2">
                <button type="button" disabled={busy} onClick={() => act("decline", true)} className={primary}>
                  Recusar pedido
                </button>
                <button type="button" onClick={() => setStep("idle")} className={secondary}>
                  Voltar
                </button>
              </div>
            </>
          ) : step === "canceling" ? (
            <>
              <p className="text-sm font-semibold text-ink">Por que está cancelando?</p>
              <div className="mt-3 flex flex-col gap-2">
                <button type="button" disabled={busy} onClick={() => act("cancel", true)} className={primary}>
                  Não posso atender · bloquear horário
                </button>
                <button type="button" disabled={busy} onClick={() => act("cancel", false)} className={secondary}>
                  A cliente pediu para cancelar · liberar horário
                </button>
                <button type="button" onClick={() => setStep("idle")} className="py-2 text-sm font-semibold text-muted">
                  Voltar
                </button>
              </div>
            </>
          ) : a.status === "PENDING" && !isPast ? (
            <div className="flex gap-2">
              <button type="button" disabled={busy} onClick={() => act("confirm")} className={primary}>
                Confirmar
              </button>
              <button type="button" onClick={() => setStep("declining")} className={secondary}>
                Recusar
              </button>
            </div>
          ) : a.status === "CONFIRMED" && !isPast ? (
            <div className="flex gap-2">
              <a
                href={whatsappLink(a.client.phone, reminderMessage(a, business.name))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleReminder}
                className={primary}
              >
                {reminderSentAt ? "Lembrar de novo" : "Lembrar"}
              </a>
              <button type="button" onClick={() => setStep("canceling")} className={secondary}>
                Cancelar
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
