-- ============================================================
-- LVP Aparelhos Auditivos — Migração Completa para Supabase
-- PostgreSQL 17 | Gerado em: 2026-06-28
-- ============================================================

-- ─────────────────────────────────────────────
-- USUÁRIOS DO SISTEMA
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "users" (
  "id" SERIAL PRIMARY KEY,
  "openId" VARCHAR(64) NOT NULL UNIQUE,
  "name" TEXT,
  "email" VARCHAR(320),
  "loginMethod" VARCHAR(64),
  "role" VARCHAR(20) NOT NULL DEFAULT 'vendedor' CHECK ("role" IN ('admin','vendedor','financeiro','secretaria')),
  "ativo" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "lastSignedIn" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- HISTÓRICO DE LOGIN
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "login_history" (
  "id" SERIAL PRIMARY KEY,
  "userId" INTEGER NOT NULL REFERENCES "users"("id"),
  "action" VARCHAR(20) NOT NULL CHECK ("action" IN ('login','logout','password_change')),
  "ip" VARCHAR(64),
  "userAgent" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- LOJAS / FILIAIS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "lojas" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(200) NOT NULL,
  "cnpj" VARCHAR(18),
  "telefone" VARCHAR(20),
  "email" VARCHAR(320),
  "cep" VARCHAR(10),
  "rua" VARCHAR(200),
  "numero" VARCHAR(20),
  "bairro" VARCHAR(100),
  "complemento" VARCHAR(100),
  "cidade" VARCHAR(100),
  "estado" VARCHAR(2),
  "ativa" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- MÉDICOS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "medicos" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(200) NOT NULL,
  "crm" VARCHAR(30),
  "especialidade" VARCHAR(100),
  "telefone" VARCHAR(20),
  "email" VARCHAR(320),
  "cidade" VARCHAR(100),
  "estado" VARCHAR(2),
  "porcentagem" DECIMAL(5,2) DEFAULT 0.00,
  "ativo" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- FONOAUDIÓLOGAS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "fonoaudiologas" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(200) NOT NULL,
  "crfa" VARCHAR(30),
  "telefone" VARCHAR(20),
  "email" VARCHAR(320),
  "cidade" VARCHAR(100),
  "estado" VARCHAR(2),
  "ativa" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Vinculação Fono <-> Médico com porcentagem
CREATE TABLE IF NOT EXISTS "fono_medico_vinculo" (
  "id" SERIAL PRIMARY KEY,
  "fonoId" INTEGER NOT NULL REFERENCES "fonoaudiologas"("id"),
  "medicoId" INTEGER NOT NULL REFERENCES "medicos"("id"),
  "porcentagem" DECIMAL(5,2) DEFAULT 0.00,
  "ativo" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CLIENTES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "clientes" (
  "id" SERIAL PRIMARY KEY,
  "nomeCompleto" VARCHAR(200) NOT NULL,
  "cpf" VARCHAR(14),
  "rg" VARCHAR(20),
  "dataNascimento" DATE,
  "telefone" VARCHAR(20),
  "celular" VARCHAR(20),
  "email" VARCHAR(320),
  "comoConheceu" VARCHAR(100),
  "cep" VARCHAR(10),
  "rua" VARCHAR(200),
  "numero" VARCHAR(20),
  "bairro" VARCHAR(100),
  "complemento" VARCHAR(100),
  "cidade" VARCHAR(100),
  "estado" VARCHAR(2),
  "emiteNfTerceiro" BOOLEAN DEFAULT FALSE,
  "nfNomeCompleto" VARCHAR(200),
  "nfCpfCnpj" VARCHAR(18),
  "nfRg" VARCHAR(20),
  "nfDataNascimento" DATE,
  "nfTelefone" VARCHAR(20),
  "nfCelular" VARCHAR(20),
  "nfCep" VARCHAR(10),
  "nfRua" VARCHAR(200),
  "nfNumero" VARCHAR(20),
  "nfBairro" VARCHAR(100),
  "nfComplemento" VARCHAR(100),
  "nfCidade" VARCHAR(100),
  "nfEstado" VARCHAR(2),
  "ativo" BOOLEAN NOT NULL DEFAULT TRUE,
  "lojaId" INTEGER REFERENCES "lojas"("id"),
  "observacoes" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- MARCAS DE APARELHOS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "marcas" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL,
  "ativa" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- MODELOS DE APARELHOS AUDITIVOS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "modelos_aparelho" (
  "id" SERIAL PRIMARY KEY,
  "marcaId" INTEGER NOT NULL REFERENCES "marcas"("id"),
  "nome" VARCHAR(200) NOT NULL,
  "descricao" TEXT,
  "tipo" VARCHAR(10) CHECK ("tipo" IN ('BTE','RIC','ITE','ITC','CIC','IIC','CROS','BiCROS')),
  "precoCompra" DECIMAL(10,2),
  "precoVenda" DECIMAL(10,2),
  "ativo" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- APARELHOS EM ESTOQUE (por número de série)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "aparelhos_estoque" (
  "id" SERIAL PRIMARY KEY,
  "modeloId" INTEGER NOT NULL REFERENCES "modelos_aparelho"("id"),
  "lojaId" INTEGER REFERENCES "lojas"("id"),
  "numeroSerie" VARCHAR(100) NOT NULL,
  "lado" VARCHAR(15) DEFAULT 'nao_aplicavel' CHECK ("lado" IN ('direito','esquerdo','par','nao_aplicavel')),
  "cor" VARCHAR(50),
  "dataEntrada" DATE,
  "status" VARCHAR(15) NOT NULL DEFAULT 'disponivel' CHECK ("status" IN ('disponivel','reservado','vendido','conserto','garantia','teste')),
  "observacoes" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- ACESSÓRIOS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "acessorios" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(200) NOT NULL,
  "descricao" TEXT,
  "categoria" VARCHAR(100),
  "unidade" VARCHAR(20) DEFAULT 'un',
  "precoCompra" DECIMAL(10,2),
  "precoVenda" DECIMAL(10,2),
  "estoqueAtual" INTEGER NOT NULL DEFAULT 0,
  "estoqueMinimo" INTEGER NOT NULL DEFAULT 5,
  "lojaId" INTEGER REFERENCES "lojas"("id"),
  "ativo" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- MOVIMENTAÇÕES DE ESTOQUE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "movimentacoes_estoque" (
  "id" SERIAL PRIMARY KEY,
  "tipo" VARCHAR(10) NOT NULL CHECK ("tipo" IN ('aparelho','acessorio')),
  "aparelhoId" INTEGER REFERENCES "aparelhos_estoque"("id"),
  "acessorioId" INTEGER REFERENCES "acessorios"("id"),
  "tipoMovimento" VARCHAR(15) NOT NULL CHECK ("tipoMovimento" IN ('entrada','saida','transferencia','ajuste')),
  "quantidade" INTEGER NOT NULL,
  "lojaOrigemId" INTEGER REFERENCES "lojas"("id"),
  "lojaDestinoId" INTEGER REFERENCES "lojas"("id"),
  "motivo" TEXT,
  "usuarioId" INTEGER REFERENCES "users"("id"),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CONSULTAS / AGENDA
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "consultas" (
  "id" SERIAL PRIMARY KEY,
  "clienteId" INTEGER REFERENCES "clientes"("id"),
  "medicoId" INTEGER REFERENCES "medicos"("id"),
  "fonoId" INTEGER REFERENCES "fonoaudiologas"("id"),
  "lojaId" INTEGER REFERENCES "lojas"("id"),
  "dataHora" TIMESTAMP NOT NULL,
  "duracao" INTEGER DEFAULT 60,
  "tipo" VARCHAR(15) DEFAULT 'avaliacao' CHECK ("tipo" IN ('avaliacao','retorno','adaptacao','manutencao','teste','outro')),
  "status" VARCHAR(15) NOT NULL DEFAULT 'agendado' CHECK ("status" IN ('agendado','confirmado','realizado','cancelado','faltou')),
  "observacoes" TEXT,
  "motivoCancelamento" TEXT,
  "usuarioCriouId" INTEGER REFERENCES "users"("id"),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- ORÇAMENTOS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "orcamentos" (
  "id" SERIAL PRIMARY KEY,
  "numero" VARCHAR(20) NOT NULL UNIQUE,
  "clienteId" INTEGER REFERENCES "clientes"("id"),
  "lojaId" INTEGER REFERENCES "lojas"("id"),
  "tipo" VARCHAR(10) NOT NULL CHECK ("tipo" IN ('venda','garantia','conserto')),
  "status" VARCHAR(15) NOT NULL DEFAULT 'rascunho' CHECK ("status" IN ('rascunho','enviado','aprovado','recusado','concluido','cancelado')),
  "subtotal" DECIMAL(10,2) DEFAULT 0.00,
  "desconto" DECIMAL(10,2) DEFAULT 0.00,
  "total" DECIMAL(10,2) DEFAULT 0.00,
  "formaPagamento" VARCHAR(20) CHECK ("formaPagamento" IN ('dinheiro','cartao_credito','cartao_debito','pix','boleto','cheque','financiamento','outro')),
  "numeroParcelas" INTEGER DEFAULT 1,
  "medicoId" INTEGER REFERENCES "medicos"("id"),
  "fonoId" INTEGER REFERENCES "fonoaudiologas"("id"),
  "observacoes" TEXT,
  "usuarioCriouId" INTEGER REFERENCES "users"("id"),
  "dataAprovacao" TIMESTAMP,
  "dataConclusao" TIMESTAMP,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- ITENS DO ORÇAMENTO
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "itens_orcamento" (
  "id" SERIAL PRIMARY KEY,
  "orcamentoId" INTEGER NOT NULL REFERENCES "orcamentos"("id"),
  "tipo" VARCHAR(10) NOT NULL CHECK ("tipo" IN ('aparelho','acessorio','servico')),
  "aparelhoId" INTEGER REFERENCES "aparelhos_estoque"("id"),
  "acessorioId" INTEGER REFERENCES "acessorios"("id"),
  "descricao" VARCHAR(300) NOT NULL,
  "quantidade" INTEGER NOT NULL DEFAULT 1,
  "precoUnitario" DECIMAL(10,2) NOT NULL,
  "desconto" DECIMAL(10,2) DEFAULT 0.00,
  "subtotal" DECIMAL(10,2) NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- HISTÓRICO DE STATUS DO ORÇAMENTO
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "historico_orcamento" (
  "id" SERIAL PRIMARY KEY,
  "orcamentoId" INTEGER NOT NULL REFERENCES "orcamentos"("id"),
  "statusAnterior" VARCHAR(50),
  "statusNovo" VARCHAR(50) NOT NULL,
  "observacao" TEXT,
  "usuarioId" INTEGER REFERENCES "users"("id"),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CONTROLE FINANCEIRO / TRANSAÇÕES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "transacoes_financeiras" (
  "id" SERIAL PRIMARY KEY,
  "orcamentoId" INTEGER REFERENCES "orcamentos"("id"),
  "lojaId" INTEGER REFERENCES "lojas"("id"),
  "tipo" VARCHAR(10) NOT NULL CHECK ("tipo" IN ('receita','despesa')),
  "categoria" VARCHAR(100),
  "descricao" VARCHAR(300) NOT NULL,
  "valor" DECIMAL(10,2) NOT NULL,
  "formaPagamento" VARCHAR(20) CHECK ("formaPagamento" IN ('dinheiro','cartao_credito','cartao_debito','pix','boleto','cheque','financiamento','outro')),
  "numeroParcela" INTEGER DEFAULT 1,
  "totalParcelas" INTEGER DEFAULT 1,
  "dataVencimento" DATE,
  "dataPagamento" DATE,
  "status" VARCHAR(15) NOT NULL DEFAULT 'pendente' CHECK ("status" IN ('pendente','pago','cancelado','atrasado')),
  "confirmadoPorId" INTEGER REFERENCES "users"("id"),
  "dataConfirmacao" TIMESTAMP,
  "observacoes" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- HISTÓRICO DE ATENDIMENTOS DO CLIENTE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "atendimentos_cliente" (
  "id" SERIAL PRIMARY KEY,
  "clienteId" INTEGER NOT NULL REFERENCES "clientes"("id"),
  "tipo" VARCHAR(15) NOT NULL CHECK ("tipo" IN ('consulta','orcamento','venda','conserto','garantia','contato')),
  "consultaId" INTEGER REFERENCES "consultas"("id"),
  "orcamentoId" INTEGER REFERENCES "orcamentos"("id"),
  "descricao" TEXT,
  "usuarioId" INTEGER REFERENCES "users"("id"),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- TRIGGER: atualizar updatedAt automaticamente
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users','lojas','medicos','fonoaudiologas','clientes',
    'modelos_aparelho','aparelhos_estoque','acessorios',
    'consultas','orcamentos','transacoes_financeiras'
  ]
  LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_update_%I ON %I;
       CREATE TRIGGER trg_update_%I BEFORE UPDATE ON %I
       FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();',
      t, t, t, t
    );
  END LOOP;
END;
$$;
