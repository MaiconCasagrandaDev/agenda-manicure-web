import type { ReactNode } from "react";
import { useBooking } from "../booking/BookingContext";
import { formatDuration, formatPrice, formatSlotDate } from "../lib/format";

type BookingFooterProps = {
  children: ReactNode; // o resumo curto (celular) ou o texto quando não há pedido
  disabled: boolean;
  onNext?: () => void; // ação do botão (telas sem formulário)
  formId?: string;     // ou: o id do formulário que o botão envia
  label?: string;
};

// Celular: rodapé fixo com resumo à esquerda e botão à direita.
// Computador (lg): vira o card "Seu agendamento" na coluna da direita,
// que acompanha a rolagem (sticky) com a lista completa do pedido.
export function BookingFooter({
  children,
  disabled,
  onNext,
  formId,
  label = "Avançar",
}: BookingFooterProps) {
  const { selectedServices, slot } = useBooking();

  const totalCents = selectedServices.reduce(
    (sum, s) => sum + Math.round(Number(s.price) * 100),
    0,
  );
  const totalMinutes = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);
  const hasStartingAt = selectedServices.some((s) => s.priceIsStartingAt);

  return (
    // safe-area: no iPhone, o botão não fica embaixo da barrinha de gestos
    <footer
      className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur
        lg:sticky lg:top-8 lg:mt-6 lg:rounded-3xl lg:border lg:bg-surface lg:pb-0 lg:shadow-[0_8px_24px_-12px_rgb(0_0_0/0.15)] lg:backdrop-blur-none"
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-4 px-4 py-3 lg:block lg:max-w-none lg:p-6">
        {/* Computador: pedido completo (quando já há serviços escolhidos) */}
        {selectedServices.length > 0 && (
          <div className="hidden lg:block">
            <h2 className="text-lg font-semibold text-ink">Seu agendamento</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {selectedServices.map((s) => (
                <li key={s.id} className="flex justify-between gap-3">
                  <span className="text-ink">{s.name}</span>
                  <span className="shrink-0 text-muted">{formatPrice(s.price)}</span>
                </li>
              ))}
            </ul>
            {slot && (
              <p className="mt-4 border-t border-line pt-4 text-sm font-semibold text-ink">
                {formatSlotDate(slot.date)} · {slot.time}
              </p>
            )}
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
              <span className="text-sm text-muted">
                Total · {formatDuration(totalMinutes)}
              </span>
              <span className="text-lg font-semibold text-ink">
                {hasStartingAt && <span className="text-sm font-normal text-muted">a partir de </span>}
                {formatPrice(totalCents / 100)}
              </span>
            </div>
          </div>
        )}

        {/* Celular: resumo curto. Computador: só quando ainda não há pedido */}
        <div
          className={`min-w-0 text-sm ${selectedServices.length > 0 ? "lg:hidden" : "lg:mb-1"}`}
        >
          {children}
        </div>

        <button
          // Com formId, o botão vira "enviar" daquele formulário,
          // mesmo estando fora dele (atributo form do HTML)
          type={formId ? "submit" : "button"}
          form={formId}
          onClick={onNext}
          disabled={disabled}
          className="shrink-0 rounded-xl bg-primary px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-primary-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 lg:mt-5 lg:w-full"
        >
          {label}
        </button>
      </div>
    </footer>
  );
}
