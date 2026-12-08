import { ArrowUpRight, Info } from "lucide-react";
import { IS_DEMO, PORTFOLIO_URL } from "../lib/demo";

// Faixa fina no topo das telas da cliente, só na demo pública
export function DemoBanner() {
  if (!IS_DEMO) return null;
  return (
    <aside aria-label="Aviso de demonstração" className="border-b border-line bg-tint text-sm">
      <div className="mx-auto flex max-w-md flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 lg:max-w-6xl lg:px-8">
        <p className="flex items-start gap-2 text-ink">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Site de demonstração.</strong> Os pedidos são apagados todo dia. Não
            use seus dados reais.
          </span>
        </p>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-6 flex items-center gap-0.5 font-semibold text-primary hover:underline lg:ml-0"
        >
          Feito por Maicon
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
