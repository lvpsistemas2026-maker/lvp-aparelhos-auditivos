import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft, Edit, User, MapPin, Stethoscope, FileText, CreditCard } from "lucide-react";
import { useState } from "react";

const statusConfig: Record<string, { label: string; color: string }> = {
  rascunho: { label: "Rascunho", color: "bg-gray-100 text-gray-700" },
  enviado: { label: "Enviado", color: "bg-blue-100 text-blue-800" },
  aprovado: { label: "Aprovado", color: "bg-emerald-100 text-emerald-800" },
  recusado: { label: "Recusado", color: "bg-red-100 text-red-800" },
  concluido: { label: "Concluído", color: "bg-primary/10 text-primary" },
  cancelado: { label: "Cancelado", color: "bg-orange-100 text-orange-800" },
};

const tipoConfig: Record<string, string> = {
  venda: "Venda",
  garantia: "Troca em Garantia",
  conserto: "Conserto",
};

const pagamentoConfig: Record<string, string> = {
  dinheiro: "Dinheiro",
  cartao_credito: "Cartão de Crédito",
  cartao_debito: "Cartão de Débito",
  pix: "PIX",
  boleto: "Boleto",
  cheque: "Cheque",
  financiamento: "Financiamento",
  outro: "Outro",
};

function formatCurrency(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "—";
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(num);
}

function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("pt-BR");
}

