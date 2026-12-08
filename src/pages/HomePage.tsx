import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { CalendarCheck, ChevronRight, Clock, MapPin, MessageCircle, Navigation } from "lucide-react";
import { getServices, type Service } from "../api/services";
import type { Business } from "../api/business";
import { useBooking } from "../booking/BookingContext";
import { useBusiness } from "../business/BusinessContext";
import { formatDuration, formatPrice } from "../lib/format";
import { nowInBrazil, openStatus, weekSchedule } from "../lib/hours";
import { whatsappLink } from "../lib/whatsapp";

// Lucide não tem ícones de marcas: o símbolo do Instagram desenhado à mão
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

// Botão de ação do card (Como chegar, WhatsApp, Instagram): sempre um link
// <a> abrindo em outra aba, sem passar dados da página para o outro site
function ActionLink({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface px-2 py-3 text-sm font-medium text-ink transition hover:border-primary hover:bg-tint active:scale-[0.98] lg:flex-row lg:justify-center lg:gap-2"
    >
      <span className="text-primary">{icon}</span>
      {label}
    </a>
  );
}

// Botão principal da página
function BookButton({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/agendar"
      className={`flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-semibold text-white shadow-sm transition hover:bg-primary-hover active:scale-[0.98] ${className}`}
    >
      <CalendarCheck className="size-5" aria-hidden="true" />
      Agendar horário
    </Link>
  );
}

function Intro({ business }: { business: Business }) {
  return (
    <>
      <h2 className="text-2xl font-semibold text-ink">Agende seu horário</h2>
      <p className="mt-1.5 text-muted">
        Escolha os serviços, o dia e a hora. {business.professionalName} confirma pelo
        WhatsApp.
      </p>
    </>
  );
}

