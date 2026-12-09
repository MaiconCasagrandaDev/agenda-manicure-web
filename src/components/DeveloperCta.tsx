import { ArrowUpRight, MessageCircle } from "lucide-react";
import { DEVELOPER_MESSAGE, DEVELOPER_WHATSAPP, IS_DEMO, PORTFOLIO_URL } from "../lib/demo";
import { whatsappLink } from "../lib/whatsapp";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

// Faixa escura no fim da página, só na demo pública: convite para quem quer
// o sistema no próprio negócio. Fica separada do rodapé para ninguém achar
// que é um contato do estúdio de exemplo.
// pb-28 no celular: espaço para o botão fixo "Agendar horário" não cobrir a faixa.
export function DeveloperCta() {
  if (!IS_DEMO) return null;
  return (
    <aside aria-label="Sobre este sistema" className="bg-ink pt-12 pb-28 text-white lg:py-14">
      <div className="mx-auto flex max-w-md flex-col gap-6 px-4 lg:max-w-6xl lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="text-xl font-semibold lg:text-2xl">Gostou deste sistema?</p>
          <p className="mt-1 text-pretty text-white/80">Tenha uma agenda online assim no seu negócio.</p>
          <p className="mt-3 text-sm text-white/60">Desenvolvido por Maicon Casagranda</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0">
          <a
            href={whatsappLink(DEVELOPER_WHATSAPP, DEVELOPER_MESSAGE)}
            {...external}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-tint active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            Quero no meu negócio
          </a>
          <a
            href={PORTFOLIO_URL}
            {...external}
            className="flex min-h-12 items-center justify-center gap-1 rounded-xl px-4 font-semibold text-white/90 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ver portfólio
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </aside>
  );
}