export default function OrcamentoDetalhe() {
  const params = useParams<{ id: string }>();
  const orcamentoId = parseInt(params.id);
  const [showEditStatus, setShowEditStatus] = useState(false);
  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.orcamentos.getById.useQuery({ id: orcamentoId });

  const updateMutation = trpc.orcamentos.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Orçamento atualizado!");
      utils.orcamentos.getById.invalidate({ id: orcamentoId });
      utils.orcamentos.list.invalidate();
      setShowEditStatus(false);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const editForm = useForm({ defaultValues: { status: "rascunho", observacoes: "" } });

  const onEditSubmit = editForm.handleSubmit((formData) => {
    updateMutation.mutate({
      id: orcamentoId,
      status: formData.status as any,
      observacao: formData.observacoes || undefined,
    });
  });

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
        <p className="text-muted-foreground">Orçamento não encontrado.</p>
        <Link href="/orcamentos">
          <Button variant="outline" className="mt-4">Voltar</Button>
        </Link>
      </div>
    );
  }

  const { orcamento, itens, clienteNome, medicoNome, fonoNome } = data;
  const lojaNome = null;
  const statusCfg = statusConfig[orcamento.status];
  const subtotal = itens.reduce((acc: number, item: any) => acc + parseFloat(item.subtotal ?? "0"), 0);
  const desconto = parseFloat(orcamento.desconto ?? "0");
  const total = parseFloat(orcamento.total ?? "0");
  const comissaoFonoValor = parseFloat(orcamento.comissaoFonoValor ?? "0");
  const comissaoFonoPct = parseFloat(orcamento.comissaoFonoPorcentagem ?? "0");
  const comissaoMedicoValor = parseFloat(orcamento.comissaoMedicoValor ?? "0");
  const comissaoMedicoPct = parseFloat(orcamento.comissaoMedicoPorcentagem ?? "0");
  const temComissao = (comissaoFonoValor > 0 || comissaoMedicoValor > 0) && orcamento.tipo === "venda";

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/orcamentos">
            <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{orcamento.numero}</h1>
              <Badge className={`${statusCfg?.color} text-sm`}>{statusCfg?.label}</Badge>
              <Badge variant="outline" className="text-sm capitalize">{tipoConfig[orcamento.tipo] ?? orcamento.tipo}</Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">Criado em {formatDate(orcamento.createdAt)}</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => {
            setShowEditStatus(true);
            editForm.setValue("status", orcamento.status);
            editForm.setValue("observacoes", orcamento.observacoes ?? "");
          }}
        >
          <Edit className="w-4 h-4" />
          Atualizar Status
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Informações */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Informações
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {clienteNome && (
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Cliente</p>
                    <p className="text-sm font-medium">{clienteNome}</p>
                  </div>
                </div>
              )}
              {lojaNome && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Loja</p>
                    <p className="text-sm font-medium">{lojaNome}</p>
                  </div>
                </div>
              )}
              {medicoNome && (
                <div className="flex items-center gap-2.5">
                  <Stethoscope className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Médico</p>
                    <p className="text-sm font-medium">Dr. {medicoNome}</p>
                  </div>
                </div>
              )}
              {fonoNome && (
                <div className="flex items-center gap-2.5">
                  <Stethoscope className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Fonoaudióloga</p>
                    <p className="text-sm font-medium">{fonoNome}</p>
                  </div>
                </div>
              )}
              {orcamento.formaPagamento && (
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Pagamento</p>
                    <p className="text-sm font-medium">
                      {pagamentoConfig[orcamento.formaPagamento] ?? orcamento.formaPagamento}
                      {orcamento.numeroParcelas && orcamento.numeroParcelas > 1 && ` (${orcamento.numeroParcelas}x)`}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Totais */}
          <Card>
            <CardContent className="p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {desconto > 0 && (
                <div className="flex justify-between text-sm text-destructive">
                  <span>Desconto</span>
                  <span>- {formatCurrency(desconto)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-primary text-lg">{formatCurrency(total)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Comissões - só exibe em vendas */}
          {orcamento.tipo === "venda" && (
            <Card className="border-amber-200 bg-amber-50/50">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-amber-900 uppercase tracking-wide">Comissões</p>
                  <Badge
                    variant="outline"
                    className={orcamento.indicacaoMedica
                      ? "text-blue-700 border-blue-300 bg-blue-50"
                      : "text-green-700 border-green-300 bg-green-50"}
                  >
                    {orcamento.indicacaoMedica ? "Com Indicação Médica" : "Sem Indicação Médica"}
                  </Badge>
                </div>
                {fonoNome && (
                  <div className="flex justify-between items-center text-sm">
                    <div>
                      <p className="text-xs text-amber-700">Fonoaudióloga</p>
                      <p className="font-medium text-amber-900">{fonoNome}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-amber-700">{comissaoFonoPct.toFixed(1)}%</p>
                      <p className="font-bold text-amber-900">
                        {comissaoFonoValor > 0 ? formatCurrency(comissaoFonoValor) : <span className="text-muted-foreground text-xs">Calculado ao concluir</span>}
                      </p>
                    </div>
                  </div>
                )}
                {medicoNome && comissaoMedicoPct > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <div>
                      <p className="text-xs text-amber-700">Médico</p>
                      <p className="font-medium text-amber-900">Dr. {medicoNome}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-amber-700">{comissaoMedicoPct.toFixed(1)}%</p>
                      <p className="font-bold text-amber-900">
                        {comissaoMedicoValor > 0 ? formatCurrency(comissaoMedicoValor) : <span className="text-muted-foreground text-xs">Calculado ao concluir</span>}
                      </p>
                    </div>
                  </div>
                )}
                {!fonoNome && !medicoNome && (
                  <p className="text-xs text-amber-700">Nenhum profissional vinculado a este orçamento.</p>
                )}
              </CardContent>
            </Card>
          )}

          {orcamento.observacoes && (
            <Card>
              <CardContent className="p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Observações</p>
                <p className="text-sm text-muted-foreground">{orcamento.observacoes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Itens */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Itens do Orçamento
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="text-center">Qtd</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">Preço Unit.</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">Desconto</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itens.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Nenhum item neste orçamento
                      </TableCell>
                    </TableRow>
                  ) : (
                    itens.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{item.descricao}</p>
                            <Badge variant="outline" className="text-xs mt-0.5 capitalize">{item.tipo}</Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-center text-sm">{item.quantidade}</TableCell>
                        <TableCell className="text-right text-sm hidden sm:table-cell">{formatCurrency(item.precoUnitario)}</TableCell>
                        <TableCell className="text-right text-sm hidden sm:table-cell text-muted-foreground">
                          {parseFloat(item.desconto ?? "0") > 0 ? `- ${formatCurrency(item.desconto)}` : "—"}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-sm">{formatCurrency(item.subtotal)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog Editar Status */}
      <Dialog open={showEditStatus} onOpenChange={setShowEditStatus}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Atualizar Status</DialogTitle></DialogHeader>
          <form onSubmit={onEditSubmit} className="space-y-4">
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
              <Textarea {...editForm.register("observacoes")} className="mt-1.5" rows={3} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditStatus(false)}>Cancelar</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
