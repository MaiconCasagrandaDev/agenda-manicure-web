import { BookingColumns } from "../components/BookingColumns";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createAppointment } from "../api/appointments";
import { ApiError } from "../api/errors";
import { useBooking } from "../booking/BookingContext";
import { BookingFooter } from "../components/BookingFooter";
import { BookingHeader } from "../components/BookingHeader";
import { TextField } from "../components/TextField";
import { Info } from "lucide-react";
import { IS_DEMO } from "../lib/demo";
import { formatPrice, formatSlotDate } from "../lib/format";
import { formatBrazilianMobile, parseBrazilianMobile } from "../lib/phone";

const FORM_ID = "customer-form";

type Errors = { firstName?: string; lastName?: string; phone?: string };

// Letras (inclusive com acento), espaço, hífen e apóstrofo. Ex.: "Ana Maria", "D'Ávila"
const NAME_PATTERN = /^\p{L}[\p{L}' -]*$/u;

function validateName(value: string) {
  const name = value.trim();
  if (name.length < 2) return "Preencha com pelo menos 2 letras.";
  if (name.length > 50) return "Use no máximo 50 caracteres.";
  if (!NAME_PATTERN.test(name)) return "Use só letras.";
  return undefined;
}

export function CustomerPage() {
  const {
    selectedServices,
    setSelectedServices,
    slot,
    setSlot,
    customer,
    setCustomer,
    setReceipt,
  } = useBooking();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(customer?.firstName ?? "");
  const [lastName, setLastName] = useState(customer?.lastName ?? "");
  const [phone, setPhone] = useState(
    customer ? formatBrazilianMobile(customer.phone.slice(3)) : "",
  );
  const [whatsappOptIn, setWhatsappOptIn] = useState(
    customer?.whatsappOptIn ?? false,
  );
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Sem serviço ou sem horário: volta para o começo do fluxo
  if (selectedServices.length === 0 || !slot) {
    return (
      <main className="mx-auto max-w-md px-4 pt-8">
        <p className="text-muted">Faltam informações do agendamento.</p>
        <Link to="/agendar" className="mt-2 inline-block font-semibold text-primary">
          Começar de novo
        </Link>
      </main>
    );
  }

  // Resumo do pedido para o rodapé
  const totalCents = selectedServices.reduce(
    (sum, s) => sum + Math.round(Number(s.price) * 100),
    0,
  );
  const hasStartingAt = selectedServices.some((s) => s.priceIsStartingAt);

  // Aplica a máscara só quando ela sai do campo (evita o cursor pular)
  function handlePhoneBlur() {
    const digits = parseBrazilianMobile(phone);
    if (digits) setPhone(formatBrazilianMobile(digits));
  }

  async function handleSubmit() {
    if (submitting || !slot) return; // evita enviar duas vezes

    const phoneDigits = parseBrazilianMobile(phone);
    const newErrors: Errors = {
      firstName: validateName(firstName),
      lastName: validateName(lastName),
      phone: phoneDigits
        ? undefined
        : "Informe um celular com DDD. Ex.: (54) 99999-1234",
    };
    setErrors(newErrors);
    if (newErrors.firstName || newErrors.lastName || !phoneDigits) return;

    const customerData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: `+55${phoneDigits}`,
      whatsappOptIn,
    };
    setCustomer(customerData); // fica salvo para um próximo agendamento

    setSubmitError(null);
    setSubmitting(true);
    try {
      const created = await createAppointment({
        serviceIds: selectedServices.map((s) => s.id),
        date: slot.date,
        time: slot.time,
        customer: customerData,
      });

      setReceipt({ ...created, hasStartingAt });
      // Limpa o pedido: "voltar" não reenvia o mesmo agendamento
      setSelectedServices([]);
      setSlot(null);
      navigate("/pedido-recebido", { replace: true });
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Sem conexão com o servidor. Tente novamente.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <BookingHeader wide backTo="/horario" />

      <BookingColumns>
      <main className="px-4 lg:px-0 lg:pb-16 pt-6 pb-32">
        <h1 className="text-2xl font-semibold text-ink">Seus dados</h1>
        <p className="mt-2 text-muted">Para confirmarmos o seu horário.</p>

        {/* Demo pública: reforça para não digitar dados reais bem onde eles seriam digitados */}
        {IS_DEMO && (
          <p className="mt-5 flex gap-2.5 rounded-2xl border border-line bg-tint p-4 text-sm text-ink">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Isto é uma demonstração:</strong> use um nome e um celular de
              teste, ex.: Maria Teste · <span className="whitespace-nowrap">(11) 99999-0000</span>
            </span>
          </p>
        )}

        <form
          id={FORM_ID}
          noValidate
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault(); // impede o navegador de recarregar a página
            handleSubmit();
          }}
        >
          <TextField
            id="firstName"
            label="Nome"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            error={errors.firstName}
          />
          <TextField
            id="lastName"
            label="Sobrenome"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            error={errors.lastName}
          />
          <TextField
            id="phone"
            label="Celular (WhatsApp)"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(54) 99999-1234"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={handlePhoneBlur}
            error={errors.phone}
          />

          {/* Começa desmarcada: o consentimento precisa ser ativo */}
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-primary"
              checked={whatsappOptIn}
              onChange={(e) => setWhatsappOptIn(e.target.checked)}
            />
            Quero receber a confirmação e o lembrete do horário pelo WhatsApp
          </label>

          <p className="text-xs text-muted">
            Seus dados são usados só para o seu agendamento.
          </p>

          {/* Erro vindo da API, ex.: horário já reservado ou fora do atendimento */}
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-ink"
            >
              {submitError}{" "}
              <Link to="/horario" className="font-semibold text-primary">
                Trocar horário
              </Link>
            </div>
          )}
        </form>
      </main>

      {/* O botão do rodapé envia o formulário acima (pelo FORM_ID) */}
      <BookingFooter
        formId={FORM_ID}
        disabled={submitting}
        label={submitting ? "Enviando..." : "Agendar"}
      >
        <p className="font-semibold text-ink">
          {formatSlotDate(slot.date)} · {slot.time}
        </p>
        <p className="truncate text-muted">
          {selectedServices.map((s) => s.name).join(", ")} ·{" "}
          {hasStartingAt && "a partir de "}
          {formatPrice(totalCents / 100)}
        </p>
      </BookingFooter>
      </BookingColumns>
    </>
  );
}
