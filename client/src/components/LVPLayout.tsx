import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  LayoutDashboard,
  Users,
  Package,
  Headphones,
  Calendar,
  FileText,
  DollarSign,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Bell,
  AlertTriangle,
  ShieldCheck,
  Building2,
} from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  roles?: string[];
  children?: { label: string; href: string }[];
};

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Clientes",
    href: "/clientes",
    icon: Users,
  },
  {
    label: "Estoque",
    href: "/estoque/aparelhos",
    icon: Headphones,
    children: [
      { label: "Aparelhos Auditivos", href: "/estoque/aparelhos" },
      { label: "Modelos & Marcas", href: "/estoque/aparelhos/modelos" },
      { label: "Acessórios", href: "/estoque/acessorios" },
    ],
  },
  {
    label: "Agenda",
    href: "/agenda",
    icon: Calendar,
  },
  {
    label: "Orçamentos",
    href: "/orcamentos",
    icon: FileText,
  },
  {
    label: "Financeiro",
    href: "/financeiro",
    icon: DollarSign,
    roles: ["admin", "financeiro"],
  },
  {
    label: "Configurações",
    href: "/configuracoes",
    icon: Settings,
    roles: ["admin"],
  },
];

const roleLabels: Record<string, string> = {
  admin: "Administrador",
  vendedor: "Vendedor",
  financeiro: "Financeiro",
  secretaria: "Secretária",
};

const roleColors: Record<string, string> = {
  admin: "bg-amber-100 text-amber-800",
  vendedor: "bg-blue-100 text-blue-800",
  financeiro: "bg-green-100 text-green-800",
  secretaria: "bg-purple-100 text-purple-800",
};

interface LVPLayoutProps {
  children: React.ReactNode;
}

export default function LVPLayout({ children }: LVPLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>(["/estoque/aparelhos"]);
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: estoqueStats } = trpc.estoque.dashboardStats.useQuery();

  const toggleExpanded = (href: string) => {
    setExpandedItems(prev =>
      prev.includes(href) ? prev.filter(h => h !== href) : [...prev, href]
    );
  };

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  const filteredNavItems = navItems.filter(item => {
    if (!item.roles) return true;
    return item.roles.includes(user?.role ?? "");
  });

  const alertasEstoque = estoqueStats?.alertasEstoque ?? 0;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 px-4 py-5 border-b border-sidebar-border",
        collapsed && "justify-center px-3"
      )}>
        <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center flex-shrink-0">
          <Headphones className="w-5 h-5 text-sidebar-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sidebar-foreground font-semibold text-sm leading-tight truncate">LVP Auditivos</p>
            <p className="text-sidebar-foreground/50 text-xs truncate">Sistema de Gestão</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = expandedItems.includes(item.href);
          const badge = item.label === "Estoque" && alertasEstoque > 0 ? alertasEstoque : undefined;

          if (collapsed) {
            return (
              <Tooltip key={item.href} delayDuration={0}>
                <TooltipTrigger asChild>
                  <Link href={item.href}>
                    <button
                      className={cn(
                        "w-full flex items-center justify-center p-2.5 rounded-lg transition-all duration-150",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                      )}
                    >
                      <div className="relative">
                        <Icon className="w-5 h-5" />
                        {badge && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                            {badge > 9 ? "9+" : badge}
                          </span>
                        )}
                      </div>
                    </button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" className="font-medium">{item.label}</TooltipContent>
              </Tooltip>
            );
          }

          return (
            <div key={item.href}>
              {hasChildren ? (
                <button
                  onClick={() => toggleExpanded(item.href)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-left",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  )}
                >
                  <div className="relative flex-shrink-0">
                    <Icon className="w-4.5 h-4.5" />
                    {badge && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                        {badge > 9 ? "9+" : badge}
                      </span>
                    )}
                  </div>
                  <span className="flex-1 text-sm font-medium">{item.label}</span>
                  {badge && (
                    <Badge variant="destructive" className="h-5 text-[10px] px-1.5">{badge}</Badge>
                  )}
                  <ChevronRight className={cn(
                    "w-3.5 h-3.5 transition-transform duration-200 flex-shrink-0",
                    isExpanded && "rotate-90"
                  )} />
                </button>
              ) : (
                <Link href={item.href}>
                  <button
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-left",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                    <span className="flex-1 text-sm font-medium">{item.label}</span>
                  </button>
                </Link>
              )}

              {/* Subitens */}
              {hasChildren && isExpanded && (
                <div className="ml-4 mt-0.5 space-y-0.5 border-l border-sidebar-border pl-3">
                  {item.children!.map(child => (
                    <Link key={child.href} href={child.href}>
                      <button
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-md text-xs transition-all duration-150",
                          location === child.href
                            ? "text-sidebar-primary font-semibold"
                            : "text-sidebar-foreground/60 hover:text-sidebar-foreground"
                        )}
                      >
                        {child.label}
                      </button>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User Section */}
      <div className={cn(
        "border-t border-sidebar-border p-3",
        collapsed && "flex justify-center"
      )}>
        {collapsed ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <button
                onClick={logout}
                className="p-2 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Sair</TooltipContent>
          </Tooltip>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-sidebar-accent/50 transition-all text-left">
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs font-semibold">
                    {user?.name?.slice(0, 2).toUpperCase() ?? "??"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sidebar-foreground text-xs font-medium truncate">{user?.name ?? "Usuário"}</p>
                  <p className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full inline-block mt-0.5", roleColors[user?.role ?? ""] ?? "bg-gray-100 text-gray-700")}>
                    {roleLabels[user?.role ?? ""] ?? user?.role}
                  </p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className="w-52">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Sair do sistema
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar Desktop */}
      <aside
        className={cn(
          "hidden lg:flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out flex-shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <SidebarContent />
        {/* Toggle collapse */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-full z-10 w-5 h-10 bg-sidebar border border-sidebar-border rounded-r-md flex items-center justify-center text-sidebar-foreground/50 hover:text-sidebar-foreground transition-all"
          style={{ left: collapsed ? "3.75rem" : "14.75rem" }}
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-sidebar flex flex-col h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Bar */}
        <header className="h-14 border-b border-border bg-card flex items-center gap-4 px-4 lg:px-6 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex-1" />

          {/* Alertas */}
          {alertasEstoque > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/estoque/acessorios">
                  <Button variant="ghost" size="icon" className="relative text-amber-600 hover:text-amber-700 hover:bg-amber-50">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                      {alertasEstoque > 9 ? "9+" : alertasEstoque}
                    </span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>{alertasEstoque} acessório(s) com estoque baixo</TooltipContent>
            </Tooltip>
          )}

          {/* User badge */}
          <div className="hidden sm:flex items-center gap-2">
            <span className={cn("text-xs font-medium px-2 py-1 rounded-full", roleColors[user?.role ?? ""] ?? "bg-gray-100 text-gray-700")}>
              {roleLabels[user?.role ?? ""] ?? user?.role}
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
