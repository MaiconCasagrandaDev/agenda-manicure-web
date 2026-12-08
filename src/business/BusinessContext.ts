import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { Business } from "../api/business";

export type BusinessContextValue = {
    business: Business;
    // Para o painel atualizar na hora depois de salvar "Meu negócio"
    setBusiness: Dispatch<SetStateAction<Business | null>>;
};

export const BusinessContext = createContext<BusinessContextValue | null>(null);

// Dados do estabelecimento (nome, contato, tema...). O BusinessProvider só
// mostra as telas depois de carregar, então aqui o business sempre existe.
export function useBusiness() {
    const context = useContext(BusinessContext);
    if (!context) {
        throw new Error("useBusiness precisa estar dentro do BusinessProvider");
    }
    return context;
}
