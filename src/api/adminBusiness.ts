import { ApiError, toApiError } from "./errors";
import type { Theme } from "./business";

const API_URL = import.meta.env.VITE_API_URL;

// Formato do GET/PUT /admin/business (sem o horário de atendimento)
export type BusinessSettings = {
    name: string;
    professionalName: string;
    whatsapp: string; // "+5554999991234"
    instagram: string | null;
    address: string | null;
    coverImageUrl: string | null;
    tagline: string | null;
    about: string | null;
    aboutImageUrl: string | null;
    theme: Theme;
};

export type BusinessFieldErrors = Partial<Record<keyof BusinessSettings, string>>;

// 400 da API: além da mensagem geral, traz o erro de cada campo
export class BusinessValidationError extends ApiError {
    fields: BusinessFieldErrors;
    constructor(message: string, fields: BusinessFieldErrors) {
        super(message, 400);
        this.fields = fields;
    }
}

export async function getBusinessSettings(): Promise<BusinessSettings> {
    const response = await fetch(`${API_URL}/admin/business`, { credentials: "include" });
    if (!response.ok) throw await toApiError(response);
    return response.json();
}

// A API grava TODOS os campos de uma vez: quem chama precisa mandar também
// os que a tela não mostra (fotos e tema), senão eles seriam apagados
export async function saveBusinessSettings(data: BusinessSettings): Promise<BusinessSettings> {
    const response = await fetch(`${API_URL}/admin/business`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (response.status === 400) {
        const body = await response.json().catch(() => null);
        throw new BusinessValidationError(
            body?.error ?? "Confira os campos destacados.",
            body?.fields ?? {},
        );
    }
    if (!response.ok) throw await toApiError(response);
    return response.json();
}
