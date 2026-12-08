import { toApiError } from "./errors";

export type Theme = "NUDE" | "ROSE" | "PEACH" | "SAGE" | "GRAPHITE";

// Uma faixa do horário de atendimento (ex.: segunda 09:00–12:00)
export type WorkingHours = {
    weekday: number; // 0 = domingo ... 6 = sábado
    startMinute: number; // 540 = 09:00
    endMinute: number; // 720 = 12:00
};

// Formato do GET /business
export type Business = {
    name: string;
    professionalName: string;
    whatsapp: string; // "+5554999991234"
    instagram: string | null; // sem o @
    address: string | null;
    coverImageUrl: string | null;
    tagline: string | null;
    about: string | null; // parágrafos separados por linha em branco
    aboutImageUrl: string | null;
    theme: Theme;
    hours: WorkingHours[];
    closedUntil: string | null; // bloqueio (férias, folga) valendo agora: até quando
};

const API_URL = import.meta.env.VITE_API_URL;

export async function getBusiness(): Promise<Business> {
    const response = await fetch(`${API_URL}/business`);
    if (!response.ok) throw await toApiError(response);
    return response.json();
}
