import { ArrowUpRight, Info } from "lucide-react";
import { IS_DEMO, PORTFOLIO_URL } from "../lib/demo";

// Faixa fina no topo das telas da cliente, só na demo pública.
// Celular: uma linha só ("Site de demonstração" + link). O aviso de não usar
// dados reais já aparece na tela "Seus dados", onde ele importa.
// No computador (lg) a frase aparece completa.
export function DemoBanner() {
  if (!IS_DEMO) return null;
  return (
    <aside aria-label="Aviso de demonstração" className="border-b border-line bg-tint text-xs lg:text-sm">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 lg:max-w-6xl lg:px-8">
        <p className="flex min-w-0 items-center gap-1.5 text-ink">
          <Info className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">
            <strong className="font-semibold">Site de demonstração</strong>
            <span className="hidden lg:inline">. Os pedidos são apagados todo dia. Não use seus dados reais.</span>
          </span>
        </p>
        {/* min-h-11: área de toque de 44px sem aumentar a faixa além de uma linha */}
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 shrink-0 items-center gap-0.5 font-semibold text-primary hover:underline"
        >
          Feito por Maicon
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
