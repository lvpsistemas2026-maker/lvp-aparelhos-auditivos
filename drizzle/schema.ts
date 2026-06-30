import {
  boolean,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  date,
} from "drizzle-orm/mysql-core";

// ─────────────────────────────────────────────
// USUÁRIOS DO SISTEMA
// ─────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["admin", "vendedor", "financeiro", "secretaria"]).default("vendedor").notNull(),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─────────────────────────────────────────────
// HISTÓRICO DE LOGIN
// ─────────────────────────────────────────────
export const loginHistory = mysqlTable("login_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  action: mysqlEnum("action", ["login", "logout", "password_change"]).notNull(),
  ip: varchar("ip", { length: 64 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─────────────────────────────────────────────
// LOJAS / FILIAIS
// ─────────────────────────────────────────────
export const lojas = mysqlTable("lojas", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 200 }).notNull(),
  cnpj: varchar("cnpj", { length: 18 }),
  telefone: varchar("telefone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  cep: varchar("cep", { length: 10 }),
  rua: varchar("rua", { length: 200 }),
  numero: varchar("numero", { length: 20 }),
  bairro: varchar("bairro", { length: 100 }),
  complemento: varchar("complemento", { length: 100 }),
  cidade: varchar("cidade", { length: 100 }),
  estado: varchar("estado", { length: 2 }),
  ativa: boolean("ativa").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// MÉDICOS
// ─────────────────────────────────────────────
export const medicos = mysqlTable("medicos", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 200 }).notNull(),
  crm: varchar("crm", { length: 30 }),
  especialidade: varchar("especialidade", { length: 100 }),
  cpf: varchar("cpf", { length: 14 }),
  rg: varchar("rg", { length: 20 }),
  dataNascimento: date("dataNascimento"),
  telefone: varchar("telefone", { length: 20 }),
  celular: varchar("celular", { length: 20 }),
  email: varchar("email", { length: 320 }),
  clinica: varchar("clinica", { length: 200 }),
  logradouro: varchar("logradouro", { length: 200 }),
  numero: varchar("numero", { length: 20 }),
  complemento: varchar("complemento", { length: 100 }),
  bairro: varchar("bairro", { length: 100 }),
  cidade: varchar("cidade", { length: 100 }),
  estado: varchar("estado", { length: 2 }),
  cep: varchar("cep", { length: 9 }),
  observacoes: text("observacoes"),
  porcentagem: decimal("porcentagem", { precision: 5, scale: 2 }).default("0.00"),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// FONOAUDIÓLOGAS
// ─────────────────────────────────────────────
export const fonoaudiologas = mysqlTable("fonoaudiologas", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 200 }).notNull(),
  crfa: varchar("crfa", { length: 30 }),
  cpf: varchar("cpf", { length: 14 }),
  rg: varchar("rg", { length: 20 }),
  dataNascimento: date("dataNascimento"),
  telefone: varchar("telefone", { length: 20 }),
  celular: varchar("celular", { length: 20 }),
  email: varchar("email", { length: 320 }),
  clinica: varchar("clinica", { length: 200 }),
  logradouro: varchar("logradouro", { length: 200 }),
  numero: varchar("numero", { length: 20 }),
  complemento: varchar("complemento", { length: 100 }),
  bairro: varchar("bairro", { length: 100 }),
  cidade: varchar("cidade", { length: 100 }),
  estado: varchar("estado", { length: 2 }),
  cep: varchar("cep", { length: 9 }),
  observacoes: text("observacoes"),
  // Porcentagem com indicação médica (padrão 10%)
  porcentagemComIndicacao: decimal("porcentagemComIndicacao", { precision: 5, scale: 2 }).default("10.00"),
  // Porcentagem sem indicação médica (padrão 20%)
  porcentagemSemIndicacao: decimal("porcentagemSemIndicacao", { precision: 5, scale: 2 }).default("20.00"),
  ativa: boolean("ativa").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Vinculação Fono <-> Médico com porcentagem
export const fonoMedicoVinculo = mysqlTable("fono_medico_vinculo", {
  id: int("id").autoincrement().primaryKey(),
  fonoId: int("fonoId").notNull().references(() => fonoaudiologas.id),
  medicoId: int("medicoId").notNull().references(() => medicos.id),
  porcentagem: decimal("porcentagem", { precision: 5, scale: 2 }).default("0.00"),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─────────────────────────────────────────────
// CLIENTES
// ─────────────────────────────────────────────
export const clientes = mysqlTable("clientes", {
  id: int("id").autoincrement().primaryKey(),
  // Dados pessoais
  nomeCompleto: varchar("nomeCompleto", { length: 200 }).notNull(),
  cpf: varchar("cpf", { length: 14 }),
  rg: varchar("rg", { length: 20 }),
  dataNascimento: date("dataNascimento"),
  telefone: varchar("telefone", { length: 20 }),
  celular: varchar("celular", { length: 20 }),
  email: varchar("email", { length: 320 }),
  comoConheceu: varchar("comoConheceu", { length: 100 }),
  // Endereço
  cep: varchar("cep", { length: 10 }),
  rua: varchar("rua", { length: 200 }),
  numero: varchar("numero", { length: 20 }),
  bairro: varchar("bairro", { length: 100 }),
  complemento: varchar("complemento", { length: 100 }),
  cidade: varchar("cidade", { length: 100 }),
  estado: varchar("estado", { length: 2 }),
  // Nota Fiscal
  emiteNfTerceiro: boolean("emiteNfTerceiro").default(false),
  nfNomeCompleto: varchar("nfNomeCompleto", { length: 200 }),
  nfCpfCnpj: varchar("nfCpfCnpj", { length: 18 }),
  nfRg: varchar("nfRg", { length: 20 }),
  nfDataNascimento: date("nfDataNascimento"),
  nfTelefone: varchar("nfTelefone", { length: 20 }),
  nfCelular: varchar("nfCelular", { length: 20 }),
  nfCep: varchar("nfCep", { length: 10 }),
  nfRua: varchar("nfRua", { length: 200 }),
  nfNumero: varchar("nfNumero", { length: 20 }),
  nfBairro: varchar("nfBairro", { length: 100 }),
  nfComplemento: varchar("nfComplemento", { length: 100 }),
  nfCidade: varchar("nfCidade", { length: 100 }),
  nfEstado: varchar("nfEstado", { length: 2 }),
  // Controle
  ativo: boolean("ativo").default(true).notNull(),
  lojaId: int("lojaId").references(() => lojas.id),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// MARCAS DE APARELHOS
// ─────────────────────────────────────────────
export const marcas = mysqlTable("marcas", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  ativa: boolean("ativa").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─────────────────────────────────────────────
// MODELOS DE APARELHOS AUDITIVOS
// ─────────────────────────────────────────────
export const modelosAparelho = mysqlTable("modelos_aparelho", {
  id: int("id").autoincrement().primaryKey(),
  marcaId: int("marcaId").notNull().references(() => marcas.id),
  nome: varchar("nome", { length: 200 }).notNull(),
  descricao: text("descricao"),
  tipo: mysqlEnum("tipo", ["BTE", "RIC", "ITE", "ITC", "CIC", "IIC", "CROS", "BiCROS"]),
  precoCompra: decimal("precoCompra", { precision: 10, scale: 2 }),
  precoVenda: decimal("precoVenda", { precision: 10, scale: 2 }),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// APARELHOS EM ESTOQUE (por número de série)
// ─────────────────────────────────────────────
export const aparelhosEstoque = mysqlTable("aparelhos_estoque", {
  id: int("id").autoincrement().primaryKey(),
  modeloId: int("modeloId").notNull().references(() => modelosAparelho.id),
  lojaId: int("lojaId").references(() => lojas.id),
  numeroSerie: varchar("numeroSerie", { length: 100 }).notNull(),
  lado: mysqlEnum("lado", ["direito", "esquerdo", "par", "nao_aplicavel"]).default("nao_aplicavel"),
  cor: varchar("cor", { length: 50 }),
  dataEntrada: date("dataEntrada"),
  status: mysqlEnum("status", ["disponivel", "reservado", "vendido", "conserto", "garantia", "teste"]).default("disponivel").notNull(),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// ACESSÓRIOS
// ─────────────────────────────────────────────
export const acessorios = mysqlTable("acessorios", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 200 }).notNull(),
  descricao: text("descricao"),
  categoria: varchar("categoria", { length: 100 }),
  unidade: varchar("unidade", { length: 20 }).default("un"),
  precoCompra: decimal("precoCompra", { precision: 10, scale: 2 }),
  precoVenda: decimal("precoVenda", { precision: 10, scale: 2 }),
  estoqueAtual: int("estoqueAtual").default(0).notNull(),
  estoqueMinimo: int("estoqueMinimo").default(5).notNull(),
  lojaId: int("lojaId").references(() => lojas.id),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// MOVIMENTAÇÕES DE ESTOQUE
// ─────────────────────────────────────────────
export const movimentacoesEstoque = mysqlTable("movimentacoes_estoque", {
  id: int("id").autoincrement().primaryKey(),
  tipo: mysqlEnum("tipo", ["aparelho", "acessorio"]).notNull(),
  aparelhoId: int("aparelhoId").references(() => aparelhosEstoque.id),
  acessorioId: int("acessorioId").references(() => acessorios.id),
  tipoMovimento: mysqlEnum("tipoMovimento", ["entrada", "saida", "transferencia", "ajuste"]).notNull(),
  quantidade: int("quantidade").notNull(),
  lojaOrigemId: int("lojaOrigemId").references(() => lojas.id),
  lojaDestinoId: int("lojaDestinoId").references(() => lojas.id),
  motivo: text("motivo"),
  usuarioId: int("usuarioId").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─────────────────────────────────────────────
// CONSULTAS / AGENDA
// ─────────────────────────────────────────────
export const consultas = mysqlTable("consultas", {
  id: int("id").autoincrement().primaryKey(),
  clienteId: int("clienteId").references(() => clientes.id),
  medicoId: int("medicoId").references(() => medicos.id),
  fonoId: int("fonoId").references(() => fonoaudiologas.id),
  lojaId: int("lojaId").references(() => lojas.id),
  dataHora: timestamp("dataHora").notNull(),
  duracao: int("duracao").default(60), // minutos
  tipo: mysqlEnum("tipo", ["avaliacao", "retorno", "adaptacao", "manutencao", "teste", "outro"]).default("avaliacao"),
  status: mysqlEnum("status", ["agendado", "confirmado", "realizado", "cancelado", "faltou"]).default("agendado").notNull(),
  observacoes: text("observacoes"),
  motivoCancelamento: text("motivoCancelamento"),
  usuarioCriouId: int("usuarioCriouId").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// ORÇAMENTOS
// ─────────────────────────────────────────────
export const orcamentos = mysqlTable("orcamentos", {
  id: int("id").autoincrement().primaryKey(),
  numero: varchar("numero", { length: 20 }).notNull().unique(),
  clienteId: int("clienteId").references(() => clientes.id),
  lojaId: int("lojaId").references(() => lojas.id),
  tipo: mysqlEnum("tipo", ["venda", "garantia", "conserto"]).notNull(),
  status: mysqlEnum("status", ["rascunho", "enviado", "aprovado", "recusado", "concluido", "cancelado"]).default("rascunho").notNull(),
  // Valores
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).default("0.00"),
  desconto: decimal("desconto", { precision: 10, scale: 2 }).default("0.00"),
  total: decimal("total", { precision: 10, scale: 2 }).default("0.00"),
  // Pagamento
  formaPagamento: mysqlEnum("formaPagamento", ["dinheiro", "cartao_credito", "cartao_debito", "pix", "boleto", "cheque", "financiamento", "outro"]),
  numeroParcelas: int("numeroParcelas").default(1),
  // Profissionais
  medicoId: int("medicoId").references(() => medicos.id),
  fonoId: int("fonoId").references(() => fonoaudiologas.id),
  // Indicação médica e comissão da fonoaudióloga
  indicacaoMedica: boolean("indicacaoMedica").default(false).notNull(),
  comissaoFonoPorcentagem: decimal("comissaoFonoPorcentagem", { precision: 5, scale: 2 }).default("0.00"),
  comissaoFonoValor: decimal("comissaoFonoValor", { precision: 10, scale: 2 }).default("0.00"),
  // Comissão do médico
  comissaoMedicoPorcentagem: decimal("comissaoMedicoPorcentagem", { precision: 5, scale: 2 }).default("0.00"),
  comissaoMedicoValor: decimal("comissaoMedicoValor", { precision: 10, scale: 2 }).default("0.00"),
  // Controle
  observacoes: text("observacoes"),
  usuarioCriouId: int("usuarioCriouId").references(() => users.id),
  dataAprovacao: timestamp("dataAprovacao"),
  dataConclusao: timestamp("dataConclusao"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// ITENS DO ORÇAMENTO
// ─────────────────────────────────────────────
export const itensOrcamento = mysqlTable("itens_orcamento", {
  id: int("id").autoincrement().primaryKey(),
  orcamentoId: int("orcamentoId").notNull().references(() => orcamentos.id),
  tipo: mysqlEnum("tipo", ["aparelho", "acessorio", "servico"]).notNull(),
  aparelhoId: int("aparelhoId").references(() => aparelhosEstoque.id),
  acessorioId: int("acessorioId").references(() => acessorios.id),
  descricao: varchar("descricao", { length: 300 }).notNull(),
  quantidade: int("quantidade").default(1).notNull(),
  precoUnitario: decimal("precoUnitario", { precision: 10, scale: 2 }).notNull(),
  desconto: decimal("desconto", { precision: 10, scale: 2 }).default("0.00"),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─────────────────────────────────────────────
// HISTÓRICO DE STATUS DO ORÇAMENTO
// ─────────────────────────────────────────────
export const historicoOrcamento = mysqlTable("historico_orcamento", {
  id: int("id").autoincrement().primaryKey(),
  orcamentoId: int("orcamentoId").notNull().references(() => orcamentos.id),
  statusAnterior: varchar("statusAnterior", { length: 50 }),
  statusNovo: varchar("statusNovo", { length: 50 }).notNull(),
  observacao: text("observacao"),
  usuarioId: int("usuarioId").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─────────────────────────────────────────────
// CONTROLE FINANCEIRO / TRANSAÇÕES
// ─────────────────────────────────────────────
export const transacoesFinanceiras = mysqlTable("transacoes_financeiras", {
  id: int("id").autoincrement().primaryKey(),
  orcamentoId: int("orcamentoId").references(() => orcamentos.id),
  lojaId: int("lojaId").references(() => lojas.id),
  tipo: mysqlEnum("tipo", ["receita", "despesa"]).notNull(),
  categoria: varchar("categoria", { length: 100 }),
  descricao: varchar("descricao", { length: 300 }).notNull(),
  valor: decimal("valor", { precision: 10, scale: 2 }).notNull(),
  formaPagamento: mysqlEnum("formaPagamento", ["dinheiro", "cartao_credito", "cartao_debito", "pix", "boleto", "cheque", "financiamento", "outro"]),
  numeroParcela: int("numeroParcela").default(1),
  totalParcelas: int("totalParcelas").default(1),
  dataVencimento: date("dataVencimento"),
  dataPagamento: date("dataPagamento"),
  status: mysqlEnum("status", ["pendente", "pago", "cancelado", "atrasado"]).default("pendente").notNull(),
  confirmadoPorId: int("confirmadoPorId").references(() => users.id),
  dataConfirmacao: timestamp("dataConfirmacao"),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─────────────────────────────────────────────
// HISTÓRICO DE ATENDIMENTOS DO CLIENTE
// ─────────────────────────────────────────────
export const atendimentosCliente = mysqlTable("atendimentos_cliente", {
  id: int("id").autoincrement().primaryKey(),
  clienteId: int("clienteId").notNull().references(() => clientes.id),
  tipo: mysqlEnum("tipo", ["consulta", "orcamento", "venda", "conserto", "garantia", "contato"]).notNull(),
  consultaId: int("consultaId").references(() => consultas.id),
  orcamentoId: int("orcamentoId").references(() => orcamentos.id),
  descricao: text("descricao"),
  usuarioId: int("usuarioId").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
export type Loja = typeof lojas.$inferSelect;
export type InsertLoja = typeof lojas.$inferInsert;

export type Medico = typeof medicos.$inferSelect;
export type InsertMedico = typeof medicos.$inferInsert;

export type Fonoaudiologa = typeof fonoaudiologas.$inferSelect;
export type InsertFonoaudiologa = typeof fonoaudiologas.$inferInsert;

export type Cliente = typeof clientes.$inferSelect;
export type InsertCliente = typeof clientes.$inferInsert;

export type Marca = typeof marcas.$inferSelect;
export type InsertMarca = typeof marcas.$inferInsert;

export type ModeloAparelho = typeof modelosAparelho.$inferSelect;
export type InsertModeloAparelho = typeof modelosAparelho.$inferInsert;

export type AparelhoEstoque = typeof aparelhosEstoque.$inferSelect;
export type InsertAparelhoEstoque = typeof aparelhosEstoque.$inferInsert;

export type Acessorio = typeof acessorios.$inferSelect;
export type InsertAcessorio = typeof acessorios.$inferInsert;

export type Consulta = typeof consultas.$inferSelect;
export type InsertConsulta = typeof consultas.$inferInsert;

export type Orcamento = typeof orcamentos.$inferSelect;
export type InsertOrcamento = typeof orcamentos.$inferInsert;

export type ItemOrcamento = typeof itensOrcamento.$inferSelect;
export type InsertItemOrcamento = typeof itensOrcamento.$inferInsert;

export type TransacaoFinanceira = typeof transacoesFinanceiras.$inferSelect;
export type InsertTransacaoFinanceira = typeof transacoesFinanceiras.$inferInsert;
