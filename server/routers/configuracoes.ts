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
    return db.select().from(medicos).orderBy(medicos.nome);
  }),

  createMedico: protectedProcedure
    .input(z.object({
      nome: z.string().min(2),
      crm: z.string().optional(),
      especialidade: z.string().optional(),
      telefone: z.string().optional(),
      email: z.string().email().optional().or(z.literal("")),
      cidade: z.string().optional(),
      estado: z.string().optional(),
      porcentagem: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [r] = await db.insert(medicos).values(input as any);
      return { id: (r as any).insertId };
    }),

  updateMedico: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        nome: z.string().optional(),
        crm: z.string().optional(),
        especialidade: z.string().optional(),
        telefone: z.string().optional(),
        email: z.string().optional(),
        cidade: z.string().optional(),
        estado: z.string().optional(),
        porcentagem: z.string().optional(),
        ativo: z.boolean().optional(),
      }),
    }))
    .mutation(async ({ input, ctx }) => {
      requireAdmin(ctx.user.role);
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(medicos).set(input.data as any).where(eq(medicos.id, input.id));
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
      telefone: z.string().optional(),
      email: z.string().email().optional().or(z.literal("")),
      cidade: z.string().optional(),
      estado: z.string().optional(),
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
        telefone: z.string().optional(),
        email: z.string().optional(),
        cidade: z.string().optional(),
        estado: z.string().optional(),
        ativa: z.boolean().optional(),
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

      await db.update(fonoaudiologas).set(input.data as any).where(eq(fonoaudiologas.id, input.id));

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
