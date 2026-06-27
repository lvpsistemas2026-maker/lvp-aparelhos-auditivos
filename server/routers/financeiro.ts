import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { transacoesFinanceiras, orcamentos } from "../../drizzle/schema";
import { eq, and, gte, lte, desc, sum } from "drizzle-orm";

export const financeiroRouter = router({
  list: protectedProcedure
    .input(z.object({
      tipo: z.enum(["receita","despesa"]).optional(),
      status: z.string().optional(),
      lojaId: z.number().optional(),
      dataInicio: z.string().optional(),
      dataFim: z.string().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(30),
    }))
    .query(async ({ input, ctx }) => {
      // Apenas admin e financeiro podem ver todas as transações
      if (ctx.user.role === "secretaria") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Sem permissão para acessar o financeiro" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const conds = [];
      if (input.tipo) conds.push(eq(transacoesFinanceiras.tipo, input.tipo));
      if (input.status) conds.push(eq(transacoesFinanceiras.status, input.status as any));
      if (input.lojaId) conds.push(eq(transacoesFinanceiras.lojaId, input.lojaId));
      if (input.dataInicio) conds.push(gte(transacoesFinanceiras.createdAt, new Date(input.dataInicio)));
      if (input.dataFim) conds.push(lte(transacoesFinanceiras.createdAt, new Date(input.dataFim)));

      const offset = (input.page - 1) * input.pageSize;
      const whereClause = conds.length > 0 ? and(...conds) : undefined;

      const rows = await db
        .select()
        .from(transacoesFinanceiras)
        .where(whereClause)
        .orderBy(desc(transacoesFinanceiras.createdAt))
        .limit(input.pageSize)
        .offset(offset);

      const countRows = await db.select({ id: transacoesFinanceiras.id }).from(transacoesFinanceiras).where(whereClause);

      return { data: rows, total: countRows.length };
    }),

  confirmarPagamento: protectedProcedure
    .input(z.object({
      id: z.number(),
      dataPagamento: z.string(),
      observacoes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "financeiro") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Apenas admin e financeiro podem confirmar pagamentos" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db.update(transacoesFinanceiras).set({
        status: "pago",
        dataPagamento: new Date(input.dataPagamento) as any,
        confirmadoPorId: ctx.user.id,
        dataConfirmacao: new Date(),
        observacoes: input.observacoes,
      } as any).where(eq(transacoesFinanceiras.id, input.id));

      return { success: true };
    }),

  dashboard: protectedProcedure
    .input(z.object({
      dataInicio: z.string().optional(),
      dataFim: z.string().optional(),
      lojaId: z.number().optional(),
    }))
    .query(async ({ input, ctx }) => {
      if (ctx.user.role === "secretaria") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const conds = [];
      if (input.dataInicio) conds.push(gte(transacoesFinanceiras.createdAt, new Date(input.dataInicio)));
      if (input.dataFim) conds.push(lte(transacoesFinanceiras.createdAt, new Date(input.dataFim)));
      if (input.lojaId) conds.push(eq(transacoesFinanceiras.lojaId, input.lojaId));

      const whereClause = conds.length > 0 ? and(...conds) : undefined;

      const transacoes = await db.select().from(transacoesFinanceiras).where(whereClause);

      const receitas = transacoes.filter(t => t.tipo === "receita");
      const despesas = transacoes.filter(t => t.tipo === "despesa");

      const totalReceitas = receitas.reduce((acc, t) => acc + parseFloat(t.valor ?? "0"), 0);
      const totalDespesas = despesas.reduce((acc, t) => acc + parseFloat(t.valor ?? "0"), 0);
      const receitasPagas = receitas.filter(t => t.status === "pago").reduce((acc, t) => acc + parseFloat(t.valor ?? "0"), 0);
      const receitasPendentes = receitas.filter(t => t.status === "pendente").reduce((acc, t) => acc + parseFloat(t.valor ?? "0"), 0);

      // Receitas por mês (últimos 6 meses)
      const porMes: Record<string, number> = {};
      receitas.forEach(t => {
        const mes = new Date(t.createdAt).toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
        porMes[mes] = (porMes[mes] ?? 0) + parseFloat(t.valor ?? "0");
      });

      // Por tipo de operação
      const porTipo: Record<string, number> = {};
      receitas.forEach(t => {
        const cat = t.categoria ?? "Outros";
        porTipo[cat] = (porTipo[cat] ?? 0) + parseFloat(t.valor ?? "0");
      });

      return {
        totalReceitas,
        totalDespesas,
        saldo: totalReceitas - totalDespesas,
        receitasPagas,
        receitasPendentes,
        totalTransacoes: transacoes.length,
        porMes: Object.entries(porMes).map(([mes, valor]) => ({ mes, valor })),
        porTipo: Object.entries(porTipo).map(([tipo, valor]) => ({ tipo, valor })),
      };
    }),
});
