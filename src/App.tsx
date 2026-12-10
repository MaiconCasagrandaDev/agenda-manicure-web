import { Route, Routes, useLocation } from "react-router";
import { DemoBanner } from "./components/DemoBanner";
import { HomePage } from "./pages/HomePage";
import { ServicesPage } from "./pages/ServicesPage";
import { DateTimePage } from "./pages/DateTimePage";
import { CustomerPage } from "./pages/CustomerPage";
import { ReceiptPage } from "./pages/ReceiptPage";
import { LoginPage } from "./pages/admin/LoginPage";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { PendingPage } from "./pages/admin/PendingPage";
import { AgendaPage } from "./pages/admin/AgendaPage";
import { BlocksPage } from "./pages/admin/BlocksPage";
import { NewBlockPage } from "./pages/admin/NewBlockPage";
import { SettingsPage } from "./pages/admin/SettingsPage";

function App() {
  const { pathname } = useLocation();
  return (
    <>
      {/* Aviso da demo pública só nas telas da cliente (o painel é privado) */}
      {!pathname.startsWith("/admin") && <DemoBanner />}
      <Routes>
        {/* Cliente */}
        <Route path="/" element={<HomePage />} />
        <Route path="/agendar" element={<ServicesPage />} />
        <Route path="/horario" element={<DateTimePage />} />
        <Route path="/seus-dados" element={<CustomerPage />} />
        <Route path="/pedido-recebido" element={<ReceiptPage />} />

        {/* Painel da manicure */}
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<PendingPage />} />
          <Route path="agenda" element={<AgendaPage />} />
          <Route path="bloqueios" element={<BlocksPage />} />
          <Route path="bloqueios/novo" element={<NewBlockPage />} />
          <Route path="ajustes" element={<SettingsPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;