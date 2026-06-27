import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Eye, FileText } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";

const statusConfig: Record<string, { label: string; color: string }> = {
  rascunho: { label: "Rascunho", color: "bg-gray-100 text-gray-700" },
  enviado: { label: "Enviado", color: "bg-blue-100 text-blue-800" },
  aprovado: { label: "Aprovado", color: "bg-emerald-100 text-emerald-800" },
  recusado: { label: "Recusado", color: "bg-red-100 text-red-800" },
  concluido: { label: "Concluído", color: "bg-primary/10 text-primary" },
  cancelado: { label: "Cancelado", color: "bg-orange-100 text-orange-800" },
};

const tipoConfig: Record<string, { label: string; color: string }> = {
  venda: { label: "Venda", color: "bg-blue-50 text-blue-700 border-blue-200" },
  garantia: { label: "Garantia", color: "bg-purple-50 text-purple-700 border-purple-200" },
  conserto: { label: "Conserto", color: "bg-orange-50 text-orange-700 border-orange-200" },
};

function formatCurrency(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(parseFloat(value));
}

function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("pt-BR");
}

export default function OrcamentosLista() {
  const [search, setSearch] = useState("");
  const [tipoFilter, setTipoFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = trpc.orcamentos.list.useQuery({
    search: debouncedSearch || undefined,
    tipo: tipoFilter !== "all" ? tipoFilter as any : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    page,
    pageSize: 20,
  });

  const totalPages = data ? Math.ceil(data.total / 20) : 1;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Orçamentos</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{data?.total ?? 0} orçamento(s)</p>
        </div>
        <Link href="/orcamentos/novo">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Novo Orçamento
          </Button>
        </Link>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número ou cliente..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
              />
            </div>
            <Select value={tipoFilter} onValueChange={v => { setTipoFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="venda">Venda</SelectItem>
                <SelectItem value="garantia">Garantia</SelectItem>
                <SelectItem value="conserto">Conserto</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                {Object.entries(statusConfig).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="hidden md:table-cell">Cliente</TableHead>
                <TableHead className="hidden lg:table-cell">Data</TableHead>
                <TableHead className="hidden sm:table-cell">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : data?.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Nenhum orçamento encontrado</p>
                  </TableCell>
                </TableRow>
              ) : (
                data?.data.map((row: any) => {
                  const statusCfg = statusConfig[row.orcamento.status];
                  const tipoCfg = tipoConfig[row.orcamento.tipo];
                  return (
                    <TableRow key={row.orcamento.id} className="hover:bg-muted/40">
                      <TableCell className="font-mono text-sm font-semibold">{row.orcamento.numero}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs ${tipoCfg?.color}`}>{tipoCfg?.label}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">
                        {row.clienteNome ?? <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {formatDate(row.orcamento.createdAt)}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm font-semibold">
                        {formatCurrency(row.orcamento.total)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${statusCfg?.color}`}>{statusCfg?.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/orcamentos/${row.orcamento.id}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Paginação */}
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
  );
}
