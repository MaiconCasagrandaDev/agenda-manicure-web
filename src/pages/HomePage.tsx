import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import {
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  Clock,
  ListChecks,
  MapPin,
  MessageCircle,
  Navigation,
} from "lucide-react";
import { getServices, type Service } from "../api/services";
import type { Business } from "../api/business";
import { useBooking } from "../booking/BookingContext";
import { SiteFooter } from "../components/SiteFooter";
import { useBusiness } from "../business/BusinessContext";
import { formatDuration, formatPrice } from "../lib/format";
import { nowInBrazil, openStatus, weekSchedule } from "../lib/hours";
import { whatsappLink } from "../lib/whatsapp";

// Quantos serviços aparecem em "Serviços em destaque"
const FEATURED_LIMIT = 6;

// Links externos gratuitos: Google Maps (Maps URLs) e wa.me
const mapsLink = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
const helloLink = (b: Business) => whatsappLink(b.whatsapp, `Olá! Vim pelo site do ${b.name} 😊`);

// Botão principal da página
function BookButton({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/agendar"
      className={`flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-primary-hover active:scale-[0.98] ${className}`}
    >
      <CalendarCheck className="size-5" aria-hidden="true" />
      Agendar horário
    </Link>
  );
}

// Link secundário que abre outro site (sempre <a>, sem passar dados da página)
function OutlineLink({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 font-semibold text-ink transition hover:border-primary hover:bg-tint active:scale-[0.98]"
    >
      <span className="text-primary">{icon}</span>
      {children}
    </a>
  );
}

// Título de seção: palavra pequena em cima + título
function SectionTitle({ id, eyebrow, children }: { id: string; eyebrow: string; children: ReactNode }) {
  return (
    <>
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-1.5 text-2xl font-semibold text-balance text-ink lg:text-3xl">
        {children}
      </h2>
    </>
  );
}

// ---------- 1. Capa ----------

