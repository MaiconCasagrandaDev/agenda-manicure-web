import { Link } from "react-router";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { useBusiness } from "../business/BusinessContext";
import { IS_DEMO, PORTFOLIO_URL } from "../lib/demo";
import { formatBrazilianMobile } from "../lib/phone";
import { whatsappLink } from "../lib/whatsapp";
import { InstagramIcon } from "./InstagramIcon";

// Links externos: abrem em outra aba sem passar dados da página
const external = { target: "_blank", rel: "noopener noreferrer" } as const;

// Ano no fuso de Brasília (na virada do ano o computador da cliente pode estar em outro fuso)
const year = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", year: "numeric" }).format(
  new Date(),
);

export function SiteFooter() {
  const { business } = useBusiness();
  // "+5554900000000" → "(54) 90000-0000"
  const phone = formatBrazilianMobile(business.whatsapp.replace(/^\+55/, ""));

  return (
    <footer className="border-t border-line bg-tint pb-28 lg:pb-0">
      <div className="mx-auto max-w-md px-4 pt-12 lg:max-w-6xl lg:px-8 lg:pt-16">
        {/* Instagram em destaque: é a vitrine dos trabalhos do estúdio */}
        {business.instagram && (
          <a
            href={`https://www.instagram.com/${business.instagram}/`}
            {...external}
            className="group flex flex-col gap-5 rounded-3xl bg-primary p-6 text-white shadow-[0_12px_32px_-16px_rgb(0_0_0/0.45)] transition hover:bg-primary-hover lg:flex-row lg:items-center lg:p-10"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 lg:size-16">
              <InstagramIcon className="size-7 lg:size-8" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold tracking-wide text-white/80 uppercase">
                Siga no Instagram
              </span>
              <span className="mt-1 block text-2xl font-semibold break-all lg:text-3xl">
                @{business.instagram}
              </span>
              <span className="mt-1 block text-pretty text-white/85">
                Trabalhos recentes, novidades e horários que abriram.
              </span>
            </span>
            <span className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-6 py-3 font-semibold text-primary transition group-hover:gap-2.5">
              Seguir
              <ArrowUpRight className="size-5" aria-hidden="true" />
            </span>
          </a>
        )}

        {/* Sem o card do Instagram, o espaço de cima já vem do próprio rodapé */}
        <div className={`grid gap-10 pb-12 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-16 ${business.instagram ? "pt-12" : ""}`}>
          <div>
            <p className="text-xl font-semibold text-ink">{business.name}</p>
            {business.tagline && <p className="mt-2 max-w-sm text-pretty text-muted">{business.tagline}</p>}
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-primary uppercase">Contato</h2>
            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href={whatsappLink(business.whatsapp, `Olá! Vim pelo site do ${business.name} 😊`)}
                  {...external}
                  className="flex items-center gap-2.5 text-ink hover:text-primary"
                >
                  <MessageCircle className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="tabular-nums">{phone}</span>
                </a>
              </li>
              {business.instagram && (
                <li>
                  <a
                    href={`https://www.instagram.com/${business.instagram}/`}
                    {...external}
                    className="flex items-center gap-2.5 text-ink hover:text-primary"
                  >
                    <InstagramIcon className="size-5 shrink-0 text-primary" />@{business.instagram}
                  </a>
                </li>
              )}
              {business.address && (
                <li>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`}
                    {...external}
                    className="flex gap-2.5 text-ink hover:text-primary"
                  >
                    <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                    {business.address}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-wide text-primary uppercase">Agende</h2>
            <ul className="mt-4 space-y-3">
              <li>
                <Link to="/agendar" className="text-ink hover:text-primary">
                  Agendar horário
                </Link>
              </li>
              {/* Âncoras para as seções da tela Início */}
              <li>
                <a href="#home-how" className="text-ink hover:text-primary">
                  Como funciona
                </a>
              </li>
              <li>
                <a href="#home-hours" className="text-ink hover:text-primary">
                  Horário de atendimento
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 border-t border-line py-6 text-sm text-muted lg:flex-row lg:justify-between">
          <p>
            © {year} {business.name}. Todos os direitos reservados.
          </p>
          {IS_DEMO && (
            <p>
              Demonstração criada por Maicon ·{" "}
              <a
                href={PORTFOLIO_URL}
                {...external}
                className="inline-flex items-center gap-0.5 font-semibold text-primary hover:underline"
              >
                ver portfólio
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
