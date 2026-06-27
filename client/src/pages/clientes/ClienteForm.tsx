import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Save, Loader2, User, MapPin, FileText } from "lucide-react";
import { Link } from "wouter";

const schema = z.object({
  nomeCompleto: z.string().min(2, "Nome obrigatório"),
  cpf: z.string().optional(),
  rg: z.string().optional(),
  dataNascimento: z.string().optional(),
  telefone: z.string().optional(),
  celular: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  comoConheceu: z.string().optional(),
  cep: z.string().optional(),
  rua: z.string().optional(),
  numero: z.string().optional(),
  bairro: z.string().optional(),
  complemento: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  emiteNfTerceiro: z.boolean().optional(),
  nfNomeCompleto: z.string().optional(),
  nfCpfCnpj: z.string().optional(),
  nfRg: z.string().optional(),
  nfDataNascimento: z.string().optional(),
  nfTelefone: z.string().optional(),
  nfCelular: z.string().optional(),
  nfCep: z.string().optional(),
  nfRua: z.string().optional(),
  nfNumero: z.string().optional(),
  nfBairro: z.string().optional(),
  nfComplemento: z.string().optional(),
  nfCidade: z.string().optional(),
  nfEstado: z.string().optional(),
  observacoes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const COMO_CONHECEU_OPTIONS = [
  "Indicação médica", "Indicação de amigo/familiar", "Google", "Redes sociais",
  "Televisão", "Rádio", "Panfleto", "Outro",
];

const ESTADOS_BR = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG",
  "PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"
];

function formatCPF(value: string) {
  return value.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4").slice(0, 14);
}

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) return digits.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  return digits.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
}

function formatCEP(value: string) {
  return value.replace(/\D/g, "").replace(/(\d{5})(\d{3})/, "$1-$2").slice(0, 9);
}

async function buscarCEP(cep: string) {
  const digits = cep.replace(/\D/g, "");
  if (digits.length !== 8) return null;
  try {
    const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
    const data = await res.json();
    if (data.erro) return null;
    return data;
  } catch {
    return null;
  }
}

