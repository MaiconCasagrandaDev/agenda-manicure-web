import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import {
  BusinessValidationError,
  getBusinessSettings,
  saveBusinessSettings,
  type BusinessFieldErrors,
  type BusinessSettings,
} from "../../api/adminBusiness";
import type { Theme } from "../../api/business";
import { ApiError } from "../../api/errors";
import { useBusiness } from "../../business/BusinessContext";
import { TextAreaField } from "../../components/TextAreaField";
import { TextField } from "../../components/TextField";
import { formatBrazilianMobile, parseBrazilianMobile } from "../../lib/phone";
import { ThemePicker } from "./ThemePicker";

// Campos que a tela edita. As fotos não aparecem aqui (ficam para depois),
// mas são devolvidas à API como vieram.
type Form = {
  name: string;
  professionalName: string;
  whatsapp: string; // como ela digita: "(54) 99999-1234"
  instagram: string;
  address: string;
  tagline: string;
  about: string;
  theme: Theme;
};

// Ordem dos campos na tela: usada para focar o primeiro erro
const FIELD_ORDER: (keyof Form)[] = ["name", "professionalName", "whatsapp", "instagram", "address", "tagline", "about", "theme"];

function toForm(s: BusinessSettings): Form {
  return {
    name: s.name,
    professionalName: s.professionalName,
    whatsapp: formatBrazilianMobile(s.whatsapp.replace(/^\+55/, "")),
    instagram: s.instagram ? `@${s.instagram}` : "",
    address: s.address ?? "",
    tagline: s.tagline ?? "",
    about: s.about ?? "",
    theme: s.theme,
  };
}

