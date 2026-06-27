import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft, Edit, Phone, Mail, MapPin, Calendar, FileText,
  User, Clock, CheckCircle, AlertCircle
} from "lucide-react";

function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("pt-BR");
}

function formatDateTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

const statusColors: Record<string, string> = {
  agendado: "bg-blue-100 text-blue-800",
  confirmado: "bg-emerald-100 text-emerald-800",
  realizado: "bg-primary/10 text-primary",
  cancelado: "bg-red-100 text-red-800",
  faltou: "bg-orange-100 text-orange-800",
};

const orcStatusColors: Record<string, string> = {
  rascunho: "bg-gray-100 text-gray-700",
  enviado: "bg-blue-100 text-blue-800",
  aprovado: "bg-emerald-100 text-emerald-800",
  recusado: "bg-red-100 text-red-800",
  concluido: "bg-primary/10 text-primary",
  cancelado: "bg-orange-100 text-orange-800",
};

export default function ClienteDetalhe() {
  const params = useParams<{ id: string }>();
  const clienteId = parseInt(params.id);

  const { data, isLoading } = trpc.clientes.getById.useQuery({ id: clienteId });

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-48 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Cliente não encontrado.</p>
        <Link href="/clientes">
          <Button variant="outline" className="mt-4">Voltar para clientes</Button>
        </Link>
      </div>
    );
  }

  const { cliente, historico, consultas, orcamentos } = data;

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/clientes">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{cliente.nomeCompleto}</h1>
            <p className="text-muted-foreground text-sm">
              Cadastrado em {formatDate(cliente.createdAt)}
            </p>
          </div>
        </div>
        <Link href={`/clientes/${clienteId}/editar`}>
          <Button variant="outline" className="gap-2">
            <Edit className="w-4 h-4" />
            Editar
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Dados do cliente */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Dados Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">CPF</p>
                  <p className="text-sm font-medium">{cliente.cpf ?? "—"}</p>
                </div>
              </div>
              {(cliente.telefone || cliente.celular) && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Contato</p>
                    <p className="text-sm font-medium">{cliente.celular ?? cliente.telefone}</p>
                  </div>
                </div>
              )}
              {cliente.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">E-mail</p>
                    <p className="text-sm font-medium break-all">{cliente.email}</p>
                  </div>
                </div>
              )}
              {cliente.cidade && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Localização</p>
                    <p className="text-sm font-medium">{cliente.cidade}{cliente.estado ? ` - ${cliente.estado}` : ""}</p>
                  </div>
                </div>
              )}
              {cliente.comoConheceu && (
                <div className="pt-1">
                  <Badge variant="secondary" className="text-xs">{cliente.comoConheceu}</Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resumo rápido */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-muted/50 rounded-lg p-2.5">
                  <p className="text-lg font-bold text-foreground">{consultas.length}</p>
                  <p className="text-xs text-muted-foreground">Consultas</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-2.5">
                  <p className="text-lg font-bold text-foreground">{orcamentos.length}</p>
                  <p className="text-xs text-muted-foreground">Orçamentos</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-2.5">
                  <p className="text-lg font-bold text-foreground">{historico.length}</p>
                  <p className="text-xs text-muted-foreground">Atend.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs de histórico */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="historico">
            <TabsList className="w-full">
              <TabsTrigger value="historico" className="flex-1">Histórico</TabsTrigger>
              <TabsTrigger value="consultas" className="flex-1">Consultas ({consultas.length})</TabsTrigger>
              <TabsTrigger value="orcamentos" className="flex-1">Orçamentos ({orcamentos.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="historico" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  {historico.length === 0 ? (
                    <div className="py-10 text-center text-muted-foreground text-sm">
                      Nenhum atendimento registrado
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {historico.map((h: any) => (
                        <div key={h.id} className="px-4 py-3 flex items-start gap-3">
                          <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{h.descricao}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(h.createdAt)}</p>
                          </div>
                          <Badge variant="outline" className="text-xs capitalize flex-shrink-0">{h.tipo}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="consultas" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  {consultas.length === 0 ? (
                    <div className="py-10 text-center text-muted-foreground text-sm">
                      Nenhuma consulta agendada
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {consultas.map((c: any) => (
                        <div key={c.id} className="px-4 py-3 flex items-center gap-3">
                          <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium capitalize">{c.tipo}</p>
                            <p className="text-xs text-muted-foreground">{formatDateTime(c.dataHora)}</p>
                          </div>
                          <Badge className={`text-xs ${statusColors[c.status] ?? "bg-gray-100 text-gray-700"}`}>
                            {c.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orcamentos" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  {orcamentos.length === 0 ? (
                    <div className="py-10 text-center text-muted-foreground text-sm">
                      Nenhum orçamento criado
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {orcamentos.map((o: any) => (
                        <Link key={o.id} href={`/orcamentos/${o.id}`}>
                          <div className="px-4 py-3 flex items-center gap-3 hover:bg-muted/40 cursor-pointer">
                            <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{o.numero}</p>
                              <p className="text-xs text-muted-foreground capitalize">{o.tipo} · {formatDate(o.createdAt)}</p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="text-sm font-semibold">
                                {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(parseFloat(o.total ?? "0"))}
                              </p>
                              <Badge className={`text-xs ${orcStatusColors[o.status] ?? "bg-gray-100 text-gray-700"}`}>
                                {o.status}
                              </Badge>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