function WeekHours({ business, id }: { business: Business; id: string }) {
  const week = weekSchedule(business.hours);
  const today = nowInBrazil().weekday;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="flex items-center gap-2 text-lg font-semibold text-ink">
        <Clock className="size-5 text-primary" aria-hidden="true" />
        Horário de atendimento
      </h2>
      <dl className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
        {week.map((row) => {
          const isToday = row.weekdays.includes(today);
          return (
            <div key={row.label} className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
              <dt className={isToday ? "font-semibold text-ink" : "text-muted"}>
                {row.label}
                {isToday && <span className="sr-only"> (hoje)</span>}
              </dt>
              <dd className={`text-right tabular-nums text-ink ${isToday ? "font-semibold" : ""}`}>
                {row.text}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function Address({ address, id }: { address: string; id: string }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="flex items-center gap-2 text-lg font-semibold text-ink">
        <MapPin className="size-5 text-primary" aria-hidden="true" />
        Onde estamos
      </h2>
      <p className="mt-2 text-ink">{address}</p>
    </section>
  );
}

export function HomePage() {
  const { business } = useBusiness();
  const { setSelectedServices } = useBooking();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    let ignore = false;
    getServices()
      .then((data) => {
        // Na vitrine, primeiro os serviços com foto (sort estável: o resto mantém a ordem)
        if (!ignore) setServices([...data].sort((a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl)));
      })
      .catch(() => {
        // Sem a lista, a página continua útil: o botão "Agendar" leva aos serviços
      });
    return () => {
      ignore = true;
    };
  }, []);

  const status = openStatus(business.hours, business.closedUntil);

  // Links externos gratuitos: Google Maps (Maps URLs), wa.me e Instagram
  const actions = [
    business.address && {
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`,
      icon: <Navigation className="size-5" aria-hidden="true" />,
      label: "Como chegar",
    },
    {
      href: whatsappLink(business.whatsapp, `Olá! Vim pelo site do ${business.name} 😊`),
      icon: <MessageCircle className="size-5" aria-hidden="true" />,
      label: "WhatsApp",
    },
    business.instagram && {
      href: `https://www.instagram.com/${business.instagram}/`,
      icon: <InstagramIcon className="size-5" />,
      label: "Instagram",
    },
  ].filter((a) => !!a);

  // Toque num serviço: já começa o agendamento com ele marcado
  function startWith(service: Service) {
    setSelectedServices([service]);
    navigate("/agendar");
  }

  return (
    <>
      {/* Celular: uma coluna. Computador (lg): capa larga + 2 colunas */}
      <div className="mx-auto max-w-md pb-32 lg:max-w-6xl lg:px-8 lg:pt-8 lg:pb-16">
        {/* Capa */}
        <div className="h-56 overflow-hidden bg-soft lg:h-80 lg:rounded-3xl">
          {business.coverImageUrl && (
            <img
              src={business.coverImageUrl}
              alt=""
              className="size-full object-cover"
              fetchPriority="high"
            />
          )}
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
          <main>
            {/* Card do estabelecimento, por cima da capa */}
            <section className="relative mx-4 -mt-16 rounded-3xl border border-line bg-surface p-5 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.18)] lg:mx-6 lg:-mt-20 lg:p-6">
              <div className="flex items-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex size-14 shrink-0 items-center justify-center rounded-full border border-line bg-tint text-xl font-semibold text-primary lg:size-16 lg:text-2xl"
                >
                  {business.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-xl font-semibold text-ink lg:text-2xl">{business.name}</h1>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${status.open ? "bg-success" : "bg-muted/50"}`}
                    />
                    {status.text}
                  </p>
                </div>
              </div>

              <div
                className="mt-5 grid gap-2"
                style={{ gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))` }}
              >
                {actions.map((a) => (
                  <ActionLink key={a.label} {...a} />
                ))}
              </div>
            </section>

            {/* Celular: chamada para agendar (no computador fica na lateral) */}
            <section className="mx-4 mt-8 lg:hidden">
              <Intro business={business} />
            </section>

            {/* Serviços: faixa lateral no celular, grade no computador */}
            {services.length > 0 && (
              <section className="mt-8 lg:mt-10" aria-labelledby="home-services">
                <div className="mx-4 flex items-center justify-between lg:mx-0">
                  <h2 id="home-services" className="text-lg font-semibold text-ink lg:text-xl">
                    Serviços
                  </h2>
                  <Link
                    to="/agendar"
                    className="flex items-center gap-0.5 rounded-lg py-2 text-sm font-semibold text-primary"
                  >
                    Ver todos
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>

                <ul className="mt-3 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 scrollbar-none lg:grid lg:grid-cols-4 lg:gap-x-4 lg:gap-y-6 lg:overflow-visible lg:px-0">
                  {services.map((s) => (
                    <li key={s.id} className="w-36 shrink-0 snap-start lg:w-auto">
                      <button
                        type="button"
                        onClick={() => startWith(s)}
                        className="group w-full text-left"
                      >
                        <div className="aspect-square overflow-hidden rounded-2xl bg-soft">
                          {s.imageUrl ? (
                            <img
                              src={s.imageUrl}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="flex size-full items-center justify-center text-3xl font-semibold text-primary"
                            >
                              {s.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:text-primary">
                          {s.name}
                        </p>
                        <p className="mt-0.5 text-sm text-muted">
                          {s.priceIsStartingAt && "a partir de "}
                          {formatPrice(s.price)} · {formatDuration(s.durationMinutes)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Celular: horário e endereço no fim (no computador ficam na lateral) */}
            <div className="mx-4 mt-8 space-y-8 lg:hidden">
              <WeekHours business={business} id="home-hours" />
              {business.address && <Address address={business.address} id="home-address" />}
            </div>
          </main>

          {/* Computador: lateral que acompanha a rolagem, com a ação principal sempre à vista */}
          <aside className="hidden lg:sticky lg:top-8 lg:mt-8 lg:block lg:space-y-8">
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.15)]">
              <Intro business={business} />
              <BookButton className="mt-5" />
            </div>
            <WeekHours business={business} id="home-hours-side" />
            {business.address && <Address address={business.address} id="home-address-side" />}
          </aside>
        </div>
      </div>

      {/* Celular: botão fixo embaixo (no computador ele está na lateral) */}
      <footer className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto max-w-md px-4 py-3">
          <BookButton />
        </div>
      </footer>
    </>
  );
}
