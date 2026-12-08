import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/figtree"; // fonte instalada no projeto (sem depender do Google)
import "./styles/globals.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router";
import { BookingProvider } from "./booking/BookingProvider";
import { BusinessProvider } from "./business/BusinessProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      {/* Primeiro o estabelecimento (nome, tema): todas as telas usam */}
      <BusinessProvider>
        <BookingProvider>
          <App />
        </BookingProvider>
      </BusinessProvider>
    </BrowserRouter>
  </StrictMode>,
);
