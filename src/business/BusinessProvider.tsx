import { useEffect, useState, type ReactNode } from "react";
import { getBusiness, type Business } from "../api/business";
import { BusinessContext } from "./BusinessContext";

// Carrega os dados do estabelecimento UMA vez, quando o site abre,
// e aplica o tema (cores) e o nome na aba do navegador.
export function BusinessProvider({ children }: { children: ReactNode }) {
    const [business, setBusiness] = useState<Business | null>(null);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0); // muda no "Tentar de novo"

    useEffect(() => {
        let ignore = false;
        getBusiness()
        .then((data) => {
            if (!ignore) setBusiness(data);
        })
        .catch(() => {
            if (!ignore) setError(true);
        });
        return () => {
            ignore = true;
        };
    }, [attempt]);

    // Tema: <html data-theme="rose"> troca as variáveis de cor do globals.css
    useEffect(() => {
        if (!business) return;
        document.documentElement.dataset.theme = business.theme.toLowerCase();
        document.title = `${business.name} · Agende seu horário`;
    }, [business]);

    if (error) {
        return (
            <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
                <p className="text-lg font-semibold text-ink">Não foi possível carregar a página.</p>
                <p className="mt-1 text-muted">Confira a sua conexão e tente de novo.</p>
                <button
                    type="button"
                    onClick={() => {
                        setError(false);
                        setAttempt((n) => n + 1);
                    }}
                    className="mt-6 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-hover"
                >
                    Tentar de novo
                </button>
            </main>
        );
    }

    // Carregando: tela vazia com o fundo do site (evita piscar o nome/cor errados)
    if (!business) {
        return (
            <div role="status" className="flex min-h-dvh items-center justify-center">
                <span className="sr-only">Carregando...</span>
                <span
                    aria-hidden="true"
                    className="size-8 animate-spin rounded-full border-2 border-line border-t-primary"
                />
            </div>
        );
    }

    return (
        <BusinessContext value={{ business, setBusiness }}>
            {children}
        </BusinessContext>
    );
}
