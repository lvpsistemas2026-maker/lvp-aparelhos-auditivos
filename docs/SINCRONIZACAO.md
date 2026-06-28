# Documentação de Sincronização — GitHub e Supabase

## Repositório GitHub

**Repositório:** `lvpsistemas2026-maker/lvp-aparelhos-auditivos`
**URL:** https://github.com/lvpsistemas2026-maker/lvp-aparelhos-auditivos
**Branch principal:** `main`

### Fluxo de Commits

Todos os commits são realizados no Manus (origin) e sincronizados com o GitHub (github remote).
Para sincronizar manualmente, use:

```bash
git push github main
```

---

## Banco de Dados — Supabase

**Provedor:** Supabase (PostgreSQL)
**Variável de ambiente:** `DATABASE_URL` (configurada via Secrets no Manus)

### Schema

O schema completo está em `drizzle/schema.ts`. As tabelas incluem:

| Tabela | Descrição |
|---|---|
| `users` | Usuários do sistema com roles |
| `clientes` | Cadastro de clientes |
| `medicos` | Cadastro de médicos |
| `fonoaudiologas` | Cadastro de fonoaudiólogas |
| `lojas` | Lojas e filiais |
| `marcas` | Marcas de aparelhos |
| `modelos_aparelhos` | Modelos de aparelhos auditivos |
| `aparelhos_estoque` | Estoque individual de aparelhos (por nº de série) |
| `acessorios` | Cadastro de acessórios |
| `movimentacoes_estoque` | Movimentações de entrada/saída |
| `consultas` | Agenda de consultas |
| `orcamentos` | Orçamentos (venda, garantia, conserto) |
| `itens_orcamento` | Itens de cada orçamento |
| `historico_status_orcamento` | Histórico de status dos orçamentos |
| `transacoes_financeiras` | Transações financeiras |
| `atendimentos_cliente` | Histórico de atendimentos por cliente |

### Migrações

As migrações SQL estão em `drizzle/migrations/`. Para aplicar:

```bash
pnpm drizzle-kit generate   # gera SQL de migração
# Aplicar via Manus webdev_execute_sql ou Supabase SQL Editor
```

---

## Histórico de Modificações

| Data | Versão | Descrição |
|---|---|---|
| 2026-06-28 | d4426ac0 | Sistema completo inicial — todos os módulos implementados |
| 2026-06-28 | 353696fe | Bootstrap inicial do projeto |
| 2026-06-28 | 0bce15c | Sincronização com GitHub + documentação |

---

## Configuração Supabase

**Projeto:** `lvp-aparelhos-auditivos`
**ID:** `lvwabirrhouchiklvpzy`
**URL:** https://lvwabirrhouchiklvpzy.supabase.co
**Região:** us-east-2
**PostgreSQL:** 17.6
**Status:** ACTIVE_HEALTHY

### Tabelas Criadas no Supabase (18 tabelas)

| Tabela | Descrição |
|---|---|
| `users` | Usuários do sistema com roles |
| `login_history` | Histórico de logins |
| `lojas` | Lojas e filiais |
| `medicos` | Cadastro de médicos |
| `fonoaudiologas` | Cadastro de fonoaudiólogas |
| `fono_medico_vinculo` | Vínculo fono-médico com porcentagem |
| `clientes` | Cadastro completo de clientes |
| `marcas` | Marcas de aparelhos |
| `modelos_aparelho` | Modelos de aparelhos auditivos |
| `aparelhos_estoque` | Estoque por número de série |
| `acessorios` | Acessórios com controle de estoque |
| `movimentacoes_estoque` | Movimentações de entrada/saída |
| `consultas` | Agenda de consultas |
| `orcamentos` | Orçamentos (venda, garantia, conserto) |
| `itens_orcamento` | Itens de cada orçamento |
| `historico_orcamento` | Histórico de status dos orçamentos |
| `transacoes_financeiras` | Controle financeiro |
| `atendimentos_cliente` | Histórico de atendimentos |

### Variáveis de Ambiente Configuradas

| Variável | Descrição |
|---|---|
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_ANON_KEY` | Chave pública para uso no frontend |
| `SUPABASE_DB_URL` | String de conexão PostgreSQL direta |

### Painel de Administração Supabase

Acesse: https://supabase.com/dashboard/project/lvwabirrhouchiklvpzy
