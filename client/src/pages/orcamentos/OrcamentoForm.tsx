import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowLeft, Plus, Trash2, Save, Loader2, FileText } from "lucide-react";
import { Link } from "wouter";

type ItemOrcamento = {
  tipo: "aparelho" | "acessorio" | "servico";
  aparelhoId?: number;
  acessorioId?: number;
  descricao: string;
  quantidade: number;
  precoUnitario: string;
  desconto: string;
  subtotal: string;
};

const FORMAS_PAGAMENTO = [
  { value: "dinheiro", label: "Dinheiro" },
  { value: "cartao_credito", label: "Cartão de Crédito" },
  { value: "cartao_debito", label: "Cartão de Débito" },
  { value: "pix", label: "PIX" },
  { value: "boleto", label: "Boleto" },
  { value: "cheque", label: "Cheque" },
  { value: "financiamento", label: "Financiamento" },
  { value: "outro", label: "Outro" },
];

function calcSubtotal(qtd: number, preco: string, desc: string): string {
  const p = parseFloat(preco.replace(",", ".")) || 0;
  const d = parseFloat(desc.replace(",", ".")) || 0;
  return ((p * qtd) - d).toFixed(2);
}

export default function OrcamentoForm() {
  const [, navigate] = useLocation();
  const [tipo, setTipo] = useState<"venda" | "garantia" | "conserto">("venda");
  const [clienteId, setClienteId] = useState<string>("");
  const [medicoId, setMedicoId] = useState<string>("");
  const [fonoId, setFonoId] = useState<string>("");
  const [lojaId, setLojaId] = useState<string>("");
  const [formaPagamento, setFormaPagamento] = useState<string>("");
  const [numeroParcelas, setNumeroParcelas] = useState<string>("1");
  const [desconto, setDesconto] = useState<string>("0");
  const [observacoes, setObservacoes] = useState<string>("");
  const [itens, setItens] = useState<ItemOrcamento[]>([]);
  const [indicacaoMedica, setIndicacaoMedica] = useState<boolean>(false);

  const { data: clientes } = trpc.clientes.list.useQuery({ pageSize: 100 });
  const { data: medicos } = trpc.configuracoes.listMedicos.useQuery();
  const { data: fonos } = trpc.configuracoes.listFonos.useQuery();
  const { data: lojas } = trpc.configuracoes.listLojas.useQuery();
  const { data: modelos } = trpc.estoque.listModelos.useQuery({});

  // Buscar porcentagens reais da fonoaudióloga selecionada
  const fonoSelecionada = fonos?.find((f: any) => f.id === parseInt(fonoId));
  const pctComIndicacao = fonoSelecionada ? parseFloat(fonoSelecionada.porcentagemComIndicacao ?? "10") : 10;
  const pctSemIndicacao = fonoSelecionada ? parseFloat(fonoSelecionada.porcentagemSemIndicacao ?? "20") : 20;
  const pctAtual = indicacaoMedica ? pctComIndicacao : pctSemIndicacao;
  const { data: acessorios } = trpc.estoque.listAcessorios.useQuery({ pageSize: 100 });

  const createMutation = trpc.orcamentos.create.useMutation({
    onSuccess: (data) => {
      toast.success(`Orçamento ${data.numero} criado com sucesso!`);
      navigate(`/orcamentos/${data.id}`);
    },
    onError: (e) => toast.error(e.message),
  });

  const addItem = () => {
    setItens(prev => [...prev, {
      tipo: "servico",
      descricao: "",
      quantidade: 1,
      precoUnitario: "0",
      desconto: "0",
      subtotal: "0",
    }]);
  };

  const removeItem = (index: number) => {
    setItens(prev => prev.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof ItemOrcamento, value: any) => {
    setItens(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      // Recalcular subtotal
      if (["quantidade", "precoUnitario", "desconto"].includes(field)) {
        const item = updated[index];
        updated[index].subtotal = calcSubtotal(
          field === "quantidade" ? value : item.quantidade,
          field === "precoUnitario" ? value : item.precoUnitario,
          field === "desconto" ? value : item.desconto,
        );
      }
      return updated;
    });
  };

  const subtotalGeral = itens.reduce((acc, item) => acc + parseFloat(item.subtotal || "0"), 0);
  const descontoGeral = parseFloat(desconto.replace(",", ".")) || 0;
  const totalGeral = subtotalGeral - descontoGeral;

  const handleSubmit = () => {
    if (itens.length === 0) { toast.error("Adicione pelo menos um item"); return; }
    const hasEmpty = itens.some(i => !i.descricao);
    if (hasEmpty) { toast.error("Preencha a descrição de todos os itens"); return; }

    createMutation.mutate({
      tipo,
      clienteId: clienteId ? parseInt(clienteId) : undefined,
      medicoId: medicoId ? parseInt(medicoId) : undefined,
      fonoId: fonoId ? parseInt(fonoId) : undefined,
      lojaId: lojaId ? parseInt(lojaId) : undefined,
      indicacaoMedica,
      formaPagamento: formaPagamento as any || undefined,
      numeroParcelas: parseInt(numeroParcelas) || 1,
      desconto: descontoGeral.toFixed(2),
      observacoes: observacoes || undefined,
      itens: itens.map(item => ({
        tipo: item.tipo,
        aparelhoId: item.aparelhoId,
        acessorioId: item.acessorioId,
        descricao: item.descricao,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
        desconto: item.desconto,
        subtotal: item.subtotal,
      })),
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/orcamentos">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Novo Orçamento</h1>
          <p className="text-muted-foreground text-sm">Preencha os dados do orçamento</p>
        </div>
      </div>

      {/* Tipo de Orçamento */}
      <Card>
        <CardContent className="p-5">
          <Label className="text-sm font-semibold">Tipo de Orçamento</Label>
          <div className="flex gap-3 mt-2">
            {(["venda", "garantia", "conserto"] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTipo(t)}
                className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                  tipo === t
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                {t === "venda" ? "Venda" : t === "garantia" ? "Troca em Garantia" : "Conserto"}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dados do Orçamento */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Dados do Orçamento
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Cliente</Label>
              <Select onValueChange={setClienteId}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione o cliente..." /></SelectTrigger>
                <SelectContent>
                  {clientes?.data.map((c: any) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.nomeCompleto}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Loja</Label>
              <Select onValueChange={setLojaId}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione a loja..." /></SelectTrigger>
                <SelectContent>
                  {lojas?.map((l: any) => (
                    <SelectItem key={l.id} value={l.id.toString()}>{l.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Médico</Label>
              <Select onValueChange={setMedicoId}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione o médico..." /></SelectTrigger>
                <SelectContent>
                  {medicos?.map((m: any) => (
                    <SelectItem key={m.id} value={m.id.toString()}>Dr. {m.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fonoaudióloga</Label>
              <Select onValueChange={setFonoId}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione a fonoaudióloga..." /></SelectTrigger>
                <SelectContent>
                  {fonos?.map((f: any) => (
                    <SelectItem key={f.id} value={f.id.toString()}>{f.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Indicação Médica - só exibe em vendas */}
          {tipo === "venda" && (
            <div className="rounded-lg border bg-blue-50/50 p-4 space-y-2">
              <Label className="text-sm font-semibold text-blue-900">Indicação Médica</Label>
              <p className="text-xs text-blue-700 mb-3">
                Define a porcentagem de comissão da fonoaudióloga: com indicação (10%) ou sem indicação (20%)
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIndicacaoMedica(true)}
                  className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                    indicacaoMedica
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "border-blue-200 text-blue-700 bg-white hover:border-blue-400"
                  }`}
                >
                  ✓ Com Indicação Médica
                </button>
                <button
                  type="button"
                  onClick={() => setIndicacaoMedica(false)}
                  className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                    !indicacaoMedica
                      ? "bg-green-600 text-white border-green-600 shadow-sm"
                      : "border-green-200 text-green-700 bg-white hover:border-green-400"
                  }`}
                >
                  Sem Indicação Médica
                </button>
              </div>
              {fonoId && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-blue-700">Comissão estimada da fonoaudióloga:</span>
                  <span className="text-xs font-bold text-blue-900">
                    {pctAtual.toFixed(1)}%
                    {totalGeral > 0 && (
                      <span className="ml-1 text-blue-600">
                        = R$ {((totalGeral * pctAtual) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Itens */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Itens do Orçamento</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addItem} className="gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Adicionar Item
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {itens.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border rounded-lg">
              <p className="text-sm">Nenhum item adicionado</p>
              <Button type="button" variant="ghost" size="sm" onClick={addItem} className="mt-2">
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Adicionar primeiro item
              </Button>
            </div>
          ) : (
            itens.map((item, index) => (
              <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {(["aparelho", "acessorio", "servico"] as const).map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateItem(index, "tipo", t)}
                        className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                          item.tipo === t
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {t === "aparelho" ? "Aparelho" : t === "acessorio" ? "Acessório" : "Serviço"}
                      </button>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => removeItem(index)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>

                {item.tipo === "aparelho" && (
                  <div>
                    <Label className="text-xs">Modelo</Label>
                    <Select onValueChange={v => {
                      const modelo = modelos?.find((m: any) => m.id === parseInt(v));
                      updateItem(index, "aparelhoId", parseInt(v));
                      if (modelo) {
                        updateItem(index, "descricao", modelo.nome);
                        updateItem(index, "precoUnitario", modelo.precoVenda ?? "0");
                      }
                    }}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione o modelo..." /></SelectTrigger>
                      <SelectContent>
                        {modelos?.map((m: any) => (
                          <SelectItem key={m.id} value={m.id.toString()}>{m.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {item.tipo === "acessorio" && (
                  <div>
                    <Label className="text-xs">Acessório</Label>
                    <Select onValueChange={v => {
                      const acessorio = acessorios?.data.find((a: any) => a.id === parseInt(v));
                      updateItem(index, "acessorioId", parseInt(v));
                      if (acessorio) {
                        updateItem(index, "descricao", acessorio.nome);
                        updateItem(index, "precoUnitario", acessorio.precoVenda ?? "0");
                      }
                    }}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione o acessório..." /></SelectTrigger>
                      <SelectContent>
                        {acessorios?.data.map((a: any) => (
                          <SelectItem key={a.id} value={a.id.toString()}>{a.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label className="text-xs">Descrição</Label>
                  <Input
                    value={item.descricao}
                    onChange={e => updateItem(index, "descricao", e.target.value)}
                    placeholder="Descrição do item..."
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <Label className="text-xs">Qtd</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantidade}
                      onChange={e => updateItem(index, "quantidade", parseInt(e.target.value) || 1)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Preço Unit.</Label>
                    <Input
                      value={item.precoUnitario}
                      onChange={e => updateItem(index, "precoUnitario", e.target.value)}
                      placeholder="0,00"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Desconto</Label>
                    <Input
                      value={item.desconto}
                      onChange={e => updateItem(index, "desconto", e.target.value)}
                      placeholder="0,00"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Subtotal</Label>
                    <div className="mt-1 h-9 px-3 flex items-center bg-muted rounded-md text-sm font-semibold">
                      {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(parseFloat(item.subtotal || "0"))}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Pagamento e Totais */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Forma de Pagamento</Label>
              <Select onValueChange={setFormaPagamento}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Selecione..." /></SelectTrigger>
                <SelectContent>
                  {FORMAS_PAGAMENTO.map(f => (
                    <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Nº de Parcelas</Label>
              <Input
                type="number"
                min="1"
                max="60"
                value={numeroParcelas}
                onChange={e => setNumeroParcelas(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Desconto Geral (R$)</Label>
              <Input
                value={desconto}
                onChange={e => setDesconto(e.target.value)}
                placeholder="0,00"
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label>Observações</Label>
            <Textarea
              value={observacoes}
              onChange={e => setObservacoes(e.target.value)}
              placeholder="Observações do orçamento..."
              className="mt-1.5"
              rows={2}
            />
          </div>

          <Separator />

          {/* Totais */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(subtotalGeral)}</span>
            </div>
            {descontoGeral > 0 && (
              <div className="flex justify-between text-sm text-destructive">
                <span>Desconto</span>
                <span>- {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(descontoGeral)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span className="text-primary">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalGeral)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pb-4">
        <Link href="/orcamentos">
          <Button variant="outline" type="button">Cancelar</Button>
        </Link>
        <Button onClick={handleSubmit} disabled={createMutation.isPending} className="gap-2">
          {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Criar Orçamento
        </Button>
      </div>
    </div>
  );
}
