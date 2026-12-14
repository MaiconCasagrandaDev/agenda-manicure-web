import { Link } from "react-router";
import { ChevronLeft } from "lucide-react";
import { useBusiness } from "../business/BusinessContext";
import type { ReactNode } from "react";

type BookingHeaderProps = {
  backTo?: string; // opcional: sem ele, a seta não aparece
  title?: string; // texto grande ao lado do logo
  action?: ReactNode; // opcional: algo fixo na direita (ex.: botão Sair)
  wide?: boolean; // telas da cliente: no computador, acompanha o layout de 2 colunas
  panel?: boolean; // painel: no computador, ocupa a largura do painel
  nav?: ReactNode; // painel: abas no meio do cabeçalho (só no computador)
};

export function BookingHeader({
  backTo,
  title = "Agendar",
  action,
  wide = false,
  panel = false,
  nav,
}: BookingHeaderProps) {
  const { business } = useBusiness();
  return (
    <header className="border-b border-line bg-background">
      <div
        className={`mx-auto flex max-w-md items-center gap-3 px-4 py-3 ${wide ? "lg:max-w-5xl lg:px-8" : ""} ${panel ? "lg:max-w-6xl lg:px-8" : ""}`}
      >
        {backTo && (
          <Link
            to={backTo}
            aria-label="Voltar"
            // 44px: tamanho mínimo confortável para o dedo
            className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-tint"
          >
            <ChevronLeft className="size-6" aria-hidden="true" />
          </Link>
        )}

        {/* Logo provisório: inicial do nome dentro de um círculo */}
        <div
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-base font-semibold text-primary"
        >
          {business.name.charAt(0)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-muted">
            {business.name}
          </p>
          <p className="text-lg font-semibold leading-tight text-ink">{title}</p>
        </div>

        {nav}

        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  );
}
