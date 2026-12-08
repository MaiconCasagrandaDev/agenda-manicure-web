import type { ReactNode } from "react";

type BookingFooterProps = {
  children: ReactNode; // o resumo que aparece à esquerda
  disabled: boolean;
  onNext?: () => void; // ação do botão (telas sem formulário)
  formId?: string;     // ou: o id do formulário que o botão envia
  label?: string;
};

// Rodapé fixo das telas do agendamento: resumo à esquerda, botão à direita
export function BookingFooter({
  children,
  disabled,
  onNext,
  formId,
  label = "Avançar",
}: BookingFooterProps) {
  return (
    // safe-area: no iPhone, o botão não fica embaixo da barrinha de gestos
    <footer className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between gap-4 px-4 py-3">
        <div className="min-w-0 text-sm">{children}</div>
        <button
          // Com formId, o botão vira "enviar" daquele formulário,
          // mesmo estando fora dele (atributo form do HTML)
          type={formId ? "submit" : "button"}
          form={formId}
          onClick={onNext}
          disabled={disabled}
          className="shrink-0 rounded-xl bg-primary px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-primary-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {label}
        </button>
      </div>
    </footer>
  );
}
