import { useEffect, useState } from "react";
import { Check, Clock } from "lucide-react";
import type { Theme } from "../../api/business";
import { getServices, type Service } from "../../api/services";
import { formatPrice } from "../../lib/format";

const THEMES: { value: Theme; label: string }[] = [
  { value: "NUDE", label: "Nude" },
  { value: "ROSE", label: "Rosé" },
  { value: "PEACH", label: "Pêssego" },
  { value: "SAGE", label: "Sálvia" },
  { value: "GRAPHITE", label: "Grafite" },
];

const themeLabel = (theme: Theme) => THEMES.find((t) => t.value === theme)?.label ?? theme;

type Props = {
  value: Theme;
  onChange: (theme: Theme) => void;
  name: string; // nome e frase vêm do formulário: a prévia acompanha o que ela digita
  tagline: string;
};

// Escolha do tema. Só a PRÉVIA muda na hora (data-theme numa <div>);
// o painel e o site continuam no tema salvo até ela clicar em Salvar.
export function ThemePicker({ value, onChange, name, tagline }: Props) {
  return (
    // Computador: opções à esquerda, prévia à direita
    <div className="space-y-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
      {/* fieldset + radio de verdade: setas do teclado e leitor de tela funcionam sozinhos */}
      <fieldset>
        <legend className="sr-only">Tema do site</legend>
        <div className="grid grid-cols-2 gap-2">
          {THEMES.map((theme) => (
            <label
              key={theme.value}
              className="relative flex min-h-14 cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 transition hover:border-primary has-checked:border-primary has-checked:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="theme"
                id={value === theme.value ? "business-theme" : undefined} // foco do erro cai no marcado
                value={theme.value}
                checked={value === theme.value}
                onChange={() => onChange(theme.value)}
                className="peer sr-only"
              />
              <span className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-ink">{theme.label}</span>
                {/* As bolinhas usam as variáveis do próprio tema, sem repetir as cores aqui */}
                <span data-theme={theme.value.toLowerCase()} className="flex gap-1" aria-hidden="true">
                  <span className="size-4 rounded-full bg-primary" />
                  <span className="size-4 rounded-full border border-black/10 bg-soft" />
                  <span className="size-4 rounded-full border border-black/10 bg-background" />
                </span>
              </span>
              <Check className="size-4 shrink-0 text-primary opacity-0 peer-checked:opacity-100" aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Prévia</p>
        <ThemePreview theme={value} name={name} tagline={tagline} />
      </div>
    </div>
  );
}

// Miniatura do site da cliente. É só ilustração: nada aqui é clicável.
function ThemePreview({ theme, name, tagline }: { theme: Theme; name: string; tagline: string }) {
  const services = usePreviewServices();

  return (
    <div
      data-theme={theme.toLowerCase()}
      role="img"
      aria-label={`Prévia do site com o tema ${themeLabel(theme)}`}
      className="pointer-events-none overflow-hidden rounded-2xl border border-line bg-background text-ink select-none"
    >
      <div className="bg-soft px-4 py-5">
        <p className="text-lg leading-tight font-semibold">{name.trim() || "Seu estúdio"}</p>
        {tagline.trim() && <p className="mt-1 line-clamp-2 text-sm text-ink/80">{tagline}</p>}
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold">
          <span className="size-2 rounded-full bg-success" />
          Aberto agora
        </span>
      </div>

      <div className="space-y-4 p-4">
        <div className="grid grid-cols-2 gap-2">
          {services.map((service, i) => {
            const picked = i === 0; // o primeiro aparece marcado, para mostrar a cor de seleção
            return (
              <div
                key={service.name}
                className={`overflow-hidden rounded-xl border ${picked ? "border-primary bg-tint" : "border-line bg-surface"}`}
              >
                <div className="relative aspect-4/3 bg-soft">
                  {service.imageUrl && (
                    <img src={service.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
                  )}
                  {picked && (
                    <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <div className="px-2.5 py-2">
                  <p className="truncate text-sm font-semibold">{service.name}</p>
                  <p className="text-xs font-semibold text-primary">{service.price}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          <span className="rounded-full bg-primary px-3 py-1.5 text-white">Hoje</span>
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-muted">Amanhã</span>
          <span className="flex items-center gap-1 rounded-full bg-tint px-3 py-1.5 text-primary">
            <Clock className="size-3" />
            09:00
          </span>
        </div>

        <div className="rounded-xl bg-primary py-3 text-center text-sm font-semibold text-white">Agendar horário</div>
      </div>
    </div>
  );
}

type PreviewService = { name: string; price: string; imageUrl: string | null };

const FALLBACK: PreviewService[] = [
  { name: "Mão", price: "R$ 35,00", imageUrl: null },
  { name: "Pé", price: "R$ 40,00", imageUrl: null },
];

// Dois serviços de verdade (destaques com foto primeiro). Se falhar, usa exemplos.
function usePreviewServices() {
  const [services, setServices] = useState<PreviewService[]>(FALLBACK);

  useEffect(() => {
    let ignore = false;
    getServices()
      .then((list: Service[]) => {
        if (ignore) return;
        const sorted = [...list].sort(
          (a, b) => Number(b.featured) - Number(a.featured) || Number(!!b.imageUrl) - Number(!!a.imageUrl),
        );
        const picked = sorted.slice(0, 2).map((s) => ({
          name: s.name,
          price: `${s.priceIsStartingAt ? "a partir de " : ""}${formatPrice(s.price)}`,
          imageUrl: s.imageUrl,
        }));
        if (picked.length === 2) setServices(picked);
      })
      .catch(() => {}); // a prévia segue com os exemplos
    return () => {
      ignore = true;
    };
  }, []);

  return services;
}
