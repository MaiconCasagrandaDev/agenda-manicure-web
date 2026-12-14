import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { getMe, logout } from "../../api/admin";
import { BookingHeader } from "../../components/BookingHeader";
import type { Dispatch, SetStateAction } from "react";

export type AdminOutletContext = {
  setPendingCount: Dispatch<SetStateAction<number>>;
};

const TABS = [
  { to: "/admin", label: "Pedidos", end: true }, // end: só fica ativa em /admin exato
  { to: "/admin/agenda", label: "Agenda", end: false },
  { to: "/admin/bloqueios", label: "Bloqueios", end: false },
  { to: "/admin/ajustes", label: "Ajustes", end: false }, // abre direto em "Meu negócio"
];

// As mesmas abas em dois lugares: embaixo no celular, no cabeçalho no computador
function Tabs({ pendingCount, placement }: { pendingCount: number; placement: "bottom" | "top" }) {
  const top = placement === "top";
  return (
    <>
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            `relative text-center text-sm font-semibold transition ${top ? "px-4 py-2.5" : "py-4"}
            ${isActive ? "text-primary" : "text-muted hover:text-ink"}`
          }
        >
          {({ isActive }) => (
            <>
              {tab.label}
              {tab.label === "Pedidos" && pendingCount > 0 && (
                <span className="ml-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-xs text-white">
                  {pendingCount}
                </span>
              )}
              {/* Risquinho na aba ativa: em cima (celular) ou embaixo (computador) */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute h-0.5 rounded-full bg-primary ${top ? "inset-x-3 -bottom-3" : "inset-x-5 top-0"}`}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </>
  );
}

export function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  // Ao abrir qualquer aba do painel, confere se está logada
  useEffect(() => {
    let ignore = false;

    getMe()
      .then((me) => {
        if (ignore) return;
        if (me) setChecking(false);
        else navigate("/admin/login", { replace: true });
      })
      .catch(() => {
        if (!ignore) setError("Não foi possível conectar ao servidor.");
      });

    return () => {
      ignore = true;
    };
  }, [navigate]);

  async function handleLogout() {
    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch {
      setError("Não foi possível sair. Tente novamente.");
    }
  }

  if (error) return <p className="mx-auto max-w-md px-4 pt-8 text-danger">{error}</p>;
  if (checking) return <p className="mx-auto max-w-md px-4 pt-8 text-muted">Carregando...</p>;

  const context: AdminOutletContext = { setPendingCount };

  // No computador, a Agenda usa a largura toda (mês + dia); as outras abas, uma coluna confortável
  const wideMain = pathname.startsWith("/admin/agenda") ? "lg:max-w-6xl" : "lg:max-w-2xl";

  return (
    <>
      <BookingHeader
        title="Painel"
        panel
        nav={
          <nav aria-label="Painel" className="hidden items-center gap-1 lg:flex">
            <Tabs pendingCount={pendingCount} placement="top" />
          </nav>
        }
        action={
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm font-semibold text-primary lg:ml-4"
          >
            Sair
          </button>
        }
      />

      <main className={`mx-auto max-w-md px-4 pt-6 pb-28 lg:px-8 lg:pt-8 lg:pb-12 ${wideMain}`}>
        {/* Aqui entra a aba atual (Pedidos, Agenda, Bloqueios ou Ajustes) */}
        <Outlet context={context} />
      </main>

      {/* Celular: barra de abas fixa embaixo */}
      <nav aria-label="Painel" className="fixed inset-x-0 bottom-0 border-t border-line bg-surface lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          <Tabs pendingCount={pendingCount} placement="bottom" />
        </div>
      </nav>
    </>
  );
}
