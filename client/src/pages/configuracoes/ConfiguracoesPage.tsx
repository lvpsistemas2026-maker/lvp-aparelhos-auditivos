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
import { Plus, Edit, Stethoscope, Users, Building2, UserCog, Phone, Mail, Loader2, Search } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useCepLookup } from "@/hooks/useCepLookup";
import { maskPhone, maskCelular } from "@/hooks/usePhoneMask";

// ─── Médicos ─────────────────────────────────────────────────────────────────
const MEDICO_DEFAULTS = {
  nome: "", crm: "", especialidade: "", cpf: "", rg: "", dataNascimento: "",
  telefone: "", celular: "", email: "", clinica: "",
  logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", cep: "",
  observacoes: "", porcentagem: ""
};

function MedicoFormFields({ form, fonos, fonosLoading, fonoIds, setFonoIds, isEdit }: {
  form: any; fonos: any; fonosLoading: boolean;
  fonoIds: number[]; setFonoIds: (v: number[]) => void; isEdit?: boolean;
}) {
  const { loading: cepLoading, error: cepError, lookup: lookupCep } = useCepLookup();
  const { errors } = form.formState;

  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const cep = e.target.value;
    if (cep.replace(/\D/g, "").length === 8) {
      const data = await lookupCep(cep);
      if (data) {
        form.setValue("logradouro", data.logradouro, { shouldDirty: true });
        form.setValue("bairro", data.bairro, { shouldDirty: true });
        form.setValue("cidade", data.cidade, { shouldDirty: true });
        form.setValue("estado", data.estado, { shouldDirty: true });
        toast.success("Endereço preenchido automaticamente!");
      }
    }
  };

  const handleCepSearch = async () => {
    const cep = form.getValues("cep");
    const data = await lookupCep(cep);
    if (data) {
      form.setValue("logradouro", data.logradouro, { shouldDirty: true });
      form.setValue("bairro", data.bairro, { shouldDirty: true });
      form.setValue("cidade", data.cidade, { shouldDirty: true });
      form.setValue("estado", data.estado, { shouldDirty: true });
      toast.success("Endereço preenchido automaticamente!");
    } else if (cepError) {
      toast.error(cepError);
    }
  };

  const toggleFono = (id: number) => {
    if (fonoIds.includes(id)) setFonoIds(fonoIds.filter(x => x !== id));
    else setFonoIds([...fonoIds, id]);
  };
  return (
    <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
      {/* Dados Profissionais */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Dados Profissionais</p>
        <div>
          <Label>Nome Completo <span className="text-destructive">*</span></Label>
          <Input
            {...form.register("nome", { required: "Nome é obrigatório" })}
            placeholder="Nome completo"
            className={`mt-1.5 ${errors.nome ? "border-destructive focus-visible:ring-destructive" : ""}`}
          />
          <FieldError message={errors.nome?.message} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>CRM</Label><Input {...form.register("crm")} placeholder="CRM/UF" className="mt-1.5" /></div>
          <div><Label>Especialidade</Label><Input {...form.register("especialidade")} placeholder="Otorrinolaringologia" className="mt-1.5" /></div>
        </div>
        <div><Label>Clínica / Consultório</Label><Input {...form.register("clinica")} placeholder="Nome da clínica ou consultório" className="mt-1.5" /></div>
      </div>
      {/* Dados Pessoais */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Dados Pessoais</p>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>CPF</Label><Input {...form.register("cpf")} placeholder="000.000.000-00" className="mt-1.5" /></div>
          <div><Label>RG</Label><Input {...form.register("rg")} placeholder="00.000.000-0" className="mt-1.5" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Data de Nascimento</Label><Input {...form.register("dataNascimento")} type="date" className="mt-1.5" /></div>
        </div>
      </div>
      {/* Contato */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contato</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Telefone</Label>
            <Input
              {...form.register("telefone")}
              placeholder="(00) 0000-0000"
              maxLength={14}
              className="mt-1.5"
              onChange={(e) => form.setValue("telefone", maskPhone(e.target.value), { shouldDirty: true })}
            />
          </div>
          <div>
            <Label>Celular</Label>
            <Input
              {...form.register("celular")}
              placeholder="(00) 00000-0000"
              maxLength={15}
              className="mt-1.5"
              onChange={(e) => form.setValue("celular", maskCelular(e.target.value), { shouldDirty: true })}
            />
          </div>
        </div>
        <div><Label>E-mail</Label><Input {...form.register("email")} type="email" placeholder="medico@clinica.com.br" className="mt-1.5" /></div>
      </div>
      {/* Endereço */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Endereço</p>
        {/* CEP com busca automática */}
        <div>
          <Label>CEP</Label>
          <div className="flex gap-2 mt-1.5">
            <Input
              {...form.register("cep")}
              placeholder="00000-000"
              maxLength={9}
              onBlur={handleCepBlur}
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCepSearch}
              disabled={cepLoading}
              className="shrink-0 gap-1.5 px-3"
            >
              {cepLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              {cepLoading ? "Buscando..." : "Buscar"}
            </Button>
          </div>
          {cepError && <p className="text-xs text-destructive mt-1">{cepError}</p>}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2"><Label>Logradouro</Label><Input {...form.register("logradouro")} placeholder="Rua, Av., Alameda..." className="mt-1.5" /></div>
          <div><Label>Número</Label><Input {...form.register("numero")} placeholder="Nº" className="mt-1.5" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Complemento</Label><Input {...form.register("complemento")} placeholder="Sala, Andar..." className="mt-1.5" /></div>
          <div><Label>Bairro</Label><Input {...form.register("bairro")} placeholder="Bairro" className="mt-1.5" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Cidade</Label><Input {...form.register("cidade")} placeholder="Cidade" className="mt-1.5" /></div>
          <div><Label>UF</Label><Input {...form.register("estado")} placeholder="SP" maxLength={2} className="mt-1.5" /></div>
        </div>
      </div>
      {/* Comissão */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Comissão</p>
        <div>
          <Label>Porcentagem de Comissão (%)</Label>
          <div className="relative mt-1.5">
            <Input {...form.register("porcentagem")} type="number" min="0" max="100" step="0.1" placeholder="Ex: 5.0" className="pr-8" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Porcentagem que o médico recebe sobre cada venda de aparelho auditivo</p>
        </div>
      </div>
      {/* Fonoaudiólogas Vinculadas */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Fonoaudiólogas Vinculadas</p>
        <p className="text-xs text-muted-foreground">Selecione as fonoaudiólogas que trabalham na mesma clínica (opcional)</p>
        {fonosLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : fonos && fonos.length > 0 ? (
          <div className="space-y-1.5 max-h-32 overflow-y-auto">
            {fonos.map((f: any) => (
              <label key={f.id} className="flex items-center gap-2 cursor-pointer hover:bg-muted/40 rounded px-1 py-0.5">
                <input type="checkbox" checked={fonoIds.includes(f.id)} onChange={() => toggleFono(f.id)} className="rounded" />
                <span className="text-sm">{f.nome}</span>
                {f.crfa && <span className="text-xs text-muted-foreground">CRFa {f.crfa}</span>}
              </label>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhuma fonoaudióloga cadastrada ainda.</p>
        )}
      </div>
      {/* Observações */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Observações</p>
        <textarea
          {...form.register("observacoes")}
          rows={3}
          placeholder="Observações gerais sobre o médico..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
    </div>
  );
}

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
      toast.success("Médico cadastrado com sucesso!");
      utils.configuracoes.listMedicos.invalidate();
      setShowAdd(false);
      addForm.reset();
      setAddFonoIds([]);
    },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.configuracoes.updateMedico.useMutation({
    onSuccess: () => {
      toast.success("Médico atualizado com sucesso!");
      utils.configuracoes.listMedicos.invalidate();
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const addForm = useForm({
    defaultValues: MEDICO_DEFAULTS,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const editForm = useForm({
    defaultValues: MEDICO_DEFAULTS,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const onAdd = addForm.handleSubmit((data) => {
    createMutation.mutate({ ...data, fonoIds: addFonoIds });
  });

  const onEdit = editForm.handleSubmit((data) => {
    if (!editing) return;
    updateMutation.mutate({ id: editing.id, data, fonoIds: editFonoIds });
  });

  const openEdit = (m: any) => {
    setEditing(m);
    Object.keys(MEDICO_DEFAULTS).forEach(k => editForm.setValue(k as any, m[k] ?? ""));
    setEditFonoIds((m.fonoaudiologas ?? []).map((f: any) => f.fonoId));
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
                <TableHead className="hidden md:table-cell">Clínica</TableHead>
                <TableHead className="hidden lg:table-cell">% Comissão</TableHead>
                <TableHead className="hidden xl:table-cell">Fonoaudiólogas</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
                ))
              ) : medicos?.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Nenhum médico cadastrado</TableCell></TableRow>
              ) : (
                medicos?.map((m: any) => (
                  <TableRow key={m.id} className="hover:bg-muted/40">
                    <TableCell className="font-medium text-sm">Dr(a). {m.nome}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{m.crm ?? "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{m.especialidade ?? "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{m.clinica ?? "—"}</TableCell>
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
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(m)}>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Novo Médico</DialogTitle></DialogHeader>
          <form onSubmit={onAdd}>
            <MedicoFormFields form={addForm} fonos={fonos} fonosLoading={fonosLoading} fonoIds={addFonoIds} setFonoIds={setAddFonoIds} />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => { setShowAdd(false); addForm.reset(); setAddFonoIds([]); }}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Cadastrar Médico</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Editar Médico */}
      <Dialog open={editing !== null} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Editar Médico</DialogTitle></DialogHeader>
          <form onSubmit={onEdit}>
            <MedicoFormFields form={editForm} fonos={fonos} fonosLoading={fonosLoading} fonoIds={editFonoIds} setFonoIds={setEditFonoIds} isEdit />
            <DialogFooter className="mt-4">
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
const FONO_DEFAULTS = {
  nome: "", crfa: "", cpf: "", rg: "", dataNascimento: "",
  telefone: "", celular: "", email: "", clinica: "",
  logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", cep: "",
  observacoes: "", porcentagemComIndicacao: "10", porcentagemSemIndicacao: "20"
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive mt-1 flex items-center gap-1"><span>⚠️</span>{message}</p>;
}

function FonoFormFields({ form }: { form: any }) {
  const { loading: cepLoading, error: cepError, lookup: lookupCep } = useCepLookup();
  const { errors } = form.formState;

  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const cep = e.target.value;
    if (cep.replace(/\D/g, "").length === 8) {
      const data = await lookupCep(cep);
      if (data) {
        form.setValue("logradouro", data.logradouro, { shouldDirty: true });
        form.setValue("bairro", data.bairro, { shouldDirty: true });
        form.setValue("cidade", data.cidade, { shouldDirty: true });
        form.setValue("estado", data.estado, { shouldDirty: true });
        toast.success("Endereço preenchido automaticamente!");
      }
    }
  };

  const handleCepSearch = async () => {
    const cep = form.getValues("cep");
    const data = await lookupCep(cep);
    if (data) {
      form.setValue("logradouro", data.logradouro, { shouldDirty: true });
      form.setValue("bairro", data.bairro, { shouldDirty: true });
      form.setValue("cidade", data.cidade, { shouldDirty: true });
      form.setValue("estado", data.estado, { shouldDirty: true });
      toast.success("Endereço preenchido automaticamente!");
    } else if (cepError) {
      toast.error(cepError);
    }
  };

  return (
    <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
      {/* Dados Profissionais */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Dados Profissionais</p>
        <div>
          <Label>Nome Completo <span className="text-destructive">*</span></Label>
          <Input
            {...form.register("nome", { required: "Nome é obrigatório" })}
            placeholder="Nome completo"
            className={`mt-1.5 ${errors.nome ? "border-destructive focus-visible:ring-destructive" : ""}`}
          />
          <FieldError message={errors.nome?.message} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>CRFa</Label><Input {...form.register("crfa")} placeholder="CRFa/UF" className="mt-1.5" /></div>
        </div>
        <div><Label>Clínica / Consultório</Label><Input {...form.register("clinica")} placeholder="Nome da clínica ou consultório" className="mt-1.5" /></div>
      </div>
      {/* Dados Pessoais */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Dados Pessoais</p>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>CPF</Label><Input {...form.register("cpf")} placeholder="000.000.000-00" className="mt-1.5" /></div>
          <div><Label>RG</Label><Input {...form.register("rg")} placeholder="00.000.000-0" className="mt-1.5" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Data de Nascimento</Label><Input {...form.register("dataNascimento")} type="date" className="mt-1.5" /></div>
        </div>
      </div>
      {/* Contato */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contato</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Telefone</Label>
            <Input
              {...form.register("telefone")}
              placeholder="(00) 0000-0000"
              maxLength={14}
              className="mt-1.5"
              onChange={(e) => form.setValue("telefone", maskPhone(e.target.value), { shouldDirty: true })}
            />
          </div>
          <div>
            <Label>Celular</Label>
            <Input
              {...form.register("celular")}
              placeholder="(00) 00000-0000"
              maxLength={15}
              className="mt-1.5"
              onChange={(e) => form.setValue("celular", maskCelular(e.target.value), { shouldDirty: true })}
            />
          </div>
        </div>
        <div><Label>E-mail</Label><Input {...form.register("email")} type="email" placeholder="fono@clinica.com.br" className="mt-1.5" /></div>
      </div>
      {/* Endereço */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Endereço</p>
        {/* CEP com busca automática */}
        <div>
          <Label>CEP</Label>
          <div className="flex gap-2 mt-1.5">
            <Input
              {...form.register("cep")}
              placeholder="00000-000"
              maxLength={9}
              onBlur={handleCepBlur}
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCepSearch}
              disabled={cepLoading}
              className="shrink-0 gap-1.5 px-3"
            >
              {cepLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              {cepLoading ? "Buscando..." : "Buscar"}
            </Button>
          </div>
          {cepError && <p className="text-xs text-destructive mt-1">{cepError}</p>}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2"><Label>Logradouro</Label><Input {...form.register("logradouro")} placeholder="Rua, Av., Alameda..." className="mt-1.5" /></div>
          <div><Label>Número</Label><Input {...form.register("numero")} placeholder="Nº" className="mt-1.5" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Complemento</Label><Input {...form.register("complemento")} placeholder="Sala, Andar..." className="mt-1.5" /></div>
          <div><Label>Bairro</Label><Input {...form.register("bairro")} placeholder="Bairro" className="mt-1.5" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Cidade</Label><Input {...form.register("cidade")} placeholder="Cidade" className="mt-1.5" /></div>
          <div><Label>UF</Label><Input {...form.register("estado")} placeholder="SP" maxLength={2} className="mt-1.5" /></div>
        </div>
      </div>
      {/* Comissões */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Comissões sobre Venda de Aparelhos</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-sm">Com Indicação Médica (%)</Label>
            <div className="relative mt-1.5">
              <Input {...form.register("porcentagemComIndicacao")} type="number" min="0" max="100" step="0.1" placeholder="10" className="pr-8" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Padrão: 10%</p>
          </div>
          <div>
            <Label className="text-sm">Sem Indicação Médica (%)</Label>
            <div className="relative mt-1.5">
              <Input {...form.register("porcentagemSemIndicacao")} type="number" min="0" max="100" step="0.1" placeholder="20" className="pr-8" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Padrão: 20%</p>
          </div>
        </div>
      </div>
      {/* Observações */}
      <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Observações</p>
        <textarea
          {...form.register("observacoes")}
          rows={3}
          placeholder="Observações gerais sobre a fonoaudióloga..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
    </div>
  );
}

function FonosTab() {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: fonos, isLoading } = trpc.configuracoes.listFonos.useQuery();
  const createMutation = trpc.configuracoes.createFono.useMutation({
    onSuccess: () => {
      toast.success("Fonoaudióloga cadastrada com sucesso!");
      utils.configuracoes.listFonos.invalidate();
      setShowAdd(false);
      addForm.reset();
    },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.configuracoes.updateFono.useMutation({
    onSuccess: () => {
      toast.success("Fonoaudióloga atualizada com sucesso!");
      utils.configuracoes.listFonos.invalidate();
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const addForm = useForm({
    defaultValues: FONO_DEFAULTS,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const editForm = useForm({
    defaultValues: FONO_DEFAULTS,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const onAdd = addForm.handleSubmit((data) => {
    createMutation.mutate(data);
  });

  const onEdit = editForm.handleSubmit((data) => {
    if (!editing) return;
    updateMutation.mutate({ id: editing.id, data });
  });

  const openEdit = (f: any) => {
    setEditing(f);
    Object.keys(FONO_DEFAULTS).forEach(k => editForm.setValue(k as any, f[k] ?? (k === "porcentagemComIndicacao" ? "10" : k === "porcentagemSemIndicacao" ? "20" : "")));
  };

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
                <TableHead className="hidden md:table-cell">Clínica</TableHead>
                <TableHead className="hidden md:table-cell">% c/ Indicação</TableHead>
                <TableHead className="hidden lg:table-cell">% s/ Indicação</TableHead>
                <TableHead className="hidden xl:table-cell">Contato</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}</TableRow>
                ))
              ) : fonos?.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Nenhuma fonoaudióloga cadastrada</TableCell></TableRow>
              ) : (
                fonos?.map((f: any) => (
                  <TableRow key={f.id} className="hover:bg-muted/40">
                    <TableCell className="font-medium text-sm">{f.nome}</TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{f.crfa ?? "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{f.clinica ?? "—"}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">
                      <Badge variant="secondary" className="font-semibold bg-blue-50 text-blue-700 border-blue-200">
                        {parseFloat(f.porcentagemComIndicacao ?? "10").toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">
                      <Badge variant="secondary" className="font-semibold bg-green-50 text-green-700 border-green-200">
                        {parseFloat(f.porcentagemSemIndicacao ?? "20").toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">{f.telefone ?? f.celular ?? f.email ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(f)}>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Nova Fonoaudióloga</DialogTitle></DialogHeader>
          <form onSubmit={onAdd}>
            <FonoFormFields form={addForm} />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => { setShowAdd(false); addForm.reset(); }}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Cadastrar Fonoaudióloga</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Editar Fonoaudióloga */}
      <Dialog open={editing !== null} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Editar Fonoaudióloga</DialogTitle></DialogHeader>
          <form onSubmit={onEdit}>
            <FonoFormFields form={editForm} />
            <DialogFooter className="mt-4">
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
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Complemento</Label><Input {...addForm.register("complemento")} className="mt-1.5" /></div>
              <div><Label>Cidade</Label><Input {...addForm.register("cidade")} className="mt-1.5" /></div>
            </div>
            <div><Label>Estado (UF)</Label><Input {...addForm.register("estado")} placeholder="SP" maxLength={2} className="mt-1.5 max-w-[80px]" /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Cadastrar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={editing !== null} onOpenChange={open => !open && setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Editar Loja/Filial</DialogTitle></DialogHeader>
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
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Complemento</Label><Input {...editForm.register("complemento")} className="mt-1.5" /></div>
              <div><Label>Cidade</Label><Input {...editForm.register("cidade")} className="mt-1.5" /></div>
            </div>
            <div><Label>Estado (UF)</Label><Input {...editForm.register("estado")} maxLength={2} className="mt-1.5 max-w-[80px]" /></div>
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
