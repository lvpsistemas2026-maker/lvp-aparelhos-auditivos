import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";
import LVPLayout from "./components/LVPLayout";
import { Loader2 } from "lucide-react";
import { getLoginUrl } from "./const";

// Pages
import Dashboard from "./pages/Dashboard";
import ClientesLista from "./pages/clientes/ClientesLista";
import ClienteForm from "./pages/clientes/ClienteForm";
import ClienteDetalhe from "./pages/clientes/ClienteDetalhe";
import AparelhosLista from "./pages/estoque/AparelhosLista";
import AparelhoModelos from "./pages/estoque/AparelhoModelos";
import AcessoriosLista from "./pages/estoque/AcessoriosLista";
import AgendaPage from "./pages/agenda/AgendaPage";
import OrcamentosLista from "./pages/orcamentos/OrcamentosLista";
import OrcamentoForm from "./pages/orcamentos/OrcamentoForm";
import OrcamentoDetalhe from "./pages/orcamentos/OrcamentoDetalhe";
import FinanceiroPage from "./pages/financeiro/FinanceiroPage";
import ConfiguracoesPage from "./pages/configuracoes/ConfiguracoesPage";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">LVP</span>
          </div>
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <AuthGuard>
      <LVPLayout>
        <Switch>
          <Route path="/" component={Dashboard} />
          {/* Clientes */}
          <Route path="/clientes" component={ClientesLista} />
          <Route path="/clientes/novo" component={ClienteForm} />
          <Route path="/clientes/:id/editar" component={ClienteForm} />
          <Route path="/clientes/:id" component={ClienteDetalhe} />
          {/* Estoque */}
          <Route path="/estoque/aparelhos" component={AparelhosLista} />
          <Route path="/estoque/aparelhos/modelos" component={AparelhoModelos} />
          <Route path="/estoque/acessorios" component={AcessoriosLista} />
          {/* Agenda */}
          <Route path="/agenda" component={AgendaPage} />
          {/* Orçamentos */}
          <Route path="/orcamentos" component={OrcamentosLista} />
          <Route path="/orcamentos/novo" component={OrcamentoForm} />
          <Route path="/orcamentos/:id/editar" component={OrcamentoForm} />
          <Route path="/orcamentos/:id" component={OrcamentoDetalhe} />
          {/* Financeiro */}
          <Route path="/financeiro" component={FinanceiroPage} />
          {/* Configurações */}
          <Route path="/configuracoes" component={ConfiguracoesPage} />
          <Route path="/configuracoes/:tab" component={ConfiguracoesPage} />
          {/* 404 */}
          <Route component={NotFound} />
        </Switch>
      </LVPLayout>
    </AuthGuard>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster richColors position="top-right" />
          <AppRoutes />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
