// Demo pública do portfólio: VITE_DEMO_MODE=true liga os avisos de demonstração.
// Numa instalação de verdade fica desligado e nada disso aparece.
export const IS_DEMO = import.meta.env.VITE_DEMO_MODE === "true";

export const PORTFOLIO_URL = "https://portifolio-maicon-sepia.vercel.app/";

// Contato do desenvolvedor: só aparece na faixa "Quero no meu negócio" da demo
export const DEVELOPER_WHATSAPP = "+5554996229897";
export const DEVELOPER_MESSAGE =
  "Olá, Maicon! Vi a demonstração da agenda online e quero um sistema assim no meu negócio.";
