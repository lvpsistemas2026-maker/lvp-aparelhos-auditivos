import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Edit, Stethoscope, Users, Building2, UserCog, Phone, Mail } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

// ─── Médicos ─────────────────────────────────────────────────────────────────
function MedicosTab() {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [addFonoIds, setAddFonoIds] = useState<number[]>([]);
  const [editFonoIds, setEditFonoIds] = useState<number[]>([]);
  const utils = trpc.useUtils();

  const { data: medicos, isLoading } = trpc.configuracoes.listMedicos.useQuery();
  const { data: fonos, isLoading: fonosLoading } = trpc.configuracoes.listFonos.useQuery();

  const createMutation = trpc.configuracoes.createMedico.useMutation({
    onSuccess: () => {
      toast.success("Médico cadastrado!");
      utils.configuracoes.listMedicos.invalidate();
      setShowAdd(false);
      addForm.reset();
      setAddFonoIds([]);
    },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.configuracoes.updateMedico.useMutation({
    onSuccess: () => {
      toast.success("Médico atualizado!");
      utils.configuracoes.listMedicos.invalidate();
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const addForm = useForm({ defaultValues: { nome: "", crm: "", especialidade: "", telefone: "", email: "", porcentagem: "" } });
  const editForm = useForm({ defaultValues: { nome: "", crm: "", especialidade: "", telefone: "", email: "", porcentagem: "" } });

  const onAdd = addForm.handleSubmit((data) => {
    if (!data.nome) return;
    createMutation.mutate({ ...data, fonoIds: addFonoIds });
  });

  const onEdit = editForm.handleSubmit((data) => {
    if (!editing) return;
    updateMutation.mutate({ id: editing.id, data, fonoIds: editFonoIds });
  });

  const toggleFono = (fonoId: number, list: number[], setList: (v: number[]) => void) => {
    if (list.includes(fonoId)) setList(list.filter(id => id !== fonoId));
    else setList([...list, fonoId]);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{medicos?.length ?? 0} médico(s) cadastrado(s)</p>
        <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" />Novo Médico
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden sm:table-cell">CRM</TableHead>
                <TableHead className="hidden md:table-cell">Especialidade</TableHead>
                <TableHead className="hidden lg:table-cell">% Comissão</TableHead>
                <TableHead className="hidden xl:table-cell">Fonoaudiólogas</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
                ))
              ) : medicos?.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhum médico cadastrado</TableCell></TableRow>
              ) : (
                medicos?.map((m: any) => (
                  <TableRow key={m.id} className="hover:bg-muted/40">
                    <TableCell className="font-medium text-sm">Dr. {m.nome}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{m.crm ?? "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{m.especialidade ?? "—"}</TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">
                      {m.porcentagem && parseFloat(m.porcentagem) > 0 ? (
                        <Badge variant="secondary" className="font-semibold">{parseFloat(m.porcentagem).toFixed(1)}%</Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {m.fonoaudiologas && m.fonoaudiologas.length > 0 ? (
                          m.fonoaudiologas.map((f: any) => (
                            <Badge key={f.fonoId} variant="outline" className="text-xs">{f.fonoNome}</Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">Sem vínculo</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                        setEditing(m);
                        editForm.setValue("nome", m.nome);
                        editForm.setValue("crm", m.crm ?? "");
                        editForm.setValue("especialidade", m.especialidade ?? "");
                        editForm.setValue("telefone", m.telefone ?? "");
                        editForm.setValue("email", m.email ?? "");
                        editForm.setValue("porcentagem", m.porcentagem ?? "");
                        setEditFonoIds((m.fonoaudiologas ?? []).map((f: any) => f.fonoId));
                      }}>
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog: Novo Médico */}
      <Dialog open={showAdd} onOpenChange={(open) => { setShowAdd(open); if (!open) { addForm.reset(); setAddFonoIds([]); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Novo Médico</DialogTitle></DialogHeader>
          <form onSubmit={onAdd} className="space-y-4">
            <div><Label>Nome *</Label><Input {...addForm.register("nome")} placeholder="Nome completo" className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CRM</Label><Input {...addForm.register("crm")} placeholder="CRM/UF" className="mt-1.5" /></div>
              <div><Label>Especialidade</Label><Input {...addForm.register("especialidade")} placeholder="Otorrinolaringologia..." className="mt-1.5" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Telefone</Label><Input {...addForm.register("telefone")} placeholder="(00) 00000-0000" className="mt-1.5" /></div>
              <div><Label>E-mail</Label><Input {...addForm.register("email")} type="email" className="mt-1.5" /></div>
            </div>
            <div>
              <Label>Porcentagem de Comissão (%)</Label>
              <div className="relative mt-1.5">
                <Input
                  {...addForm.register("porcentagem")}
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="Ex: 5.0"
                  className="pr-8"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Porcentagem que o médico recebe sobre cada venda de aparelho auditivo</p>
            </div>
            <div>
              <Label>Fonoaudiólogas Vinculadas</Label>
              <p className="text-xs text-muted-foreground mb-2">Selecione as fonoaudiólogas que trabalham na mesma clínica (opcional)</p>
              {fonosLoading ? (
                <div className="border rounded-md p-3"><Skeleton className="h-4 w-full" /></div>
              ) : fonos && fonos.length > 0 ? (
                <div className="border rounded-md p-3 space-y-2 max-h-40 overflow-y-auto">
                  {fonos.map((f: any) => (
                    <label key={f.id} className="flex items-center gap-2 cursor-pointer hover:bg-muted/40 rounded px-1 py-0.5">
                      <input
                        type="checkbox"
                        checked={addFonoIds.includes(f.id)}
                        onChange={() => toggleFono(f.id, addFonoIds, setAddFonoIds)}
                        className="rounded"
                      />
                      <span className="text-sm">{f.nome}</span>
                      {f.crfa && <span className="text-xs text-muted-foreground">CRFa {f.crfa}</span>}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground border rounded-md p-3">Nenhuma fonoaudióloga cadastrada ainda. Cadastre fonoaudiólogas na aba correspondente.</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowAdd(false); addForm.reset(); setAddFonoIds([]); }}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Cadastrar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Editar Médico */}
      <Dialog open={editing !== null} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Editar Médico</DialogTitle></DialogHeader>
          <form onSubmit={onEdit} className="space-y-4">
            <div><Label>Nome *</Label><Input {...editForm.register("nome")} className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CRM</Label><Input {...editForm.register("crm")} className="mt-1.5" /></div>
              <div><Label>Especialidade</Label><Input {...editForm.register("especialidade")} className="mt-1.5" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Telefone</Label><Input {...editForm.register("telefone")} className="mt-1.5" /></div>
              <div><Label>E-mail</Label><Input {...editForm.register("email")} type="email" className="mt-1.5" /></div>
            </div>
            <div>
              <Label>Porcentagem de Comissão (%)</Label>
              <div className="relative mt-1.5">
                <Input
                  {...editForm.register("porcentagem")}
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="pr-8"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Porcentagem que o médico recebe sobre cada venda de aparelho auditivo</p>
            </div>
            <div>
              <Label>Fonoaudiólogas Vinculadas</Label>
              <p className="text-xs text-muted-foreground mb-2">Selecione as fonoaudiólogas que trabalham na mesma clínica (opcional)</p>
              {fonosLoading ? (
                <div className="border rounded-md p-3"><Skeleton className="h-4 w-full" /></div>
              ) : fonos && fonos.length > 0 ? (
                <div className="border rounded-md p-3 space-y-2 max-h-40 overflow-y-auto">
                  {fonos.map((f: any) => (
                    <label key={f.id} className="flex items-center gap-2 cursor-pointer hover:bg-muted/40 rounded px-1 py-0.5">
                      <input
                        type="checkbox"
                        checked={editFonoIds.includes(f.id)}
                        onChange={() => toggleFono(f.id, editFonoIds, setEditFonoIds)}
                        className="rounded"
                      />
                      <span className="text-sm">{f.nome}</span>
                      {f.crfa && <span className="text-xs text-muted-foreground">CRFa {f.crfa}</span>}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground border rounded-md p-3">Nenhuma fonoaudióloga cadastrada ainda.</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Salvar Alterações</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Fonoaudiólogas ───────────────────────────────────────────────────────────
function FonosTab() {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: fonos, isLoading } = trpc.configuracoes.listFonos.useQuery();
  const createMutation = trpc.configuracoes.createFono.useMutation({
    onSuccess: () => {
      toast.success("Fonoaudióloga cadastrada!");
      utils.configuracoes.listFonos.invalidate();
      setShowAdd(false);
      addForm.reset();
    },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.configuracoes.updateFono.useMutation({
    onSuccess: () => {
      toast.success("Fonoaudióloga atualizada!");
      utils.configuracoes.listFonos.invalidate();
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const addForm = useForm({
    defaultValues: { nome: "", crfa: "", telefone: "", email: "", porcentagemComIndicacao: "10", porcentagemSemIndicacao: "20" }
  });
  const editForm = useForm({
    defaultValues: { nome: "", crfa: "", telefone: "", email: "", porcentagemComIndicacao: "10", porcentagemSemIndicacao: "20" }
  });

  const onAdd = addForm.handleSubmit((data) => {
    if (!data.nome) return;
    createMutation.mutate(data);
  });

  const onEdit = editForm.handleSubmit((data) => {
    if (!editing) return;
    updateMutation.mutate({ id: editing.id, data });
  });

  const PorcentagemFields = ({ form }: { form: any }) => (
    <div className="rounded-lg border bg-muted/30 p-3 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Comissões sobre Venda de Aparelhos</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-sm">Com Indicação Médica (%)</Label>
          <div className="relative mt-1.5">
            <Input
              {...form.register("porcentagemComIndicacao")}
              type="number" min="0" max="100" step="0.1"
              placeholder="10"
              className="pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Padrão: 10%</p>
        </div>
        <div>
          <Label className="text-sm">Sem Indicação Médica (%)</Label>
          <div className="relative mt-1.5">
            <Input
              {...form.register("porcentagemSemIndicacao")}
              type="number" min="0" max="100" step="0.1"
              placeholder="20"
              className="pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Padrão: 20%</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{fonos?.length ?? 0} fonoaudióloga(s) cadastrada(s)</p>
        <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" />Nova Fonoaudióloga
        </Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden sm:table-cell">CRFa</TableHead>
                <TableHead className="hidden md:table-cell">% c/ Indicação</TableHead>
                <TableHead className="hidden lg:table-cell">% s/ Indicação</TableHead>
                <TableHead className="hidden xl:table-cell">Contato</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
                ))
              ) : fonos?.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhuma fonoaudióloga cadastrada</TableCell></TableRow>
              ) : (
                fonos?.map((f: any) => (
                  <TableRow key={f.id} className="hover:bg-muted/40">
                    <TableCell className="font-medium text-sm">{f.nome}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{f.crfa ?? "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">
                      {f.porcentagemComIndicacao ? (
                        <Badge variant="secondary" className="font-semibold bg-blue-50 text-blue-700 border-blue-200">
                          {parseFloat(f.porcentagemComIndicacao).toFixed(1)}%
                        </Badge>
                      ) : <span className="text-muted-foreground">10%</span>}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">
                      {f.porcentagemSemIndicacao ? (
                        <Badge variant="secondary" className="font-semibold bg-green-50 text-green-700 border-green-200">
                          {parseFloat(f.porcentagemSemIndicacao).toFixed(1)}%
                        </Badge>
                      ) : <span className="text-muted-foreground">20%</span>}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">{f.telefone ?? f.email ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                        setEditing(f);
                        editForm.setValue("nome", f.nome);
                        editForm.setValue("crfa", f.crfa ?? "");
                        editForm.setValue("telefone", f.telefone ?? "");
                        editForm.setValue("email", f.email ?? "");
                        editForm.setValue("porcentagemComIndicacao", f.porcentagemComIndicacao ?? "10");
                        editForm.setValue("porcentagemSemIndicacao", f.porcentagemSemIndicacao ?? "20");
                      }}>
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog: Nova Fonoaudióloga */}
      <Dialog open={showAdd} onOpenChange={(open) => { setShowAdd(open); if (!open) addForm.reset(); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Nova Fonoaudióloga</DialogTitle></DialogHeader>
          <form onSubmit={onAdd} className="space-y-4">
            <div><Label>Nome *</Label><Input {...addForm.register("nome")} placeholder="Nome completo" className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CRFa</Label><Input {...addForm.register("crfa")} placeholder="CRFa/UF" className="mt-1.5" /></div>
              <div><Label>Telefone</Label><Input {...addForm.register("telefone")} placeholder="(00) 00000-0000" className="mt-1.5" /></div>
            </div>
            <div><Label>E-mail</Label><Input {...addForm.register("email")} type="email" className="mt-1.5" /></div>
            <PorcentagemFields form={addForm} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowAdd(false); addForm.reset(); }}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Cadastrar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Editar Fonoaudióloga */}
      <Dialog open={editing !== null} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Editar Fonoaudióloga</DialogTitle></DialogHeader>
          <form onSubmit={onEdit} className="space-y-4">
            <div><Label>Nome *</Label><Input {...editForm.register("nome")} className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CRFa</Label><Input {...editForm.register("crfa")} className="mt-1.5" /></div>
              <div><Label>Telefone</Label><Input {...editForm.register("telefone")} className="mt-1.5" /></div>
            </div>
            <div><Label>E-mail</Label><Input {...editForm.register("email")} type="email" className="mt-1.5" /></div>
            <PorcentagemFields form={editForm} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Salvar Alterações</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Lojas ────────────────────────────────────────────────────────────────────
function LojasTab() {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: lojas, isLoading } = trpc.configuracoes.listLojas.useQuery();
  const createMutation = trpc.configuracoes.createLoja.useMutation({
    onSuccess: () => { toast.success("Loja cadastrada!"); utils.configuracoes.listLojas.invalidate(); setShowAdd(false); addForm.reset(); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.configuracoes.updateLoja.useMutation({
    onSuccess: () => { toast.success("Loja atualizada!"); utils.configuracoes.listLojas.invalidate(); setEditing(null); },
    onError: (e: any) => toast.error(e.message),
  });

  const addForm = useForm({ defaultValues: { nome: "", cnpj: "", telefone: "", email: "", rua: "", numero: "", bairro: "", complemento: "", cep: "", cidade: "", estado: "" } });
  const editForm = useForm({ defaultValues: { nome: "", cnpj: "", telefone: "", email: "", rua: "", numero: "", bairro: "", complemento: "", cep: "", cidade: "", estado: "" } });

  const onAdd = addForm.handleSubmit((data) => {
    if (!data.nome) return;
    createMutation.mutate(data);
  });

  const onEdit = editForm.handleSubmit((data) => {
    if (!editing) return;
    updateMutation.mutate({ id: editing.id, data });
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{lojas?.length ?? 0} loja(s)/filial(is) cadastrada(s)</p>
        <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" />Nova Loja
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)
        ) : lojas?.length === 0 ? (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Nenhuma loja cadastrada</p>
          </div>
        ) : (
          lojas?.map((l: any) => (
            <Card key={l.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => {
                    setEditing(l);
                    editForm.setValue("nome", l.nome);
                    editForm.setValue("cnpj", l.cnpj ?? "");
                    editForm.setValue("telefone", l.telefone ?? "");
                    editForm.setValue("email", l.email ?? "");
                    editForm.setValue("rua", l.rua ?? "");
                    editForm.setValue("numero", l.numero ?? "");
                    editForm.setValue("bairro", l.bairro ?? "");
                    editForm.setValue("complemento", l.complemento ?? "");
                    editForm.setValue("cep", l.cep ?? "");
                    editForm.setValue("cidade", l.cidade ?? "");
                    editForm.setValue("estado", l.estado ?? "");
                  }}>
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <p className="font-semibold text-sm">{l.nome}</p>
                {l.cidade && <p className="text-xs text-muted-foreground mt-0.5">{l.cidade}{l.estado ? ` - ${l.estado}` : ""}</p>}
                {l.telefone && (
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                    <Phone className="w-3 h-3" />{l.telefone}
                  </div>
                )}
                {l.ativa !== false ? (
                  <Badge className="mt-2 bg-emerald-100 text-emerald-800 text-xs">Ativa</Badge>
                ) : (
                  <Badge className="mt-2 bg-gray-100 text-gray-700 text-xs">Inativa</Badge>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Nova Loja/Filial</DialogTitle></DialogHeader>
          <form onSubmit={onAdd} className="space-y-3">
            <div><Label>Nome *</Label><Input {...addForm.register("nome")} placeholder="Nome da loja" className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CNPJ</Label><Input {...addForm.register("cnpj")} placeholder="00.000.000/0000-00" className="mt-1.5" /></div>
              <div><Label>Telefone</Label><Input {...addForm.register("telefone")} className="mt-1.5" /></div>
            </div>
            <div><Label>E-mail</Label><Input {...addForm.register("email")} type="email" className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CEP</Label><Input {...addForm.register("cep")} placeholder="00000-000" className="mt-1.5" /></div>
              <div><Label>Bairro</Label><Input {...addForm.register("bairro")} className="mt-1.5" /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2"><Label>Rua</Label><Input {...addForm.register("rua")} className="mt-1.5" /></div>
              <div><Label>Número</Label><Input {...addForm.register("numero")} className="mt-1.5" /></div>
            </div>
            <div><Label>Complemento</Label><Input {...addForm.register("complemento")} className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Cidade</Label><Input {...addForm.register("cidade")} className="mt-1.5" /></div>
              <div><Label>Estado</Label><Input {...addForm.register("estado")} placeholder="SP" maxLength={2} className="mt-1.5" /></div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Cadastrar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={editing !== null} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Editar Loja</DialogTitle></DialogHeader>
          <form onSubmit={onEdit} className="space-y-3">
            <div><Label>Nome *</Label><Input {...editForm.register("nome")} className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CNPJ</Label><Input {...editForm.register("cnpj")} className="mt-1.5" /></div>
              <div><Label>Telefone</Label><Input {...editForm.register("telefone")} className="mt-1.5" /></div>
            </div>
            <div><Label>E-mail</Label><Input {...editForm.register("email")} type="email" className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CEP</Label><Input {...editForm.register("cep")} className="mt-1.5" /></div>
              <div><Label>Bairro</Label><Input {...editForm.register("bairro")} className="mt-1.5" /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2"><Label>Rua</Label><Input {...editForm.register("rua")} className="mt-1.5" /></div>
              <div><Label>Número</Label><Input {...editForm.register("numero")} className="mt-1.5" /></div>
            </div>
            <div><Label>Complemento</Label><Input {...editForm.register("complemento")} className="mt-1.5" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Cidade</Label><Input {...editForm.register("cidade")} className="mt-1.5" /></div>
              <div><Label>Estado</Label><Input {...editForm.register("estado")} maxLength={2} className="mt-1.5" /></div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Usuários ─────────────────────────────────────────────────────────────────
function UsuariosTab() {
  const { data: usuarios, isLoading } = trpc.configuracoes.listUsuarios.useQuery();
  const { user: currentUser } = useAuth();

  const roleConfig: Record<string, { label: string; color: string }> = {
    admin: { label: "Admin", color: "bg-red-100 text-red-800" },
    vendedor: { label: "Vendedor", color: "bg-blue-100 text-blue-800" },
    financeiro: { label: "Financeiro", color: "bg-emerald-100 text-emerald-800" },
    secretaria: { label: "Secretária", color: "bg-purple-100 text-purple-800" },
    user: { label: "Usuário", color: "bg-gray-100 text-gray-700" },
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-muted/50 rounded-lg border border-border">
        <p className="text-sm text-muted-foreground">
          <strong>Nota:</strong> Usuários são criados automaticamente ao fazer login pelo sistema. 
          Para alterar o papel de um usuário, utilize o painel de banco de dados.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden sm:table-cell">E-mail</TableHead>
                <TableHead>Papel</TableHead>
                <TableHead className="hidden md:table-cell">Último Acesso</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 4 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
                ))
              ) : usuarios?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Nenhum usuário cadastrado</TableCell></TableRow>
              ) : (
                usuarios?.map((u: any) => {
                  const roleCfg = roleConfig[u.role] ?? { label: u.role, color: "bg-gray-100 text-gray-700" };
                  const isCurrentUser = u.id === (currentUser as any)?.id;
                  return (
                    <TableRow key={u.id} className={`hover:bg-muted/40 ${isCurrentUser ? "bg-primary/5" : ""}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-semibold text-primary">{u.name?.charAt(0)?.toUpperCase() ?? "?"}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">{u.name ?? "Sem nome"}</p>
                            {isCurrentUser && <p className="text-xs text-primary">Você</p>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{u.email ?? "—"}</TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${roleCfg.color}`}>{roleCfg.label}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleDateString("pt-BR") : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────
export default function ConfiguracoesPage() {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Configurações do Sistema</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Gerencie médicos, fonoaudiólogas, lojas e usuários</p>
      </div>

      <Tabs defaultValue="medicos">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="medicos" className="gap-1.5">
            <Stethoscope className="w-3.5 h-3.5" />
            Médicos
          </TabsTrigger>
          <TabsTrigger value="fonos" className="gap-1.5">
            <Users className="w-3.5 h-3.5" />
            Fonoaudiólogas
          </TabsTrigger>
          <TabsTrigger value="lojas" className="gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            Lojas
          </TabsTrigger>
          <TabsTrigger value="usuarios" className="gap-1.5">
            <UserCog className="w-3.5 h-3.5" />
            Usuários
          </TabsTrigger>
        </TabsList>

        <TabsContent value="medicos" className="mt-5"><MedicosTab /></TabsContent>
        <TabsContent value="fonos" className="mt-5"><FonosTab /></TabsContent>
        <TabsContent value="lojas" className="mt-5"><LojasTab /></TabsContent>
        <TabsContent value="usuarios" className="mt-5"><UsuariosTab /></TabsContent>
      </Tabs>
    </div>
  );
}
