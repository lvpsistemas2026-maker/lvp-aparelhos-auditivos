import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Edit, Package, Tag } from "lucide-react";

const TIPOS_APARELHO = ["BTE","RIC","ITE","ITC","CIC","IIC","CROS","BiCROS"];

function formatCurrency(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(parseFloat(value));
}

export default function AparelhoModelos() {
  const [showAddMarca, setShowAddMarca] = useState(false);
  const [showAddModelo, setShowAddModelo] = useState(false);
  const [editingModelo, setEditingModelo] = useState<any>(null);
  const [selectedMarcaId, setSelectedMarcaId] = useState<string>("all");
  const utils = trpc.useUtils();

  const { data: marcas, isLoading: loadingMarcas } = trpc.estoque.listMarcas.useQuery();
  const { data: modelos, isLoading: loadingModelos } = trpc.estoque.listModelos.useQuery({
    marcaId: selectedMarcaId !== "all" ? parseInt(selectedMarcaId) : undefined,
  });

  const createMarcaMutation = trpc.estoque.createMarca.useMutation({
    onSuccess: () => {
      toast.success("Marca cadastrada!");
      utils.estoque.listMarcas.invalidate();
      setShowAddMarca(false);
      marcaForm.reset();
    },
    onError: (e) => toast.error(e.message),
  });

  const createModeloMutation = trpc.estoque.createModelo.useMutation({
    onSuccess: () => {
      toast.success("Modelo cadastrado!");
      utils.estoque.listModelos.invalidate();
      setShowAddModelo(false);
      modeloForm.reset();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateModeloMutation = trpc.estoque.updateModelo.useMutation({
    onSuccess: () => {
      toast.success("Modelo atualizado!");
      utils.estoque.listModelos.invalidate();
      setEditingModelo(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const marcaForm = useForm({ defaultValues: { nome: "" } });
  const modeloForm = useForm({
    defaultValues: { marcaId: "", nome: "", descricao: "", tipo: "", precoCompra: "", precoVenda: "" },
  });
  const editForm = useForm({
    defaultValues: { nome: "", descricao: "", tipo: "", precoCompra: "", precoVenda: "" },
  });

  const onAddMarca = marcaForm.handleSubmit((data) => {
    if (!data.nome) return;
    createMarcaMutation.mutate({ nome: data.nome });
  });

  const onAddModelo = modeloForm.handleSubmit((data) => {
    if (!data.marcaId || !data.nome) { toast.error("Marca e nome são obrigatórios"); return; }
    createModeloMutation.mutate({
      marcaId: parseInt(data.marcaId),
      nome: data.nome,
      descricao: data.descricao || undefined,
      tipo: data.tipo as any || undefined,
      precoCompra: data.precoCompra || undefined,
      precoVenda: data.precoVenda || undefined,
    });
  });

  const onEditModelo = editForm.handleSubmit((data) => {
    if (!editingModelo) return;
    updateModeloMutation.mutate({
      id: editingModelo.id,
      data: {
        nome: data.nome || undefined,
        descricao: data.descricao || undefined,
        tipo: data.tipo as any || undefined,
        precoCompra: data.precoCompra || undefined,
        precoVenda: data.precoVenda || undefined,
      },
    });
  });

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Modelos & Marcas</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Catálogo de aparelhos auditivos</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAddMarca(true)} className="gap-2">
            <Tag className="w-4 h-4" />
            Nova Marca
          </Button>
          <Button onClick={() => setShowAddModelo(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Novo Modelo
          </Button>
        </div>
      </div>

      {/* Marcas */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Marcas Cadastradas</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingMarcas ? (
            <div className="flex gap-2">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-7 w-24 rounded-full" />)}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedMarcaId("all")}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  selectedMarcaId === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                Todas
              </button>
              {marcas?.map((marca: any) => (
                <button
                  key={marca.id}
                  onClick={() => setSelectedMarcaId(marca.id.toString())}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    selectedMarcaId === marca.id.toString()
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {marca.nome}
                </button>
              ))}
              {(!marcas || marcas.length === 0) && (
                <p className="text-sm text-muted-foreground">Nenhuma marca cadastrada. Adicione a primeira!</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modelos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loadingModelos ? (
          Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)
        ) : modelos?.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Nenhum modelo cadastrado</p>
            <p className="text-sm mt-1">Clique em "Novo Modelo" para começar</p>
          </div>
        ) : (
          modelos?.map((modelo: any) => {
            const marca = marcas?.find((m: any) => m.id === modelo.marcaId);
            return (
              <Card key={modelo.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Package className="w-5 h-5 text-primary" />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 -mr-1 -mt-1"
                      onClick={() => {
                        setEditingModelo(modelo);
                        editForm.setValue("nome", modelo.nome);
                        editForm.setValue("descricao", modelo.descricao ?? "");
                        editForm.setValue("tipo", modelo.tipo ?? "");
                        editForm.setValue("precoCompra", modelo.precoCompra ?? "");
                        editForm.setValue("precoVenda", modelo.precoVenda ?? "");
                      }}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <p className="font-semibold text-sm">{modelo.nome}</p>
                  {marca && <p className="text-xs text-muted-foreground mt-0.5">{marca.nome}</p>}
                  <div className="flex items-center gap-2 mt-2">
                    {modelo.tipo && <Badge variant="outline" className="text-xs">{modelo.tipo}</Badge>}
                  </div>
                  <div className="mt-3 pt-3 border-t border-border grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Compra</p>
                      <p className="text-sm font-medium">{formatCurrency(modelo.precoCompra)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Venda</p>
                      <p className="text-sm font-semibold text-primary">{formatCurrency(modelo.precoVenda)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Dialog Nova Marca */}
      <Dialog open={showAddMarca} onOpenChange={setShowAddMarca}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Nova Marca</DialogTitle></DialogHeader>
          <form onSubmit={onAddMarca} className="space-y-4">
            <div>
              <Label>Nome da Marca *</Label>
              <Input {...marcaForm.register("nome")} placeholder="Ex: Phonak, Oticon..." className="mt-1.5" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddMarca(false)}>Cancelar</Button>
              <Button type="submit" disabled={createMarcaMutation.isPending}>Cadastrar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Novo Modelo */}
      <Dialog open={showAddModelo} onOpenChange={setShowAddModelo}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Novo Modelo</DialogTitle></DialogHeader>
          <form onSubmit={onAddModelo} className="space-y-4">
            <div>
              <Label>Marca *</Label>
              <Select onValueChange={v => modeloForm.setValue("marcaId", v)}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione a marca..." /></SelectTrigger>
                <SelectContent>
                  {marcas?.map((m: any) => <SelectItem key={m.id} value={m.id.toString()}>{m.nome}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Nome do Modelo *</Label>
              <Input {...modeloForm.register("nome")} placeholder="Ex: Bolero M90" className="mt-1.5" />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select onValueChange={v => modeloForm.setValue("tipo", v)}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Tipo de aparelho..." /></SelectTrigger>
                <SelectContent>
                  {TIPOS_APARELHO.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea {...modeloForm.register("descricao")} placeholder="Descrição do modelo..." className="mt-1.5" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Preço de Compra</Label>
                <Input {...modeloForm.register("precoCompra")} placeholder="0,00" className="mt-1.5" />
              </div>
              <div>
                <Label>Preço de Venda</Label>
                <Input {...modeloForm.register("precoVenda")} placeholder="0,00" className="mt-1.5" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddModelo(false)}>Cancelar</Button>
              <Button type="submit" disabled={createModeloMutation.isPending}>Cadastrar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar Modelo */}
      <Dialog open={editingModelo !== null} onOpenChange={open => !open && setEditingModelo(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Editar Modelo</DialogTitle></DialogHeader>
          <form onSubmit={onEditModelo} className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input {...editForm.register("nome")} className="mt-1.5" />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select onValueChange={v => editForm.setValue("tipo", v)} defaultValue={editForm.watch("tipo")}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Tipo..." /></SelectTrigger>
                <SelectContent>
                  {TIPOS_APARELHO.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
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
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingModelo(null)}>Cancelar</Button>
              <Button type="submit" disabled={updateModeloMutation.isPending}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