function Hero({ business }: { business: Business }) {
  const status = openStatus(business.hours, business.closedUntil);
  return (
    <header className="lg:mx-auto lg:max-w-6xl lg:px-8 lg:pt-8">
      <div className="relative h-120 overflow-hidden bg-soft lg:h-136 lg:rounded-3xl">
        {business.coverImageUrl && (
          <img
            src={business.coverImageUrl}
            alt=""
            className="absolute inset-0 size-full object-cover"
            fetchPriority="high"
          />
        )}
        {/* Escurece a parte de baixo para o texto branco ficar legível */}
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/75 via-black/30 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-md px-5 pb-7 lg:max-w-none lg:px-12 lg:pb-12">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-ink">
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ${status.open ? "bg-success" : "bg-muted/60"}`}
            />
            {status.text}
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-white lg:text-6xl">{business.name}</h1>
          {business.tagline && (
            <p className="mt-2 max-w-xl text-lg text-pretty text-white/90 lg:text-xl">{business.tagline}</p>
          )}
          <div className="mt-6 hidden gap-3 lg:flex">
            <BookButton />
            <a
              href={helloLink(business)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-white/60 px-5 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              <MessageCircle className="size-5" aria-hidden="true" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

// ---------- 2. Sobre o estúdio ----------

function About({ business }: { business: Business }) {
  if (!business.about) return null;
  const image = business.aboutImageUrl ?? business.coverImageUrl;
  return (
    <section aria-labelledby="home-about" className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
      {image && (
        <div className="aspect-4/3 overflow-hidden rounded-3xl bg-soft lg:aspect-4/5">
          <img src={image} alt="" loading="lazy" className="size-full object-cover" />
        </div>
      )}
      <div className={image ? "mt-6 lg:mt-0" : ""}>
        <SectionTitle id="home-about" eyebrow="Sobre o estúdio">
          Conheça o {business.name}
        </SectionTitle>
        <div className="mt-4 space-y-3 text-pretty text-muted lg:text-lg">
          {business.about.split("\n\n").map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- 3. Serviços em destaque ----------

function FeaturedServices({ services, onPick }: { services: Service[]; onPick: (s: Service) => void }) {
  if (services.length === 0) return null;
  return (
    <section aria-labelledby="home-services">
      <div className="flex items-end justify-between gap-4">
        <div>
          <SectionTitle id="home-services" eyebrow="Serviços">
            Os mais procurados
          </SectionTitle>
        </div>
        <Link
          to="/agendar"
          className="hidden items-center gap-0.5 rounded-lg py-2 font-semibold text-primary lg:flex"
        >
          Ver todos os serviços
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
        {services.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onPick(s)}
              className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-left transition hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="aspect-square w-full overflow-hidden bg-tint lg:aspect-4/3">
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
                    className="flex size-full items-center justify-center text-4xl font-semibold text-primary/70"
                  >
                    {s.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-3 lg:p-4">
                <p className="line-clamp-2 font-semibold leading-snug text-ink group-hover:text-primary">
                  {s.name}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {s.priceIsStartingAt && "a partir de "}
                  <span className="font-semibold text-ink">{formatPrice(s.price)}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {formatDuration(s.durationMinutes)}
                </p>
                <span className="mt-auto hidden items-center gap-0.5 pt-3 text-sm font-semibold text-primary lg:flex">
                  Agendar
                  <ChevronRight className="size-4" aria-hidden="true" />
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <Link
        to="/agendar"
        className="mt-4 flex items-center justify-center gap-0.5 rounded-xl border border-line bg-surface py-3 font-semibold text-primary lg:hidden"
      >
        Ver todos os serviços
        <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

// ---------- 4. Como funciona ----------

function HowItWorks({ business }: { business: Business }) {
  const steps = [
    { icon: ListChecks, title: "Escolha os serviços", text: "Até 3 por horário, com preço e duração à vista." },
    { icon: CalendarDays, title: "Escolha o dia e a hora", text: "Só aparecem os horários livres de verdade." },
    {
      icon: MessageCircle,
      title: "Receba a confirmação",
      text: `${business.professionalName} confirma o seu horário pelo WhatsApp.`,
    },
  ];
  return (
    <section aria-labelledby="home-how" className="rounded-3xl bg-tint px-5 py-8 lg:px-12 lg:py-12">
      <SectionTitle id="home-how" eyebrow="Como funciona">
        Agendar leva menos de um minuto
      </SectionTitle>
      <ol className="mt-6 grid gap-5 lg:mt-8 lg:grid-cols-3 lg:gap-8">
        {steps.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary shadow-sm">
              <step.icon className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-semibold text-ink">
                <span className="text-primary">{i + 1}.</span> {step.title}
              </p>
              <p className="mt-0.5 text-pretty text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------- 5. Horário + Onde estamos ----------

function HoursAndPlace({ business }: { business: Business }) {
  const week = weekSchedule(business.hours);
  const today = nowInBrazil().weekday;
  return (
    // Sem endereço, o horário fica sozinho: coluna mais estreita, sem metade vazia
    <div className={business.address ? "grid gap-10 lg:grid-cols-2 lg:gap-16" : "lg:max-w-xl"}>
      <section aria-labelledby="home-hours">
        <SectionTitle id="home-hours" eyebrow="Horário">
          Quando atendemos
        </SectionTitle>
        <dl className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface">
          {week.map((row) => {
            const isToday = row.weekdays.includes(today);
            return (
              <div key={row.label} className="flex items-start justify-between gap-3 px-4 py-3">
                {/* O nome do dia nunca quebra; se faltar espaço, só o selo "hoje" desce */}
                <dt
                  className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${isToday ? "font-semibold text-ink" : "text-muted"}`}
                >
                  <span className="whitespace-nowrap">{row.label}</span>
                  {isToday && (
                    <span className="rounded-full bg-tint px-2 py-0.5 text-xs font-semibold text-primary">hoje</span>
                  )}
                </dt>
                {/* Cada intervalo inteiro numa linha: empilhados no celular, lado a lado com "·" a partir de sm */}
                <dd
                  className={`flex shrink-0 flex-col items-end tabular-nums text-ink sm:flex-row sm:gap-1.5 ${isToday ? "font-semibold" : ""}`}
                >
                  {row.text.split(" · ").map((block, i) => (
                    <span key={block} className="whitespace-nowrap">
                      {i > 0 && (
                        <>
                          <span className="sr-only">e </span>
                          <span className="hidden text-muted sm:inline" aria-hidden="true">
                            ·{" "}
                          </span>
                        </>
                      )}
                      {block}
                    </span>
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {business.address && (
        <section aria-labelledby="home-place">
          <SectionTitle id="home-place" eyebrow="Onde estamos">
            Venha nos visitar
          </SectionTitle>
          <div className="mt-5 rounded-2xl border border-line bg-surface p-5">
            <p className="flex gap-3 text-ink">
              <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              {business.address}
            </p>
            <div className="mt-5">
              <OutlineLink href={mapsLink(business.address)} icon={<Navigation className="size-5" aria-hidden="true" />}>
                Como chegar
              </OutlineLink>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// ---------- 6. Chamada final ----------

function FinalCall({ business }: { business: Business }) {
  return (
    <section
      aria-labelledby="home-final"
      className="rounded-3xl border border-line bg-surface px-5 py-10 text-center shadow-[0_8px_24px_-12px_rgb(0_0_0/0.15)] lg:py-14"
    >
      <h2 id="home-final" className="text-2xl font-semibold text-balance text-ink lg:text-3xl">
        Seu próximo horário está a poucos toques
      </h2>
      <p className="mx-auto mt-2 max-w-md text-pretty text-muted">
        Escolha o serviço e o melhor horário. Ficou com dúvida? Chame no WhatsApp.
      </p>
      <div className="mx-auto mt-6 flex max-w-xl flex-col gap-3 lg:flex-row lg:justify-center">
        <BookButton className="hidden lg:flex" />
        <OutlineLink href={helloLink(business)} icon={<MessageCircle className="size-5" aria-hidden="true" />}>
          WhatsApp
        </OutlineLink>
      </div>
    </section>
  );
}

// ---------- Página ----------

export function HomePage() {
  const { business } = useBusiness();
  const { setSelectedServices } = useBooking();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    let ignore = false;
    getServices()
      .then((data) => {
        if (!ignore) setServices(data);
      })
      .catch(() => {
        // Sem a lista, a página continua útil: o botão "Agendar" leva aos serviços
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Destaques escolhidos pela profissional; se ela não marcou nenhum, os que têm foto
  const marked = services.filter((s) => s.featured);
  // (os com foto primeiro: sort estável, o resto mantém a ordem)
  const featured = (marked.length > 0 ? marked : services.filter((s) => s.imageUrl))
    .sort((a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl))
    .slice(0, FEATURED_LIMIT);

  // Toque num serviço: já começa o agendamento com ele marcado
  function startWith(service: Service) {
    setSelectedServices([service]);
    navigate("/agendar");
  }

  return (
    <>
      <Hero business={business} />

      <main className="mx-auto max-w-md space-y-14 px-4 pt-10 pb-14 lg:max-w-6xl lg:space-y-24 lg:px-8 lg:pt-20 lg:pb-20">
        <About business={business} />
        <FeaturedServices services={featured} onPick={startWith} />
        <HowItWorks business={business} />
        <HoursAndPlace business={business} />
        <FinalCall business={business} />
      </main>

      <SiteFooter />

      {/* Celular: botão fixo embaixo (no computador ele está na capa e no fim) */}
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto max-w-md px-4 py-3">
          <BookButton className="w-full" />
        </div>
      </div>
    </>
  );
}