function validateCPF(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(digits[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(digits[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(digits[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(digits[10]);
}

export default function ClienteForm() {
  const params = useParams<{ id?: string }>();
  const [, navigate] = useLocation();
  const isEditing = !!params.id;
  const clienteId = params.id ? parseInt(params.id) : undefined;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { emiteNfTerceiro: false },
  });

  const emiteNf = watch("emiteNfTerceiro");

  const { data: clienteData, isLoading: loadingCliente } = trpc.clientes.getById.useQuery(
    { id: clienteId! },
    { enabled: isEditing }
  );

  const createMutation = trpc.clientes.create.useMutation({
    onSuccess: (data) => {
      toast.success("Cliente cadastrado com sucesso!");
      navigate(`/clientes/${data.id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.clientes.update.useMutation({
    onSuccess: () => {
      toast.success("Cliente atualizado com sucesso!");
      navigate(`/clientes/${clienteId}`);
    },
    onError: (err) => toast.error(err.message),
  });

  useEffect(() => {
    if (clienteData?.cliente) {
      const c = clienteData.cliente;
      Object.entries(c).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (value instanceof Date) {
            setValue(key as any, value.toISOString().split("T")[0]);
          } else {
            setValue(key as any, value as any);
          }
        }
      });
    }
  }, [clienteData, setValue]);

  const handleCEPBlur = async (field: "cep" | "nfCep") => {
    const cep = watch(field);
    if (!cep) return;
    const data = await buscarCEP(cep);
    if (data) {
      if (field === "cep") {
        setValue("rua", data.logradouro);
        setValue("bairro", data.bairro);
        setValue("cidade", data.localidade);
        setValue("estado", data.uf);
      } else {
        setValue("nfRua", data.logradouro);
        setValue("nfBairro", data.bairro);
        setValue("nfCidade", data.localidade);
        setValue("nfEstado", data.uf);
      }
      toast.success("Endereço preenchido automaticamente");
    }
  };

  const onSubmit = (data: FormData) => {
    if (data.cpf) {
      const digits = data.cpf.replace(/\D/g, "");
      if (digits.length > 0 && !validateCPF(data.cpf)) {
        toast.error("CPF inválido");
        return;
      }
    }

    if (isEditing && clienteId) {
      updateMutation.mutate({ id: clienteId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  if (isEditing && loadingCliente) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={isEditing ? `/clientes/${clienteId}` : "/clientes"}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{isEditing ? "Editar Cliente" : "Novo Cliente"}</h1>
          <p className="text-muted-foreground text-sm">Preencha os dados do cliente</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Dados Pessoais */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              Dados Pessoais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label>Nome Completo *</Label>
                <Input {...register("nomeCompleto")} placeholder="Nome completo do cliente" className="mt-1.5" />
                {errors.nomeCompleto && <p className="text-xs text-destructive mt-1">{errors.nomeCompleto.message}</p>}
              </div>

              <div>
                <Label>CPF</Label>
                <Input
                  {...register("cpf")}
                  placeholder="000.000.000-00"
                  className="mt-1.5"
                  onChange={e => setValue("cpf", formatCPF(e.target.value))}
                />
              </div>

              <div>
                <Label>RG</Label>
                <Input {...register("rg")} placeholder="RG" className="mt-1.5" />
              </div>

              <div>
                <Label>Data de Nascimento</Label>
                <Input {...register("dataNascimento")} type="date" className="mt-1.5" />
              </div>

              <div>
                <Label>Como conheceu a LVP?</Label>
                <Select onValueChange={v => setValue("comoConheceu", v)} defaultValue={watch("comoConheceu")}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {COMO_CONHECEU_OPTIONS.map(opt => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Telefone</Label>
                <Input
                  {...register("telefone")}
                  placeholder="(00) 0000-0000"
                  className="mt-1.5"
                  onChange={e => setValue("telefone", formatPhone(e.target.value))}
                />
              </div>

              <div>
                <Label>Celular</Label>
                <Input
                  {...register("celular")}
                  placeholder="(00) 00000-0000"
                  className="mt-1.5"
                  onChange={e => setValue("celular", formatPhone(e.target.value))}
                />
              </div>

              <div>
                <Label>E-mail</Label>
                <Input {...register("email")} type="email" placeholder="email@exemplo.com" className="mt-1.5" />
                {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Endereço */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Endereço
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>CEP</Label>
                <Input
                  {...register("cep")}
                  placeholder="00000-000"
                  className="mt-1.5"
                  onChange={e => setValue("cep", formatCEP(e.target.value))}
                  onBlur={() => handleCEPBlur("cep")}
                />
              </div>
              <div className="md:col-span-2">
                <Label>Rua</Label>
                <Input {...register("rua")} placeholder="Rua, Avenida..." className="mt-1.5" />
              </div>
              <div>
                <Label>Número</Label>
                <Input {...register("numero")} placeholder="Nº" className="mt-1.5" />
              </div>
              <div>
                <Label>Bairro</Label>
                <Input {...register("bairro")} placeholder="Bairro" className="mt-1.5" />
              </div>
              <div>
                <Label>Complemento</Label>
                <Input {...register("complemento")} placeholder="Apto, Bloco..." className="mt-1.5" />
              </div>
              <div>
                <Label>Cidade</Label>
                <Input {...register("cidade")} placeholder="Cidade" className="mt-1.5" />
              </div>
              <div>
                <Label>Estado</Label>
                <Select onValueChange={v => setValue("estado", v)} defaultValue={watch("estado")}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="UF" />
                  </SelectTrigger>
                  <SelectContent>
                    {ESTADOS_BR.map(uf => (
                      <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Nota Fiscal */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Nota Fiscal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch
                checked={emiteNf ?? false}
                onCheckedChange={v => setValue("emiteNfTerceiro", v)}
              />
              <Label className="cursor-pointer">Emitir nota fiscal em nome de outra pessoa/empresa</Label>
            </div>

            {emiteNf && (
              <div className="space-y-4 pt-2">
                <Separator />
                <p className="text-sm font-medium text-muted-foreground">Dados do Titular da Nota Fiscal</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label>Nome Completo / Razão Social</Label>
                    <Input {...register("nfNomeCompleto")} placeholder="Nome ou razão social" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>CPF ou CNPJ</Label>
                    <Input {...register("nfCpfCnpj")} placeholder="CPF ou CNPJ" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>RG</Label>
                    <Input {...register("nfRg")} placeholder="RG" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Data de Nascimento</Label>
                    <Input {...register("nfDataNascimento")} type="date" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Telefone</Label>
                    <Input {...register("nfTelefone")} placeholder="(00) 0000-0000" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Celular</Label>
                    <Input {...register("nfCelular")} placeholder="(00) 00000-0000" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>CEP</Label>
                    <Input
                      {...register("nfCep")}
                      placeholder="00000-000"
                      className="mt-1.5"
                      onChange={e => setValue("nfCep", formatCEP(e.target.value))}
                      onBlur={() => handleCEPBlur("nfCep")}
                    />
                  </div>
                  <div>
                    <Label>Rua</Label>
                    <Input {...register("nfRua")} placeholder="Rua, Avenida..." className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Número</Label>
                    <Input {...register("nfNumero")} placeholder="Nº" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Bairro</Label>
                    <Input {...register("nfBairro")} placeholder="Bairro" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Complemento</Label>
                    <Input {...register("nfComplemento")} placeholder="Apto, Bloco..." className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Cidade</Label>
                    <Input {...register("nfCidade")} placeholder="Cidade" className="mt-1.5" />
                  </div>
                  <div>
                    <Label>Estado</Label>
                    <Select onValueChange={v => setValue("nfEstado", v)}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder="UF" />
                      </SelectTrigger>
                      <SelectContent>
                        {ESTADOS_BR.map(uf => (
                          <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Observações */}
        <Card>
          <CardContent className="p-5">
            <Label>Observações</Label>
            <Textarea {...register("observacoes")} placeholder="Observações gerais sobre o cliente..." className="mt-1.5 min-h-[80px]" />
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pb-4">
          <Link href={isEditing ? `/clientes/${clienteId}` : "/clientes"}>
            <Button variant="outline" type="button">Cancelar</Button>
          </Link>
          <Button type="submit" disabled={isLoading} className="gap-2">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isEditing ? "Salvar Alterações" : "Cadastrar Cliente"}
          </Button>
        </div>
      </form>
    </div>
  );
}
