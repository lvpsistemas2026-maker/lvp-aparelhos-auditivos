import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { medicos, fonoaudiologas, fonoMedicoVinculo, lojas, users } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

function requireAdmin(role: string) {
  if (role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Apenas administradores podem acessar as configurações" });
  }
}

export const configuracoesRouter = router({
  // ── MÉDICOS ──
  listMedicos: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    // Busca médicos com seus vínculos de fonoaudiólogas
    const listaMedicos = await db.select().from(medicos).orderBy(medicos.nome);
    const vinculos = await db.select({
      medicoId: fonoMedicoVinculo.medicoId,
      fonoId: fonoMedicoVinculo.fonoId,
      porcentagem: fonoMedicoVinculo.porcentagem,
      fonoNome: fonoaudiologas.nome,
      fonoCrfa: fonoaudiologas.crfa,
    })
      .from(fonoMedicoVinculo)
      .innerJoin(fonoaudiologas, eq(fonoMedicoVinculo.fonoId, fonoaudiologas.id))
      .where(eq(fonoMedicoVinculo.ativo, true));
    return listaMedicos.map(m => ({
      ...m,
      fonoaudiologas: vinculos.filter(v => v.medicoId === m.id),
    }));
  }),

  updateMedicoFonos: protectedProcedure
    .input(z.object({
      medicoId: z.number(),
      fonoIds: z.array(z.number()),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      // Desativar vínculos antigos
      await db.update(fonoMedicoVinculo)
        .set({ ativo: false })
        .where(eq(fonoMedicoVinculo.medicoId, input.medicoId));
      // Criar novos vínculos
      if (input.fonoIds.length > 0) {
        await db.insert(fonoMedicoVinculo).values(
          input.fonoIds.map(fonoId => ({ medicoId: input.medicoId, fonoId, ativo: true }))
        );
      }
      return { success: true };
    }),

  createMedico: protectedProcedure
    .input(z.object({
      nome: z.string().min(2),
      crm: z.string().optional(),
      especialidade: z.string().optional(),
      cpf: z.string().optional(),
      rg: z.string().optional(),
      dataNascimento: z.string().optional(),
      telefone: z.string().optional(),
      celular: z.string().optional(),
      email: z.string().email().optional().or(z.literal("")),
      clinica: z.string().optional(),
      logradouro: z.string().optional(),
      numero: z.string().optional(),
      complemento: z.string().optional(),
      bairro: z.string().optional(),
      cidade: z.string().optional(),
      estado: z.string().optional(),
      cep: z.string().optional(),
      observacoes: z.string().optional(),
      porcentagem: z.string().optional().refine(
        (v) => !v || (!isNaN(parseFloat(v)) && parseFloat(v) >= 0 && parseFloat(v) <= 100),
        { message: "Porcentagem deve ser um número entre 0 e 100" }
      ),
      fonoIds: z.array(z.number()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { fonoIds, ...medicoData } = input;
      const [r] = await db.insert(medicos).values(medicoData as any);
      const medicoId = (r as any).insertId;
      if (fonoIds && fonoIds.length > 0) {
        await db.insert(fonoMedicoVinculo).values(
          fonoIds.map(fonoId => ({ medicoId, fonoId, ativo: true }))
        );
      }
      return { id: medicoId };
    }),

  updateMedico: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        nome: z.string().optional(),
        crm: z.string().optional(),
        especialidade: z.string().optional(),
        cpf: z.string().optional(),
        rg: z.string().optional(),
        dataNascimento: z.string().optional(),
        telefone: z.string().optional(),
        celular: z.string().optional(),
        email: z.string().optional(),
        clinica: z.string().optional(),
        logradouro: z.string().optional(),
        numero: z.string().optional(),
        complemento: z.string().optional(),
        bairro: z.string().optional(),
        cidade: z.string().optional(),
        estado: z.string().optional(),
        cep: z.string().optional(),
        observacoes: z.string().optional(),
        porcentagem: z.string().optional().refine(
          (v) => !v || (!isNaN(parseFloat(v)) && parseFloat(v) >= 0 && parseFloat(v) <= 100),
          { message: "Porcentagem deve ser um número entre 0 e 100" }
        ),
        ativo: z.boolean().optional(),
      }),
      fonoIds: z.array(z.number()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      // Filtrar campos undefined para evitar erros de SQL
      const updateData = Object.fromEntries(
        Object.entries(input.data).filter(([, v]) => v !== undefined && v !== "")
      );
      if (updateData.porcentagem !== undefined) {
        updateData.porcentagem = String(parseFloat(updateData.porcentagem as string) || 0);
      }
      if (Object.keys(updateData).length > 0) {
        await db.update(medicos).set(updateData as any).where(eq(medicos.id, input.id));
      }
      // Atualizar vínculos de fonoaudiólogas se fornecidos
      if (input.fonoIds !== undefined) {
        await db.update(fonoMedicoVinculo)
          .set({ ativo: false })
          .where(eq(fonoMedicoVinculo.medicoId, input.id));
        if (input.fonoIds.length > 0) {
          await db.insert(fonoMedicoVinculo).values(
            input.fonoIds.map(fonoId => ({ medicoId: input.id, fonoId, ativo: true }))
          );
        }
      }
      return { success: true };
    }),

  // ── FONOAUDIÓLOGAS ──
  listFonos: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    const fonos = await db.select().from(fonoaudiologas).orderBy(fonoaudiologas.nome);
    const vinculos = await db.select().from(fonoMedicoVinculo).where(eq(fonoMedicoVinculo.ativo, true));
    return fonos.map(f => ({
      ...f,
      vinculos: vinculos.filter(v => v.fonoId === f.id),
    }));
  }),

  createFono: protectedProcedure
    .input(z.object({
      nome: z.string().min(2),
      crfa: z.string().optional(),
      cpf: z.string().optional(),
      rg: z.string().optional(),
      dataNascimento: z.string().optional(),
      telefone: z.string().optional(),
      celular: z.string().optional(),
      email: z.string().email().optional().or(z.literal("")),
      clinica: z.string().optional(),
      logradouro: z.string().optional(),
      numero: z.string().optional(),
      complemento: z.string().optional(),
      bairro: z.string().optional(),
      cidade: z.string().optional(),
      estado: z.string().optional(),
      cep: z.string().optional(),
      observacoes: z.string().optional(),
      porcentagemComIndicacao: z.string().optional().refine(
        (v) => !v || (!isNaN(parseFloat(v)) && parseFloat(v) >= 0 && parseFloat(v) <= 100),
        { message: "Porcentagem deve ser um número entre 0 e 100" }
      ),
      porcentagemSemIndicacao: z.string().optional().refine(
        (v) => !v || (!isNaN(parseFloat(v)) && parseFloat(v) >= 0 && parseFloat(v) <= 100),
        { message: "Porcentagem deve ser um número entre 0 e 100" }
      ),
      vinculos: z.array(z.object({
        medicoId: z.number(),
        porcentagem: z.string(),
      })).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { vinculos, ...fonoData } = input;
      const [r] = await db.insert(fonoaudiologas).values(fonoData as any);
      const fonoId = (r as any).insertId;

      if (vinculos && vinculos.length > 0) {
        await db.insert(fonoMedicoVinculo).values(
          vinculos.map(v => ({ fonoId, medicoId: v.medicoId, porcentagem: v.porcentagem }))
        );
      }

      return { id: fonoId };
    }),

  updateFono: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        nome: z.string().optional(),
        crfa: z.string().optional(),
        cpf: z.string().optional(),
        rg: z.string().optional(),
        dataNascimento: z.string().optional(),
        telefone: z.string().optional(),
        celular: z.string().optional(),
        email: z.string().optional(),
        clinica: z.string().optional(),
        logradouro: z.string().optional(),
        numero: z.string().optional(),
        complemento: z.string().optional(),
        bairro: z.string().optional(),
        cidade: z.string().optional(),
        estado: z.string().optional(),
        cep: z.string().optional(),
        observacoes: z.string().optional(),
        ativa: z.boolean().optional(),
        porcentagemComIndicacao: z.string().optional().refine(
          (v) => !v || (!isNaN(parseFloat(v)) && parseFloat(v) >= 0 && parseFloat(v) <= 100),
          { message: "Porcentagem deve ser um número entre 0 e 100" }
        ),
        porcentagemSemIndicacao: z.string().optional().refine(
          (v) => !v || (!isNaN(parseFloat(v)) && parseFloat(v) >= 0 && parseFloat(v) <= 100),
          { message: "Porcentagem deve ser um número entre 0 e 100" }
        ),
      }),
      vinculos: z.array(z.object({
        medicoId: z.number(),
        porcentagem: z.string(),
      })).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Filtrar campos undefined para evitar erros de SQL
      const updateData = Object.fromEntries(
        Object.entries(input.data).filter(([, v]) => v !== undefined && v !== "")
      );
      // Converter porcentagens para decimal se presentes
      if (updateData.porcentagemComIndicacao !== undefined) {
        updateData.porcentagemComIndicacao = String(parseFloat(updateData.porcentagemComIndicacao as string) || 10);
      }
      if (updateData.porcentagemSemIndicacao !== undefined) {
        updateData.porcentagemSemIndicacao = String(parseFloat(updateData.porcentagemSemIndicacao as string) || 20);
      }

      if (Object.keys(updateData).length > 0) {
        await db.update(fonoaudiologas).set(updateData as any).where(eq(fonoaudiologas.id, input.id));
      }

      if (input.vinculos) {
        // Desativar vínculos antigos
        await db.update(fonoMedicoVinculo).set({ ativo: false }).where(eq(fonoMedicoVinculo.fonoId, input.id));
        // Criar novos vínculos
        if (input.vinculos.length > 0) {
          await db.insert(fonoMedicoVinculo).values(
            input.vinculos.map(v => ({ fonoId: input.id, medicoId: v.medicoId, porcentagem: v.porcentagem }))
          );
        }
      }

      return { success: true };
    }),

  // ── LOJAS ──
  listLojas: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return db.select().from(lojas).orderBy(lojas.nome);
  }),

  createLoja: protectedProcedure
    .input(z.object({
      nome: z.string().min(2),
      cnpj: z.string().optional(),
      telefone: z.string().optional(),
      email: z.string().email().optional().or(z.literal("")),
      cep: z.string().optional(),
      rua: z.string().optional(),
      numero: z.string().optional(),
      bairro: z.string().optional(),
      complemento: z.string().optional(),
      cidade: z.string().optional(),
      estado: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [r] = await db.insert(lojas).values(input as any);
      return { id: (r as any).insertId };
    }),

  updateLoja: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        nome: z.string().optional(),
        cnpj: z.string().optional(),
        telefone: z.string().optional(),
        email: z.string().optional(),
        cep: z.string().optional(),
        rua: z.string().optional(),
        numero: z.string().optional(),
        bairro: z.string().optional(),
        complemento: z.string().optional(),
        cidade: z.string().optional(),
        estado: z.string().optional(),
        ativa: z.boolean().optional(),
      }),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(lojas).set(input.data as any).where(eq(lojas.id, input.id));
      return { success: true };
    }),

  // ── USUÁRIOS ──
  listUsuarios: protectedProcedure.query(async ({ ctx }) => {
    requireAdmin(ctx.user.role);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      ativo: users.ativo,
      createdAt: users.createdAt,
      lastSignedIn: users.lastSignedIn,
    }).from(users).orderBy(desc(users.createdAt));
  }),

  updateUsuario: protectedProcedure
    .input(z.object({
      id: z.number(),
      role: z.enum(["admin","vendedor","financeiro","secretaria"]).optional(),
      ativo: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(users).set({
        role: input.role,
        ativo: input.ativo,
      } as any).where(eq(users.id, input.id));
      return { success: true };
    }),
});
