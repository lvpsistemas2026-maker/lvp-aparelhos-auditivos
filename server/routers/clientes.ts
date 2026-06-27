import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { clientes, atendimentosCliente, consultas, orcamentos } from "../../drizzle/schema";
import { eq, like, or, and, desc } from "drizzle-orm";

const clienteSchema = z.object({
  nomeCompleto: z.string().min(2, "Nome obrigatório"),
  cpf: z.string().optional(),
  rg: z.string().optional(),
  dataNascimento: z.string().optional(),
  telefone: z.string().optional(),
  celular: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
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
  lojaId: z.number().optional(),
  observacoes: z.string().optional(),
});

export const clientesRouter = router({
  list: protectedProcedure
    .input(z.object({
      search: z.string().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(20),
      ativo: z.boolean().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DB indisponível" });

      const offset = (input.page - 1) * input.pageSize;
      const conditions = [];

      if (input.ativo !== undefined) {
        conditions.push(eq(clientes.ativo, input.ativo));
      }

      if (input.search) {
        const s = `%${input.search}%`;
        conditions.push(or(
          like(clientes.nomeCompleto, s),
          like(clientes.cpf, s),
          like(clientes.celular, s),
          like(clientes.email, s),
        ));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const rows = await db
        .select()
        .from(clientes)
        .where(whereClause)
        .orderBy(desc(clientes.createdAt))
        .limit(input.pageSize)
        .offset(offset);

      const countRows = await db.select({ id: clientes.id }).from(clientes).where(whereClause);

      return {
        data: rows,
        total: countRows.length,
        page: input.page,
        pageSize: input.pageSize,
      };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [cliente] = await db.select().from(clientes).where(eq(clientes.id, input.id)).limit(1);
      if (!cliente) throw new TRPCError({ code: "NOT_FOUND", message: "Cliente não encontrado" });

      const historico = await db
        .select()
        .from(atendimentosCliente)
        .where(eq(atendimentosCliente.clienteId, input.id))
        .orderBy(desc(atendimentosCliente.createdAt))
        .limit(50);

      const consultasCliente = await db
        .select()
        .from(consultas)
        .where(eq(consultas.clienteId, input.id))
        .orderBy(desc(consultas.dataHora))
        .limit(20);

      const orcamentosCliente = await db
        .select()
        .from(orcamentos)
        .where(eq(orcamentos.clienteId, input.id))
        .orderBy(desc(orcamentos.createdAt))
        .limit(20);

      return { cliente, historico, consultas: consultasCliente, orcamentos: orcamentosCliente };
    }),

  checkCpf: protectedProcedure
    .input(z.object({ cpf: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [existing] = await db
        .select({ id: clientes.id, nomeCompleto: clientes.nomeCompleto, cpf: clientes.cpf })
        .from(clientes)
        .where(eq(clientes.cpf, input.cpf))
        .limit(1);

      return { exists: !!existing, cliente: existing ?? null };
    }),

  create: protectedProcedure
    .input(clienteSchema)
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [result] = await db.insert(clientes).values({
        ...input,
        dataNascimento: input.dataNascimento ? new Date(input.dataNascimento) : undefined,
        nfDataNascimento: input.nfDataNascimento ? new Date(input.nfDataNascimento) : undefined,
      } as any);

      const insertId = (result as any).insertId;

      // Registrar atendimento
      await db.insert(atendimentosCliente).values({
        clienteId: insertId,
        tipo: "contato",
        descricao: "Cadastro realizado no sistema",
        usuarioId: ctx.user.id,
      });

      return { id: insertId };
    }),

  update: protectedProcedure
    .input(z.object({ id: z.number(), data: clienteSchema }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db.update(clientes).set({
        ...input.data,
        dataNascimento: input.data.dataNascimento ? new Date(input.data.dataNascimento) : undefined,
        nfDataNascimento: input.data.nfDataNascimento ? new Date(input.data.nfDataNascimento) : undefined,
      } as any).where(eq(clientes.id, input.id));

      await db.insert(atendimentosCliente).values({
        clienteId: input.id,
        tipo: "contato",
        descricao: "Cadastro atualizado",
        usuarioId: ctx.user.id,
      });

      return { success: true };
    }),

  toggleAtivo: protectedProcedure
    .input(z.object({ id: z.number(), ativo: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Apenas administradores podem inativar clientes" });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db.update(clientes).set({ ativo: input.ativo }).where(eq(clientes.id, input.id));
      return { success: true };
    }),
});
