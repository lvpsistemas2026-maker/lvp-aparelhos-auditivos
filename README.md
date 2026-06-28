# LVP Aparelhos Auditivos — Sistema de Gestão

Sistema web completo para gestão da rede de lojas LVP Aparelhos Auditivos, desenvolvido com **React 19 + tRPC + Drizzle ORM**.

## Módulos

| Módulo | Descrição |
|---|---|
| **Dashboard** | Métricas consolidadas, gráficos de vendas e agenda do dia |
| **Clientes** | Cadastro completo com histórico de atendimentos e orçamentos |
| **Estoque — Aparelhos** | Controle por número de série, modelos, marcas e lojas |
| **Estoque — Acessórios** | Controle de quantidade com alertas de estoque mínimo |
| **Agenda** | Calendário de consultas com médicos e fonoaudiólogas |
| **Orçamentos** | Venda de aparelhos, troca em garantia e consertos |
| **Financeiro** | Visão consolidada de receitas, pagamentos e relatórios |
| **Configurações** | Médicos, fonoaudiólogas, lojas, usuários e permissões |

## Perfis de Acesso

- **Admin** — acesso total ao sistema
- **Vendedor** — clientes, estoque, agenda e orçamentos
- **Financeiro** — acesso financeiro completo, sem configurações de admin
- **Secretária** — agenda e visualização de clientes

## Stack Tecnológica

- **Frontend:** React 19, Tailwind CSS 4, shadcn/ui, Recharts
- **Backend:** Express 4, tRPC 11, Drizzle ORM
- **Banco de dados:** MySQL (Manus) / PostgreSQL (Supabase)
- **Autenticação:** Manus OAuth + JWT
- **Testes:** Vitest (19 testes)

## Desenvolvimento

```bash
pnpm install
pnpm dev
```

## Banco de Dados

```bash
pnpm drizzle-kit generate   # gerar migração
pnpm drizzle-kit migrate    # aplicar migração
```

## Documentação

Consulte a pasta `docs/` para documentação detalhada de sincronização e modificações.

---

Desenvolvido para **LVP Aparelhos Auditivos** — 2026
