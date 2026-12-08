import { Check } from "lucide-react";
import type { Service } from "../api/services";
import { formatDuration, formatPrice } from "../lib/format";

type ServiceCardProps = {
  service: Service;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
};

export function ServiceCard({
  service,
  selected,
  disabled,
  onToggle,
}: ServiceCardProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={selected}
      className={`flex w-full items-center gap-4 rounded-2xl border p-2.5 text-left transition
        ${selected ? "border-primary bg-tint" : "border-line bg-surface"}
        ${disabled ? "cursor-not-allowed opacity-50" : "hover:border-primary"}`}
    >
      {/* Foto quadrada (ou espaço reservado até as fotos chegarem) */}
      {service.imageUrl ? (
        <img
          src={service.imageUrl}
          alt=""
          className="size-20 shrink-0 rounded-xl object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-soft text-2xl font-semibold text-primary"
        >
          {service.name.charAt(0)}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug text-ink">{service.name}</p>
        <p className="mt-1 text-sm text-muted">
          {service.priceIsStartingAt && "a partir de "}
          {formatPrice(service.price)} · {formatDuration(service.durationMinutes)}
        </p>
      </div>

      {/* Caixinha de marcar */}
      <span
        aria-hidden="true"
        className={`mr-1.5 flex size-6 shrink-0 items-center justify-center rounded-lg border transition
          ${selected ? "border-primary bg-primary text-white" : "border-muted/40 bg-surface"}`}
      >
        {selected && <Check className="size-4" strokeWidth={3} />}
      </span>
    </button>
  );
}
