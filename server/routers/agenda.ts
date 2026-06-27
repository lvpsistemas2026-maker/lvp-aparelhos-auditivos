import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { consultas, clientes, medicos, fonoaudiologas, atendimentosCliente } from "../../drizzle/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export const agendaRouter = router({
  list: protectedProcedure
    .input(z.object({
      dataInicio: z.string().optional(),
      dataFim: z.string().optional(),
      medicoId: z.number().optional(),
      fonoId: z.number().optional(),
      lojaId: z.number().optional(),
      status: z.string().optional(),
      clienteId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const conds = [];
      if (input.dataInicio) conds.push(gte(consultas.dataHora, new Date(input.dataInicio)));
      if (input.dataFim) conds.push(lte(consultas.dataHora, new Date(input.dataFim)));
      if (input.medicoId) conds.push(eq(consultas.medicoId, input.medicoId));
      if (input.fonoId) conds.push(eq(consultas.fonoId, input.fonoId));
      if (input.lojaId) conds.push(eq(consultas.lojaId, input.lojaId));
      if (input.status) conds.push(eq(consultas.status, input.status as any));
      if (input.clienteId) conds.push(eq(consultas.clienteId, input.clienteId));

      const whereClause = conds.length > 0 ? and(...conds) : undefined;

      const rows = await db
        .select({
          consulta: consultas,
          clienteNome: clientes.nomeCompleto,
          medicoNome: medicos.nome,
          fonoNome: fonoaudiologas.nome,
        })
        .from(consultas)
        .leftJoin(clientes, eq(consultas.clienteId, clientes.id))
        .leftJoin(medicos, eq(consultas.medicoId, medicos.id))
        .leftJoin(fonoaudiologas, eq(consultas.fonoId, fonoaudiologas.id))
        .where(whereClause)
        .orderBy(consultas.dataHora);

      return rows;
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [row] = await db
        .select({
          consulta: consultas,
          clienteNome: clientes.nomeCompleto,
          medicoNome: medicos.nome,
          fonoNome: fonoaudiologas.nome,
        })
        .from(consultas)
        .leftJoin(clientes, eq(consultas.clienteId, clientes.id))
        .leftJoin(medicos, eq(consultas.medicoId, medicos.id))
        .leftJoin(fonoaudiologas, eq(consultas.fonoId, fonoaudiologas.id))
        .where(eq(consultas.id, input.id))
        .limit(1);

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });
      return row;
    }),

  create: protectedProcedure
    .input(z.object({
      clienteId: z.number().optional(),
      medicoId: z.number().optional(),
      fonoId: z.number().optional(),
      lojaId: z.number().optional(),
      dataHora: z.string(),
      duracao: z.number().default(60),
      tipo: z.enum(["avaliacao","retorno","adaptacao","manutencao","teste","outro"]).default("avaliacao"),
      observacoes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [r] = await db.insert(consultas).values({
        ...input,
        dataHora: new Date(input.dataHora),
        usuarioCriouId: ctx.user.id,
      } as any);

      const insertId = (r as any).insertId;

      if (input.clienteId) {
        await db.insert(atendimentosCliente).values({
          clienteId: input.clienteId,
          tipo: "consulta",
          consultaId: insertId,
          descricao: `Consulta agendada: ${input.tipo}`,
          usuarioId: ctx.user.id,
        });
      }

      return { id: insertId };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        clienteId: z.number().optional(),
        medicoId: z.number().optional(),
        fonoId: z.number().optional(),
        lojaId: z.number().optional(),
        dataHora: z.string().optional(),
        duracao: z.number().optional(),
        tipo: z.enum(["avaliacao","retorno","adaptacao","manutencao","teste","outro"]).optional(),
        status: z.enum(["agendado","confirmado","realizado","cancelado","faltou"]).optional(),
        observacoes: z.string().optional(),
        motivoCancelamento: z.string().optional(),
      }),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db.update(consultas).set({
        ...input.data,
        dataHora: input.data.dataHora ? new Date(input.data.dataHora) : undefined,
      } as any).where(eq(consultas.id, input.id));

      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "secretaria") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(consultas).set({ status: "cancelado" }).where(eq(consultas.id, input.id));
      return { success: true };
    }),

  statsHoje: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const amanha = new Date(hoje);
    amanha.setDate(amanha.getDate() + 1);

    const consultasHoje = await db
      .select()
      .from(consultas)
      .where(and(gte(consultas.dataHora, hoje), lte(consultas.dataHora, amanha)));

    return {
      total: consultasHoje.length,
      agendadas: consultasHoje.filter(c => c.status === "agendado").length,
      confirmadas: consultasHoje.filter(c => c.status === "confirmado").length,
      realizadas: consultasHoje.filter(c => c.status === "realizado").length,
      canceladas: consultasHoje.filter(c => c.status === "cancelado").length,
    };
  }),
});
