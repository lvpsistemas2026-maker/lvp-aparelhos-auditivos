import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  marcas, modelosAparelho, aparelhosEstoque, acessorios, movimentacoesEstoque
} from "../../drizzle/schema";
import { eq, like, or, and, desc, lte } from "drizzle-orm";

export const estoqueRouter = router({
  // ── MARCAS ──
  listMarcas: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return db.select().from(marcas).where(eq(marcas.ativa, true)).orderBy(marcas.nome);
  }),

  createMarca: protectedProcedure
    .input(z.object({ nome: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [r] = await db.insert(marcas).values({ nome: input.nome });
      return { id: (r as any).insertId };
    }),

  // ── MODELOS ──
  listModelos: protectedProcedure
    .input(z.object({ marcaId: z.number().optional(), search: z.string().optional() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const conds = [eq(modelosAparelho.ativo, true)];
      if (input.marcaId) conds.push(eq(modelosAparelho.marcaId, input.marcaId));
      if (input.search) conds.push(like(modelosAparelho.nome, `%${input.search}%`));
      return db.select().from(modelosAparelho).where(and(...conds)).orderBy(modelosAparelho.nome);
    }),

  getModelo: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [modelo] = await db.select().from(modelosAparelho).where(eq(modelosAparelho.id, input.id)).limit(1);
      if (!modelo) throw new TRPCError({ code: "NOT_FOUND" });

      const series = await db
        .select()
        .from(aparelhosEstoque)
        .where(eq(aparelhosEstoque.modeloId, input.id))
        .orderBy(desc(aparelhosEstoque.createdAt));

      return { modelo, series };
    }),

  createModelo: protectedProcedure
    .input(z.object({
      marcaId: z.number(),
      nome: z.string().min(1),
      descricao: z.string().optional(),
      tipo: z.enum(["BTE","RIC","ITE","ITC","CIC","IIC","CROS","BiCROS"]).optional(),
      precoCompra: z.string().optional(),
      precoVenda: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [r] = await db.insert(modelosAparelho).values(input as any);
      return { id: (r as any).insertId };
    }),

  updateModelo: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        nome: z.string().min(1).optional(),
        descricao: z.string().optional(),
        tipo: z.enum(["BTE","RIC","ITE","ITC","CIC","IIC","CROS","BiCROS"]).optional(),
        precoCompra: z.string().optional(),
        precoVenda: z.string().optional(),
        ativo: z.boolean().optional(),
      }),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(modelosAparelho).set(input.data as any).where(eq(modelosAparelho.id, input.id));
      return { success: true };
    }),

  // ── APARELHOS (SÉRIES) ──
  listAparelhos: protectedProcedure
    .input(z.object({
      modeloId: z.number().optional(),
      lojaId: z.number().optional(),
      status: z.string().optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(30),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const conds = [];
      if (input.modeloId) conds.push(eq(aparelhosEstoque.modeloId, input.modeloId));
      if (input.lojaId) conds.push(eq(aparelhosEstoque.lojaId, input.lojaId));
      if (input.status) conds.push(eq(aparelhosEstoque.status, input.status as any));
      if (input.search) conds.push(like(aparelhosEstoque.numeroSerie, `%${input.search}%`));

      const offset = (input.page - 1) * input.pageSize;
      const whereClause = conds.length > 0 ? and(...conds) : undefined;

      const rows = await db
        .select()
        .from(aparelhosEstoque)
        .where(whereClause)
        .orderBy(desc(aparelhosEstoque.createdAt))
        .limit(input.pageSize)
        .offset(offset);

      const countRows = await db.select({ id: aparelhosEstoque.id }).from(aparelhosEstoque).where(whereClause);

      return { data: rows, total: countRows.length };
    }),

  createAparelho: protectedProcedure
    .input(z.object({
      modeloId: z.number(),
      lojaId: z.number().optional(),
      numeroSerie: z.string().min(1),
      lado: z.enum(["direito","esquerdo","par","nao_aplicavel"]).optional(),
      cor: z.string().optional(),
      dataEntrada: z.string().optional(),
      observacoes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [r] = await db.insert(aparelhosEstoque).values({
        ...input,
        dataEntrada: input.dataEntrada ? new Date(input.dataEntrada) : undefined,
      } as any);
      return { id: (r as any).insertId };
    }),

  updateAparelho: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        numeroSerie: z.string().optional(),
        lado: z.enum(["direito","esquerdo","par","nao_aplicavel"]).optional(),
        cor: z.string().optional(),
        status: z.enum(["disponivel","reservado","vendido","conserto","garantia","teste"]).optional(),
        lojaId: z.number().optional(),
        observacoes: z.string().optional(),
      }),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(aparelhosEstoque).set(input.data as any).where(eq(aparelhosEstoque.id, input.id));
      return { success: true };
    }),

  // ── ACESSÓRIOS ──
  listAcessorios: protectedProcedure
    .input(z.object({
      search: z.string().optional(),
      categoria: z.string().optional(),
      alertaEstoque: z.boolean().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(30),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const conds = [eq(acessorios.ativo, true)];
      if (input.search) {
        conds.push(or(
          like(acessorios.nome, `%${input.search}%`),
          like(acessorios.categoria, `%${input.search}%`),
        ) as any);
      }
      if (input.categoria) conds.push(eq(acessorios.categoria, input.categoria));

      const offset = (input.page - 1) * input.pageSize;
      const whereClause = and(...conds);

      let rows = await db
        .select()
        .from(acessorios)
        .where(whereClause)
        .orderBy(acessorios.nome)
        .limit(input.pageSize)
        .offset(offset);

      if (input.alertaEstoque) {
        rows = rows.filter(a => a.estoqueAtual <= a.estoqueMinimo);
      }

      const countRows = await db.select({ id: acessorios.id }).from(acessorios).where(whereClause);

      return { data: rows, total: countRows.length };
    }),

  createAcessorio: protectedProcedure
    .input(z.object({
      nome: z.string().min(1),
      descricao: z.string().optional(),
      categoria: z.string().optional(),
      unidade: z.string().optional(),
      precoCompra: z.string().optional(),
      precoVenda: z.string().optional(),
      estoqueAtual: z.number().default(0),
      estoqueMinimo: z.number().default(5),
      lojaId: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [r] = await db.insert(acessorios).values(input as any);
      return { id: (r as any).insertId };
    }),

  updateAcessorio: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        nome: z.string().optional(),
        descricao: z.string().optional(),
        categoria: z.string().optional(),
        precoCompra: z.string().optional(),
        precoVenda: z.string().optional(),
        estoqueAtual: z.number().optional(),
        estoqueMinimo: z.number().optional(),
        ativo: z.boolean().optional(),
      }),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(acessorios).set(input.data as any).where(eq(acessorios.id, input.id));
      return { success: true };
    }),

  // ── MOVIMENTAÇÕES ──
  listMovimentacoes: protectedProcedure
    .input(z.object({
      tipo: z.enum(["aparelho","acessorio"]).optional(),
      page: z.number().default(1),
      pageSize: z.number().default(30),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const conds = [];
      if (input.tipo) conds.push(eq(movimentacoesEstoque.tipo, input.tipo));
      const offset = (input.page - 1) * input.pageSize;
      const whereClause = conds.length > 0 ? and(...conds) : undefined;
      const rows = await db
        .select()
        .from(movimentacoesEstoque)
        .where(whereClause)
        .orderBy(desc(movimentacoesEstoque.createdAt))
        .limit(input.pageSize)
        .offset(offset);
      return rows;
    }),

  createMovimentacao: protectedProcedure
    .input(z.object({
      tipo: z.enum(["aparelho","acessorio"]),
      aparelhoId: z.number().optional(),
      acessorioId: z.number().optional(),
      tipoMovimento: z.enum(["entrada","saida","transferencia","ajuste"]),
      quantidade: z.number(),
      lojaOrigemId: z.number().optional(),
      lojaDestinoId: z.number().optional(),
      motivo: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db.insert(movimentacoesEstoque).values({
        ...input,
        usuarioId: ctx.user.id,
      } as any);

      // Atualizar estoque de acessório
      if (input.tipo === "acessorio" && input.acessorioId) {
        const [acessorio] = await db.select().from(acessorios).where(eq(acessorios.id, input.acessorioId)).limit(1);
        if (acessorio) {
          const delta = input.tipoMovimento === "entrada" ? input.quantidade : -input.quantidade;
          await db.update(acessorios)
            .set({ estoqueAtual: Math.max(0, acessorio.estoqueAtual + delta) })
            .where(eq(acessorios.id, input.acessorioId));
        }
      }

      return { success: true };
    }),

  // ── DASHBOARD ESTOQUE ──
  dashboardStats: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const totalAparelhos = await db.select({ id: aparelhosEstoque.id }).from(aparelhosEstoque).where(eq(aparelhosEstoque.status, "disponivel"));
    const totalAcessorios = await db.select({ id: acessorios.id }).from(acessorios).where(eq(acessorios.ativo, true));
    const alertasAcessorios = await db.select().from(acessorios).where(
      and(eq(acessorios.ativo, true), lte(acessorios.estoqueAtual, acessorios.estoqueMinimo))
    );

    return {
      aparelhosDisponiveis: totalAparelhos.length,
      totalAcessorios: totalAcessorios.length,
      alertasEstoque: alertasAcessorios.length,
      acessoriosAlerta: alertasAcessorios,
    };
  }),
});
