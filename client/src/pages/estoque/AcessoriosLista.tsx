import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Search, AlertTriangle, Edit, Package } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";

function formatCurrency(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(parseFloat(value));
}

export default function AcessoriosLista() {
  const [search, setSearch] = useState("");
  const [apenasAlerta, setApenasAlerta] = useState(false);
  const [page, setPage] = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const debouncedSearch = useDebounce(search, 400);
  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.estoque.listAcessorios.useQuery({
    search: debouncedSearch || undefined,
    alertaEstoque: apenasAlerta || undefined,
    page,
    pageSize: 30,
  });

  const createMutation = trpc.estoque.createAcessorio.useMutation({
    onSuccess: () => {
      toast.success("Acessório cadastrado!");
      utils.estoque.listAcessorios.invalidate();
      utils.estoque.dashboardStats.invalidate();
      setShowAdd(false);
      addForm.reset();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.estoque.updateAcessorio.useMutation({
    onSuccess: () => {
      toast.success("Acessório atualizado!");
      utils.estoque.listAcessorios.invalidate();
      utils.estoque.dashboardStats.invalidate();
      setEditingItem(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const addForm = useForm({
    defaultValues: {
      nome: "", descricao: "", categoria: "", unidade: "un",
      precoCompra: "", precoVenda: "", estoqueAtual: "0", estoqueMinimo: "5",
    },
  });

  const editForm = useForm({
    defaultValues: {
      nome: "", descricao: "", categoria: "", precoCompra: "", precoVenda: "",
      estoqueAtual: "0", estoqueMinimo: "5",
    },
  });

  const onAdd = addForm.handleSubmit((data) => {
    if (!data.nome) { toast.error("Nome é obrigatório"); return; }
    createMutation.mutate({
      nome: data.nome,
      descricao: data.descricao || undefined,
      categoria: data.categoria || undefined,
      unidade: data.unidade || undefined,
      precoCompra: data.precoCompra || undefined,
      precoVenda: data.precoVenda || undefined,
      estoqueAtual: parseInt(data.estoqueAtual) || 0,
      estoqueMinimo: parseInt(data.estoqueMinimo) || 5,
    });
  });

  const onEdit = editForm.handleSubmit((data) => {
    if (!editingItem) return;
    updateMutation.mutate({
      id: editingItem.id,
      data: {
        nome: data.nome || undefined,
        descricao: data.descricao || undefined,
        categoria: data.categoria || undefined,
        precoCompra: data.precoCompra || undefined,
        precoVenda: data.precoVenda || undefined,
        estoqueAtual: parseInt(data.estoqueAtual) || 0,
        estoqueMinimo: parseInt(data.estoqueMinimo) || 5,
      },
    });
  });

  const totalPages = data ? Math.ceil(data.total / 30) : 1;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Acessórios</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{data?.total ?? 0} acessório(s) cadastrado(s)</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Novo Acessório
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar acessório..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={apenasAlerta} onCheckedChange={v => { setApenasAlerta(v); setPage(1); }} />
              <Label className="text-sm cursor-pointer flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Apenas alertas
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden md:table-cell">Categoria</TableHead>
                <TableHead className="hidden sm:table-cell">Estoque</TableHead>
                <TableHead className="hidden lg:table-cell">Preço Venda</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : data?.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Nenhum acessório encontrado</p>
                  </TableCell>
                </TableRow>
              ) : (
                data?.data.map((item: any) => {
                  const isAlerta = item.estoqueAtual <= item.estoqueMinimo;
                  return (
                    <TableRow key={item.id} className={`hover:bg-muted/40 ${isAlerta ? "bg-amber-50/50" : ""}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {isAlerta && <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />}
                          <div>
                            <p className="font-medium text-sm">{item.nome}</p>
                            {item.descricao && <p className="text-xs text-muted-foreground">{item.descricao}</p>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {item.categoria ? <Badge variant="secondary" className="text-xs">{item.categoria}</Badge> : "—"}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-sm font-semibold ${isAlerta ? "text-amber-700" : "text-foreground"}`}>
                            {item.estoqueAtual}
                          </span>
                          <span className="text-xs text-muted-foreground">/ mín. {item.estoqueMinimo}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm font-medium">
                        {formatCurrency(item.precoVenda)}
                      </TableCell>
                      <TableCell>
                        {isAlerta ? (
                          <Badge className="bg-amber-100 text-amber-800 text-xs">Estoque Baixo</Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-800 text-xs">Normal</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingItem(item);
                            editForm.setValue("nome", item.nome);
                            editForm.setValue("descricao", item.descricao ?? "");
                            editForm.setValue("categoria", item.categoria ?? "");
                            editForm.setValue("precoCompra", item.precoCompra ?? "");
                            editForm.setValue("precoVenda", item.precoVenda ?? "");
                            editForm.setValue("estoqueAtual", item.estoqueAtual.toString());
                            editForm.setValue("estoqueMinimo", item.estoqueMinimo.toString());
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
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Novo Acessório</DialogTitle></DialogHeader>
          <form onSubmit={onAdd} className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input {...addForm.register("nome")} placeholder="Ex: Pilha 312, Tubo fino..." className="mt-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Categoria</Label>
                <Input {...addForm.register("categoria")} placeholder="Ex: Pilhas, Tubos..." className="mt-1.5" />
              </div>
              <div>
                <Label>Unidade</Label>
                <Input {...addForm.register("unidade")} placeholder="un, cx, pct..." className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea {...addForm.register("descricao")} placeholder="Descrição do acessório..." className="mt-1.5" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Preço de Compra</Label>
                <Input {...addForm.register("precoCompra")} placeholder="0,00" className="mt-1.5" />
              </div>
              <div>
                <Label>Preço de Venda</Label>
                <Input {...addForm.register("precoVenda")} placeholder="0,00" className="mt-1.5" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Estoque Atual</Label>
                <Input {...addForm.register("estoqueAtual")} type="number" min="0" className="mt-1.5" />
              </div>
              <div>
                <Label>Estoque Mínimo</Label>
                <Input {...addForm.register("estoqueMinimo")} type="number" min="0" className="mt-1.5" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Cadastrar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar */}
      <Dialog open={editingItem !== null} onOpenChange={open => !open && setEditingItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Editar Acessório</DialogTitle></DialogHeader>
          <form onSubmit={onEdit} className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input {...editForm.register("nome")} className="mt-1.5" />
            </div>
            <div>
              <Label>Categoria</Label>
              <Input {...editForm.register("categoria")} className="mt-1.5" />
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea {...editForm.register("descricao")} className="mt-1.5" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Preço de Compra</Label>
                <Input {...editForm.register("precoCompra")} placeholder="0,00" className="mt-1.5" />
              </div>
              <div>
                <Label>Preço de Venda</Label>
                <Input {...editForm.register("precoVenda")} placeholder="0,00" className="mt-1.5" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Estoque Atual</Label>
                <Input {...editForm.register("estoqueAtual")} type="number" min="0" className="mt-1.5" />
              </div>
              <div>
                <Label>Estoque Mínimo</Label>
                <Input {...editForm.register("estoqueMinimo")} type="number" min="0" className="mt-1.5" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>Cancelar</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
