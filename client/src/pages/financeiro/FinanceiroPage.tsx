import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, FileText, CheckCircle } from "lucide-react";
import { Link } from "wouter";

function formatCurrency(value: number | string | null | undefined) {
  if (value === null || value === undefined) return "R$ 0,00";
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(num || 0);
}

function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("pt-BR");
}

const COLORS = ["#1a5c9e", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

const statusConfig: Record<string, { label: string; color: string }> = {
  pendente: { label: "Pendente", color: "bg-yellow-100 text-yellow-800" },
  pago: { label: "Pago", color: "bg-emerald-100 text-emerald-800" },
  cancelado: { label: "Cancelado", color: "bg-red-100 text-red-800" },
};

export default function FinanceiroPage() {
  const [periodo, setPeriodo] = useState("30");
  const [tipoFilter, setTipoFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [confirmandoPagamento, setConfirmandoPagamento] = useState<any>(null);
  const utils = trpc.useUtils();

  const dataFim = new Date().toISOString();
  const dataInicio = new Date(Date.now() - parseInt(periodo) * 24 * 60 * 60 * 1000).toISOString();

  const { data: dashboard, isLoading: loadingDash } = trpc.financeiro.dashboard.useQuery({ dataInicio, dataFim });
  const { data: transacoes, isLoading: loadingTransacoes } = trpc.financeiro.list.useQuery({
    dataInicio,
    dataFim,
    tipo: tipoFilter !== "all" ? tipoFilter as any : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    page,
    pageSize: 20,
  });
  const { data: orcStats } = trpc.orcamentos.stats.useQuery();

  const confirmarMutation = trpc.financeiro.confirmarPagamento.useMutation({
    onSuccess: () => {
      toast.success("Pagamento confirmado!");
      utils.financeiro.list.invalidate();
      utils.financeiro.dashboard.invalidate();
      setConfirmandoPagamento(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const confirmForm = useForm({ defaultValues: { dataPagamento: new Date().toISOString().split("T")[0], observacoes: "" } });

  const onConfirmar = confirmForm.handleSubmit((data) => {
    if (!confirmandoPagamento) return;
    confirmarMutation.mutate({
      id: confirmandoPagamento.id,
      dataPagamento: data.dataPagamento,
      observacoes: data.observacoes || undefined,
    });
  });

  const totalPages = transacoes ? Math.ceil(transacoes.total / 20) : 1;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Controle Financeiro</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Visão consolidada de receitas e transações</p>
        </div>
        <Select value={periodo} onValueChange={v => { setPeriodo(v); setPage(1); }}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Últimos 7 dias</SelectItem>
            <SelectItem value="30">Últimos 30 dias</SelectItem>
            <SelectItem value="90">Últimos 90 dias</SelectItem>
            <SelectItem value="365">Último ano</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingDash ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <Card className="border-l-4 border-l-emerald-500">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground font-medium">Total Receitas</p>
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(dashboard?.totalReceitas)}</p>
                <p className="text-xs text-muted-foreground mt-1">{formatCurrency(dashboard?.receitasPagas)} recebido</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-yellow-500">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground font-medium">A Receber</p>
                  <div className="w-9 h-9 rounded-lg bg-yellow-100 flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-yellow-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(dashboard?.receitasPendentes)}</p>
                <p className="text-xs text-muted-foreground mt-1">pagamentos pendentes</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-primary">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground font-medium">Saldo</p>
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-primary" />
                  </div>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(dashboard?.saldo)}</p>
                <p className="text-xs text-muted-foreground mt-1">receitas - despesas</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground font-medium">Orçamentos</p>
                  <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold">{orcStats?.total ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-1">{orcStats?.concluidos ?? 0} concluídos</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Gráficos */}
      {dashboard && (dashboard.porMes.length > 0 || dashboard.porTipo.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {dashboard.porMes.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Receita por Período</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={dashboard.porMes} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={v => new Intl.NumberFormat("pt-BR", { notation: "compact", style: "currency", currency: "BRL" }).format(v)} />
                    <Tooltip
                      formatter={(value: any) => [formatCurrency(value), "Receita"]}
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                    />
                    <Bar dataKey="valor" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {dashboard.porTipo.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={dashboard.porTipo}
                      dataKey="valor"
                      nameKey="tipo"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ tipo, percent }) => `${tipo} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={false}
                    >
                      {dashboard.porTipo.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Tabela de Transações */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Transações Financeiras</h2>
          <div className="flex gap-2">
            <Select value={tipoFilter} onValueChange={v => { setTipoFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36"><SelectValue placeholder="Tipo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="receita">Receita</SelectItem>
                <SelectItem value="despesa">Despesa</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="pago">Pago</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="hidden md:table-cell">Categoria</TableHead>
                  <TableHead className="hidden lg:table-cell">Data</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingTransacoes ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : transacoes?.data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                      Nenhuma transação no período selecionado
                    </TableCell>
                  </TableRow>
                ) : (
                  transacoes?.data.map((t: any) => {
                    const stCfg = statusConfig[t.status];
                    return (
                      <TableRow key={t.id} className="hover:bg-muted/40">
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{t.descricao}</p>
                            <Badge variant="outline" className={`text-xs mt-0.5 ${t.tipo === "receita" ? "text-emerald-700 border-emerald-200" : "text-red-700 border-red-200"}`}>
                              {t.tipo === "receita" ? "Receita" : "Despesa"}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                          {t.categoria ?? "—"}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                          {formatDate(t.createdAt)}
                        </TableCell>
                        <TableCell className={`text-right font-semibold text-sm ${t.tipo === "receita" ? "text-emerald-700" : "text-red-600"}`}>
                          {t.tipo === "receita" ? "+" : "-"}{formatCurrency(t.valor)}
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-xs ${stCfg?.color}`}>{stCfg?.label}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {t.status === "pendente" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={() => {
                                setConfirmandoPagamento(t);
                                confirmForm.setValue("dataPagamento", new Date().toISOString().split("T")[0]);
                              }}
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Confirmar
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Página {page} de {totalPages}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Anterior</Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Próxima</Button>
            </div>
          </div>
        )}
      </div>

      {/* Dialog Confirmar Pagamento */}
      <Dialog open={confirmandoPagamento !== null} onOpenChange={open => !open && setConfirmandoPagamento(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Confirmar Pagamento</DialogTitle></DialogHeader>
          {confirmandoPagamento && (
            <div className="mb-4 p-3 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium">{confirmandoPagamento.descricao}</p>
              <p className="text-lg font-bold text-emerald-600 mt-1">{formatCurrency(confirmandoPagamento.valor)}</p>
            </div>
          )}
          <form onSubmit={onConfirmar} className="space-y-4">
            <div>
              <Label>Data do Pagamento</Label>
              <Input {...confirmForm.register("dataPagamento")} type="date" className="mt-1.5" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setConfirmandoPagamento(null)}>Cancelar</Button>
              <Button type="submit" disabled={confirmarMutation.isPending}>Confirmar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
