import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Search, Headphones, Edit } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";

const statusConfig: Record<string, { label: string; color: string }> = {
  disponivel: { label: "Disponível", color: "bg-emerald-100 text-emerald-800" },
  reservado: { label: "Reservado", color: "bg-blue-100 text-blue-800" },
  vendido: { label: "Vendido", color: "bg-gray-100 text-gray-700" },
  conserto: { label: "Em Conserto", color: "bg-orange-100 text-orange-800" },
  garantia: { label: "Em Garantia", color: "bg-purple-100 text-purple-800" },
  teste: { label: "Em Teste", color: "bg-yellow-100 text-yellow-800" },
};

const ladoConfig: Record<string, string> = {
  direito: "Direito",
  esquerdo: "Esquerdo",
  par: "Par",
  nao_aplicavel: "N/A",
};

export default function AparelhosLista() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const debouncedSearch = useDebounce(search, 400);

  const utils = trpc.useUtils();

  const { data: modelos } = trpc.estoque.listModelos.useQuery({});
  const { data: lojas } = trpc.configuracoes.listLojas.useQuery();

  const { data, isLoading } = trpc.estoque.listAparelhos.useQuery({
    search: debouncedSearch || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    page,
    pageSize: 30,
  });

  const createMutation = trpc.estoque.createAparelho.useMutation({
    onSuccess: () => {
      toast.success("Aparelho cadastrado com sucesso!");
      utils.estoque.listAparelhos.invalidate();
      utils.estoque.dashboardStats.invalidate();
      setShowAddDialog(false);
      addForm.reset();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.estoque.updateAparelho.useMutation({
    onSuccess: () => {
      toast.success("Aparelho atualizado!");
      utils.estoque.listAparelhos.invalidate();
      setEditingId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const addForm = useForm({
    defaultValues: {
      modeloId: "",
      lojaId: "",
      numeroSerie: "",
      lado: "nao_aplicavel",
      cor: "",
      dataEntrada: new Date().toISOString().split("T")[0],
      observacoes: "",
    },
  });

  const editForm = useForm({
    defaultValues: {
      status: "disponivel",
      lojaId: "",
      observacoes: "",
    },
  });

  const onAddSubmit = addForm.handleSubmit((data) => {
    if (!data.modeloId) { toast.error("Selecione um modelo"); return; }
    if (!data.numeroSerie) { toast.error("Informe o número de série"); return; }
    createMutation.mutate({
      modeloId: parseInt(data.modeloId),
      lojaId: data.lojaId ? parseInt(data.lojaId) : undefined,
      numeroSerie: data.numeroSerie,
      lado: data.lado as any,
      cor: data.cor || undefined,
      dataEntrada: data.dataEntrada || undefined,
      observacoes: data.observacoes || undefined,
    });
  });

  const onEditSubmit = editForm.handleSubmit((data) => {
    if (!editingId) return;
    updateMutation.mutate({
      id: editingId,
      data: {
        status: data.status as any,
        lojaId: data.lojaId ? parseInt(data.lojaId) : undefined,
        observacoes: data.observacoes || undefined,
      },
    });
  });

  const totalPages = data ? Math.ceil(data.total / 30) : 1;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Aparelhos Auditivos</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{data?.total ?? 0} aparelho(s) no sistema</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Novo Aparelho
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número de série..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                {Object.entries(statusConfig).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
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
                <TableHead>Nº de Série</TableHead>
                <TableHead className="hidden md:table-cell">Modelo</TableHead>
                <TableHead className="hidden sm:table-cell">Lado</TableHead>
                <TableHead className="hidden lg:table-cell">Cor</TableHead>
                <TableHead className="hidden lg:table-cell">Loja</TableHead>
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
                    <Headphones className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Nenhum aparelho encontrado</p>
                  </TableCell>
                </TableRow>
              ) : (
                data?.data.map((aparelho: any) => {
                  const statusCfg = statusConfig[aparelho.status] ?? { label: aparelho.status, color: "bg-gray-100 text-gray-700" };
                  return (
                    <TableRow key={aparelho.id} className="hover:bg-muted/40">
                      <TableCell className="font-mono text-sm font-medium">{aparelho.numeroSerie}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {modelos?.find((m: any) => m.id === aparelho.modeloId)?.nome ?? `Modelo #${aparelho.modeloId}`}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                        {ladoConfig[aparelho.lado] ?? aparelho.lado ?? "—"}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {aparelho.cor ?? "—"}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {lojas?.find((l: any) => l.id === aparelho.lojaId)?.nome ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${statusCfg.color}`}>{statusCfg.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingId(aparelho.id);
                            editForm.setValue("status", aparelho.status);
                            editForm.setValue("lojaId", aparelho.lojaId?.toString() ?? "");
                            editForm.setValue("observacoes", aparelho.observacoes ?? "");
                          }}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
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

      {/* Dialog Adicionar */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cadastrar Aparelho</DialogTitle>
          </DialogHeader>
          <form onSubmit={onAddSubmit} className="space-y-4">
            <div>
              <Label>Modelo *</Label>
              <Select onValueChange={v => addForm.setValue("modeloId", v)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Selecione o modelo..." />
                </SelectTrigger>
                <SelectContent>
                  {modelos?.map((m: any) => (
                    <SelectItem key={m.id} value={m.id.toString()}>{m.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Número de Série *</Label>
              <Input {...addForm.register("numeroSerie")} placeholder="Ex: SN123456" className="mt-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Lado</Label>
                <Select onValueChange={v => addForm.setValue("lado", v)} defaultValue="nao_aplicavel">
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="direito">Direito</SelectItem>
                    <SelectItem value="esquerdo">Esquerdo</SelectItem>
                    <SelectItem value="par">Par</SelectItem>
                    <SelectItem value="nao_aplicavel">N/A</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Cor</Label>
                <Input {...addForm.register("cor")} placeholder="Ex: Bege" className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label>Loja</Label>
              <Select onValueChange={v => addForm.setValue("lojaId", v)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Selecione a loja..." />
                </SelectTrigger>
                <SelectContent>
                  {lojas?.map((l: any) => (
                    <SelectItem key={l.id} value={l.id.toString()}>{l.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Data de Entrada</Label>
              <Input {...addForm.register("dataEntrada")} type="date" className="mt-1.5" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Salvando..." : "Cadastrar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar Status */}
      <Dialog open={editingId !== null} onOpenChange={open => !open && setEditingId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Atualizar Aparelho</DialogTitle>
          </DialogHeader>
          <form onSubmit={onEditSubmit} className="space-y-4">
            <div>
              <Label>Status</Label>
              <Select onValueChange={v => editForm.setValue("status", v)} defaultValue={editForm.watch("status")}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusConfig).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Loja</Label>
              <Select onValueChange={v => editForm.setValue("lojaId", v)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {lojas?.map((l: any) => (
                    <SelectItem key={l.id} value={l.id.toString()}>{l.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingId(null)}>Cancelar</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
