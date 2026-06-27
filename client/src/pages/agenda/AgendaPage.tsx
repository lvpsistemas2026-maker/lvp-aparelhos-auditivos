import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Plus, ChevronLeft, ChevronRight, Calendar, Clock,
  User, Stethoscope, Edit, X, CheckCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  agendado: { label: "Agendado", color: "text-blue-700", bg: "bg-blue-100" },
  confirmado: { label: "Confirmado", color: "text-emerald-700", bg: "bg-emerald-100" },
  realizado: { label: "Realizado", color: "text-primary", bg: "bg-primary/10" },
  cancelado: { label: "Cancelado", color: "text-red-700", bg: "bg-red-100" },
  faltou: { label: "Faltou", color: "text-orange-700", bg: "bg-orange-100" },
};

const tipoConfig: Record<string, string> = {
  avaliacao: "Avaliação",
  retorno: "Retorno",
  adaptacao: "Adaptação",
  manutencao: "Manutenção",
  teste: "Teste",
  outro: "Outro",
};

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

function formatTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatDateTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export default function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingConsulta, setEditingConsulta] = useState<any>(null);
  const utils = trpc.useUtils();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Datas do mês
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const dataInicio = new Date(year, month, 1).toISOString();
  const dataFim = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

  const { data: consultas, isLoading } = trpc.agenda.list.useQuery({ dataInicio, dataFim });
  const { data: clientes } = trpc.clientes.list.useQuery({ pageSize: 100 });
  const { data: medicos } = trpc.configuracoes.listMedicos.useQuery();
  const { data: fonos } = trpc.configuracoes.listFonos.useQuery();
  const { data: lojas } = trpc.configuracoes.listLojas.useQuery();

  const createMutation = trpc.agenda.create.useMutation({
    onSuccess: () => {
      toast.success("Consulta agendada!");
      utils.agenda.list.invalidate();
      utils.agenda.statsHoje.invalidate();
      setShowAddDialog(false);
      addForm.reset();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.agenda.update.useMutation({
    onSuccess: () => {
      toast.success("Consulta atualizada!");
      utils.agenda.list.invalidate();
      utils.agenda.statsHoje.invalidate();
      setEditingConsulta(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const addForm = useForm({
    defaultValues: {
      clienteId: "", medicoId: "", fonoId: "", lojaId: "",
      dataHora: selectedDate ? `${selectedDate.toISOString().split("T")[0]}T08:00` : "",
      duracao: "60",
      tipo: "avaliacao",
      observacoes: "",
    },
  });

  const editForm = useForm({
    defaultValues: { status: "agendado", observacoes: "" },
  });

  const onAdd = addForm.handleSubmit((data) => {
    if (!data.dataHora) { toast.error("Data e hora são obrigatórias"); return; }
    createMutation.mutate({
      clienteId: data.clienteId ? parseInt(data.clienteId) : undefined,
      medicoId: data.medicoId ? parseInt(data.medicoId) : undefined,
      fonoId: data.fonoId ? parseInt(data.fonoId) : undefined,
      lojaId: data.lojaId ? parseInt(data.lojaId) : undefined,
      dataHora: new Date(data.dataHora).toISOString(),
      duracao: parseInt(data.duracao) || 60,
      tipo: data.tipo as any,
      observacoes: data.observacoes || undefined,
    });
  });

  const onEdit = editForm.handleSubmit((data) => {
    if (!editingConsulta) return;
    updateMutation.mutate({
      id: editingConsulta.consulta.id,
      data: {
        status: data.status as any,
        observacoes: data.observacoes || undefined,
      },
    });
  });

  // Agrupar consultas por dia
  const consultasPorDia = useMemo(() => {
    const map: Record<number, any[]> = {};
    consultas?.forEach(c => {
      const day = new Date(c.consulta.dataHora).getDate();
      if (!map[day]) map[day] = [];
      map[day].push(c);
    });
    return map;
  }, [consultas]);

  // Consultas do dia selecionado
  const consultasDia = useMemo(() => {
    if (!selectedDate) return [];
    const day = selectedDate.getDate();
    const dayMonth = selectedDate.getMonth();
    const dayYear = selectedDate.getFullYear();
    return (consultas ?? []).filter(c => {
      const d = new Date(c.consulta.dataHora);
      return d.getDate() === day && d.getMonth() === dayMonth && d.getFullYear() === dayYear;
    }).sort((a, b) => new Date(a.consulta.dataHora).getTime() - new Date(b.consulta.dataHora).getTime());
  }, [consultas, selectedDate]);

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return day === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear();
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Agenda</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Gerenciamento de consultas</p>
        </div>
        <Button
          onClick={() => {
            setShowAddDialog(true);
            if (selectedDate) {
              addForm.setValue("dataHora", `${selectedDate.toISOString().split("T")[0]}T08:00`);
            }
          }}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Agendar Consulta
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Calendário */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">
                {MESES[month]} {year}
              </CardTitle>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Cabeçalho dos dias */}
            <div className="grid grid-cols-7 mb-2">
              {DIAS_SEMANA.map(dia => (
                <div key={dia} className="text-center text-xs font-medium text-muted-foreground py-1">{dia}</div>
              ))}
            </div>
            {/* Dias do mês */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dayConsultas = consultasPorDia[day] ?? [];
                const today = isToday(day);
                const selected = isSelected(day);

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(new Date(year, month, day))}
                    className={cn(
                      "relative aspect-square rounded-lg flex flex-col items-center justify-start pt-1.5 text-sm transition-all hover:bg-muted",
                      today && !selected && "ring-2 ring-primary ring-offset-1",
                      selected && "bg-primary text-primary-foreground hover:bg-primary/90",
                    )}
                  >
                    <span className="font-medium leading-none">{day}</span>
                    {dayConsultas.length > 0 && (
                      <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                        {dayConsultas.slice(0, 3).map((c: any, idx: number) => {
                          const cfg = statusConfig[c.consulta.status];
                          return (
                            <span
                              key={idx}
                              className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                selected ? "bg-primary-foreground/70" : cfg?.bg ?? "bg-gray-300",
                              )}
                            />
                          );
                        })}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Consultas do dia */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              {selectedDate
                ? selectedDate.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
                : "Selecione um dia"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
              </div>
            ) : consultasDia.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground px-4">
                <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Nenhuma consulta neste dia</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    setShowAddDialog(true);
                    if (selectedDate) {
                      addForm.setValue("dataHora", `${selectedDate.toISOString().split("T")[0]}T08:00`);
                    }
                  }}
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Agendar
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {consultasDia.map((c: any) => {
                  const cfg = statusConfig[c.consulta.status];
                  return (
                    <div key={c.consulta.id} className="px-4 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                            <span className="text-sm font-semibold">{formatTime(c.consulta.dataHora)}</span>
                            <Badge className={`text-xs ${cfg?.bg} ${cfg?.color}`}>{cfg?.label}</Badge>
                          </div>
                          {c.clienteNome && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <User className="w-3 h-3" />
                              <span className="truncate">{c.clienteNome}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                            <span className="capitalize">{tipoConfig[c.consulta.tipo] ?? c.consulta.tipo}</span>
                            {c.medicoNome && <span>· Dr. {c.medicoNome}</span>}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 flex-shrink-0"
                          onClick={() => {
                            setEditingConsulta(c);
                            editForm.setValue("status", c.consulta.status);
                            editForm.setValue("observacoes", c.consulta.observacoes ?? "");
                          }}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dialog Agendar */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Agendar Consulta</DialogTitle></DialogHeader>
          <form onSubmit={onAdd} className="space-y-4">
            <div>
              <Label>Cliente</Label>
              <Select onValueChange={v => addForm.setValue("clienteId", v)}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione o cliente..." /></SelectTrigger>
                <SelectContent>
                  {clientes?.data.map((c: any) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.nomeCompleto}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Data e Hora *</Label>
                <Input {...addForm.register("dataHora")} type="datetime-local" className="mt-1.5" />
              </div>
              <div>
                <Label>Duração (min)</Label>
                <Input {...addForm.register("duracao")} type="number" min="15" step="15" className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label>Tipo</Label>
              <Select onValueChange={v => addForm.setValue("tipo", v)} defaultValue="avaliacao">
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(tipoConfig).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Médico</Label>
                <Select onValueChange={v => addForm.setValue("medicoId", v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {medicos?.map((m: any) => (
                      <SelectItem key={m.id} value={m.id.toString()}>Dr. {m.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Fonoaudióloga</Label>
                <Select onValueChange={v => addForm.setValue("fonoId", v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {fonos?.map((f: any) => (
                      <SelectItem key={f.id} value={f.id.toString()}>{f.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Loja</Label>
              <Select onValueChange={v => addForm.setValue("lojaId", v)}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione a loja..." /></SelectTrigger>
                <SelectContent>
                  {lojas?.map((l: any) => (
                    <SelectItem key={l.id} value={l.id.toString()}>{l.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Observações</Label>
              <Textarea {...addForm.register("observacoes")} placeholder="Observações..." className="mt-1.5" rows={2} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>Agendar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar Status */}
      <Dialog open={editingConsulta !== null} onOpenChange={open => !open && setEditingConsulta(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Atualizar Consulta</DialogTitle>
          </DialogHeader>
          {editingConsulta && (
            <div className="mb-4 p-3 bg-muted/50 rounded-lg text-sm">
              <p className="font-medium">{editingConsulta.clienteNome ?? "Sem cliente"}</p>
              <p className="text-muted-foreground text-xs mt-0.5">{formatDateTime(editingConsulta.consulta.dataHora)}</p>
            </div>
          )}
          <form onSubmit={onEdit} className="space-y-4">
            <div>
              <Label>Status</Label>
              <Select onValueChange={v => editForm.setValue("status", v)} defaultValue={editForm.watch("status")}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(statusConfig).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Observações</Label>
              <Textarea {...editForm.register("observacoes")} className="mt-1.5" rows={2} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingConsulta(null)}>Cancelar</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
