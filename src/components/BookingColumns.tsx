import type { ReactNode } from "react";

// Celular: uma coluna (o BookingFooter fica fixo embaixo).
// Computador (lg): conteúdo à esquerda e o card "Seu agendamento" à direita.
export function BookingColumns({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-10 lg:px-8">
      {children}
    </div>
  );
}
