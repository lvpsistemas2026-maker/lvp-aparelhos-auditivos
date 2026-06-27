import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Users, Headphones, Calendar, FileText, DollarSign,
  TrendingUp, AlertTriangle, CheckCircle, Clock, ArrowRight,
  Package
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { useState } from "react";
import { cn } from "@/lib/utils";

const COLORS = ["#1e3a5f", "#2563eb", "#d97706", "#7c3aed", "#059669"];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function StatCard({
  title, value, subtitle, icon: Icon, trend, color, href
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: { value: number; label: string };
  color: string;
  href?: string;
}) {
  const content = (
    <Card className="hover:shadow-md transition-shadow cursor-pointer group">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", color)}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
        {trend && (
          <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-xs text-emerald-600 font-medium">{trend.value > 0 ? "+" : ""}{trend.value}%</span>
            <span className="text-xs text-muted-foreground">{trend.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (href) return <Link href={href}>{content}</Link>;
  return content;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [periodo] = useState("mes");

  const { data: estoqueStats } = trpc.estoque.dashboardStats.useQuery();
  const { data: agendaHoje } = trpc.agenda.statsHoje.useQuery();
  const { data: orcStats } = trpc.orcamentos.stats.useQuery();
  const { data: finStats } = trpc.financeiro.dashboard.useQuery({});

  const canViewFinanceiro = user?.role === "admin" || user?.role === "financeiro";

  const chartData = finStats?.porMes ?? [];
  const pieData = finStats?.porTipo ?? [];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Bem-vindo, {user?.name?.split(" ")[0]}. Aqui está o resumo do sistema.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Consultas Hoje"
          value={agendaHoje?.total ?? 0}
          subtitle={`${agendaHoje?.confirmadas ?? 0} confirmadas · ${agendaHoje?.realizadas ?? 0} realizadas`}
          icon={Calendar}
          color="bg-blue-600"
          href="/agenda"
        />
        <StatCard
          title="Aparelhos Disponíveis"
          value={estoqueStats?.aparelhosDisponiveis ?? 0}
          subtitle={estoqueStats?.alertasEstoque ? `${estoqueStats.alertasEstoque} alertas de estoque` : "Estoque normal"}
          icon={Headphones}
          color="bg-primary"
          href="/estoque/aparelhos"
        />
        <StatCard
          title="Orçamentos Ativos"
          value={(orcStats?.rascunho ?? 0) + (orcStats?.aprovados ?? 0)}
          subtitle={`${orcStats?.concluidos ?? 0} concluídos no total`}
          icon={FileText}
          color="bg-amber-600"
          href="/orcamentos"
        />
        {canViewFinanceiro && (
          <StatCard
            title="Receita Total"
            value={formatCurrency(finStats?.totalReceitas ?? 0)}
            subtitle={`${formatCurrency(finStats?.receitasPendentes ?? 0)} pendente`}
            icon={DollarSign}
            color="bg-emerald-600"
            href="/financeiro"
          />
        )}
        {!canViewFinanceiro && (
          <StatCard
            title="Total de Clientes"
            value="—"
            subtitle="Acesso restrito"
            icon={Users}
            color="bg-violet-600"
            href="/clientes"
          />
        )}
      </div>

      {/* Alertas */}
      {(estoqueStats?.alertasEstoque ?? 0) > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-amber-900">
                  {estoqueStats!.alertasEstoque} acessório(s) com estoque abaixo do mínimo
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {estoqueStats!.acessoriosAlerta.slice(0, 5).map((a: any) => (
                    <Badge key={a.id} variant="outline" className="text-xs border-amber-300 text-amber-800 bg-white">
                      {a.nome}: {a.estoqueAtual}/{a.estoqueMinimo}
                    </Badge>
                  ))}
                </div>
              </div>
              <Link href="/estoque/acessorios">
                <Button variant="outline" size="sm" className="border-amber-300 text-amber-800 hover:bg-amber-100 flex-shrink-0">
                  Ver estoque
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Receitas por mês */}
        {canViewFinanceiro && (
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Receitas por Período</CardTitle>
              <CardDescription className="text-xs">Evolução das receitas confirmadas</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1e3a5f" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#1e3a5f" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `R$${(v/1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Area type="monotone" dataKey="valor" stroke="#1e3a5f" fill="url(#colorReceita)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">
                  Nenhum dado financeiro disponível
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Orçamentos por tipo */}
        <Card className={canViewFinanceiro ? "" : "lg:col-span-2"}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Orçamentos por Status</CardTitle>
            <CardDescription className="text-xs">Distribuição atual</CardDescription>
          </CardHeader>
          <CardContent>
            {orcStats && orcStats.total > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Rascunho", value: orcStats.rascunho },
                      { name: "Aprovados", value: orcStats.aprovados },
                      { name: "Concluídos", value: orcStats.concluidos },
                      { name: "Recusados", value: orcStats.recusados },
                    ].filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {[0,1,2,3].map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">
                Nenhum orçamento cadastrado
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Agenda do dia */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Agenda de Hoje</CardTitle>
              <Link href="/agenda">
                <Button variant="ghost" size="sm" className="text-xs h-7">
                  Ver agenda <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Agendadas", value: agendaHoje?.agendadas ?? 0, color: "text-blue-600 bg-blue-50", icon: Clock },
                { label: "Confirmadas", value: agendaHoje?.confirmadas ?? 0, color: "text-emerald-600 bg-emerald-50", icon: CheckCircle },
                { label: "Realizadas", value: agendaHoje?.realizadas ?? 0, color: "text-primary bg-primary/10", icon: CheckCircle },
                { label: "Canceladas", value: agendaHoje?.canceladas ?? 0, color: "text-destructive bg-destructive/10", icon: AlertTriangle },
              ].map(item => (
                <div key={item.label} className={cn("rounded-lg p-3 flex items-center gap-3", item.color)}>
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  <div>
                    <p className="text-lg font-bold leading-none">{item.value}</p>
                    <p className="text-xs mt-0.5 opacity-80">{item.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Orçamentos recentes */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Resumo de Orçamentos</CardTitle>
              <Link href="/orcamentos">
                <Button variant="ghost" size="sm" className="text-xs h-7">
                  Ver todos <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: "Total de orçamentos", value: orcStats?.total ?? 0 },
                { label: "Em andamento", value: (orcStats?.rascunho ?? 0) + (orcStats?.aprovados ?? 0) },
                { label: "Concluídos", value: orcStats?.concluidos ?? 0 },
                { label: "Receita gerada", value: formatCurrency(orcStats?.totalReceita ?? 0) },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-semibold text-foreground">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