const sameForm = (a: Form, b: Form) => FIELD_ORDER.every((key) => a[key] === b[key]);

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold text-ink">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function SettingsPage() {
  const { setBusiness } = useBusiness();
  const [saved, setSaved] = useState<BusinessSettings | null>(null); // o que está no banco
  const [form, setForm] = useState<Form | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [errors, setErrors] = useState<BusinessFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    let ignore = false;
    getBusinessSettings()
      .then((data) => {
        if (ignore) return;
        setSaved(data);
        setForm(toForm(data));
      })
      .catch(() => {
        if (!ignore) setLoadError(true);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const dirty = saved !== null && form !== null && !sameForm(form, toForm(saved));

  // Fechar ou recarregar a página com alterações não salvas: o navegador pergunta antes
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (loadError) return <p className="text-danger">Não foi possível carregar os dados. Recarregue a página.</p>;
  if (!saved || !form) return <p className="text-muted">Carregando...</p>;

  // Atualiza um campo e apaga o erro e o "salvo" dele
  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setJustSaved(false);
  }

  function focusFirstError(fieldErrors: BusinessFieldErrors) {
    const first = FIELD_ORDER.find((key) => fieldErrors[key]);
    if (first) document.getElementById(`business-${first}`)?.focus();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form || !saved || saving || !dirty) return;

    // O celular é conferido aqui (a API espera +55 + DDD + número)
    const phoneDigits = parseBrazilianMobile(form.whatsapp);
    if (!phoneDigits) {
      const phoneError = { whatsapp: "Informe um celular com DDD. Ex.: (54) 99999-1234" };
      setErrors(phoneError);
      focusFirstError(phoneError);
      return;
    }

    setSubmitError(null);
    setSaving(true);
    try {
      const result = await saveBusinessSettings({
        ...saved, // fotos: exatamente como vieram
        name: form.name,
        professionalName: form.professionalName,
        whatsapp: `+55${phoneDigits}`,
        instagram: form.instagram || null,
        address: form.address || null,
        tagline: form.tagline || null,
        about: form.about || null,
        theme: form.theme,
      });
      setSaved(result);
      setForm(toForm(result)); // mostra como a API guardou (sem espaços sobrando etc.)
      setErrors({});
      setJustSaved(true);
      // O site (Início, rodapé, mensagens) passa a usar os dados novos sem recarregar.
      // O tema também: o BusinessProvider troca o data-theme do <html> e o painel muda de cor
      setBusiness((current) => (current ? { ...current, ...result } : current));
    } catch (err) {
      if (err instanceof BusinessValidationError) {
        setErrors(err.fields);
        setSubmitError(err.message);
        focusFirstError(err.fields);
      } else {
        setSubmitError(err instanceof ApiError ? err.message : "Sem conexão com o servidor. Tente novamente.");
      }
    } finally {
      setSaving(false);
    }
  }

  const firstName = form.professionalName.trim().split(/\s+/)[0];

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Meu negócio</h1>
          <p className="mt-1 text-muted">O que as clientes veem no site.</p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 shrink-0 items-center gap-0.5 text-sm font-semibold text-primary hover:underline"
        >
          Ver meu site
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>

      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Card title="Estabelecimento">
          <TextField
            id="business-name"
            label="Nome do estabelecimento"
            value={form.name}
            maxLength={60}
            autoComplete="organization"
            onChange={(e) => update("name", e.target.value)}
            error={errors.name}
          />
          <TextField
            id="business-professionalName"
            label="Seu nome"
            value={form.professionalName}
            maxLength={40}
            autoComplete="given-name"
            onChange={(e) => update("professionalName", e.target.value)}
            error={errors.professionalName}
            hint={
              firstName
                ? `Aparece para as clientes: "A ${firstName} vai confirmar o seu horário".`
                : "Aparece nas mensagens para as clientes."
            }
          />
        </Card>

        <Card title="Contato">
          <TextField
            id="business-whatsapp"
            label="WhatsApp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={form.whatsapp}
            maxLength={20}
            onChange={(e) => update("whatsapp", e.target.value)}
            onBlur={() => {
              const digits = parseBrazilianMobile(form.whatsapp);
              if (digits) update("whatsapp", formatBrazilianMobile(digits));
            }}
            error={errors.whatsapp}
            hint="As clientes falam com você por este número."
          />
          <TextField
            id="business-instagram"
            label="Instagram (opcional)"
            value={form.instagram}
            maxLength={31}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="@seuestudio"
            onChange={(e) => update("instagram", e.target.value)}
            error={errors.instagram}
          />
          <TextField
            id="business-address"
            label="Endereço (opcional)"
            value={form.address}
            maxLength={150}
            autoComplete="street-address"
            placeholder="Rua, número · Bairro · Cidade"
            onChange={(e) => update("address", e.target.value)}
            error={errors.address}
            hint={'Vira o botão "Como chegar", que abre o mapa.'}
          />
        </Card>

        <Card title="Página inicial" description="Os textos da tela Início do seu site.">
          <TextField
            id="business-tagline"
            label="Frase da capa (opcional)"
            value={form.tagline}
            maxLength={80}
            placeholder="Unhas bem-feitas, com hora marcada"
            onChange={(e) => update("tagline", e.target.value)}
            error={errors.tagline}
            hint="Aparece na foto de capa, embaixo do nome. Até 80 caracteres."
          />
          <TextAreaField
            id="business-about"
            label="Sobre o estúdio (opcional)"
            value={form.about}
            maxLength={500}
            rows={7}
            onChange={(e) => update("about", e.target.value)}
            error={errors.about}
            hint="Deixe uma linha em branco entre os parágrafos. Vazio: a seção Sobre não aparece."
          />
        </Card>

        <Card title="Aparência" description="As cores do seu site. A prévia muda na hora; o site, só depois de salvar.">
          <ThemePicker
            value={form.theme}
            onChange={(theme) => update("theme", theme)}
            name={form.name}
            tagline={form.tagline}
          />
          {errors.theme && <p className="text-sm text-danger">{errors.theme}</p>}
        </Card>

        {/* Barra de salvar: gruda embaixo, logo acima das abas do painel */}
        <div className="sticky bottom-13.25 -mx-4 lg:bottom-0 border-t border-line bg-background/95 px-4 py-3 backdrop-blur">
          {submitError && (
            <p role="alert" className="mb-2 text-sm text-danger">
              {submitError}
            </p>
          )}
          {/* role="status" sempre presente: o leitor de tela anuncia quando o texto aparece */}
          <p role="status" className="text-sm font-semibold text-ink empty:hidden">
            {justSaved && !dirty && (
              <span className="mb-2 flex items-center gap-1.5">
                <Check className="size-4 text-success" aria-hidden="true" />
                Alterações salvas
              </span>
            )}
          </p>
          <button
            type="submit"
            disabled={!dirty || saving}
            className="w-full rounded-xl bg-primary py-3.5 font-semibold text-white transition hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Salvando..." : dirty ? "Salvar alterações" : "Nada para salvar"}
          </button>
        </div>
      </form>
    </>
  );
}
