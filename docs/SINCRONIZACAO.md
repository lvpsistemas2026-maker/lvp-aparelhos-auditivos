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
