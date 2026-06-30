import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  orcamentos, itensOrcamento, historicoOrcamento,
  clientes, medicos, fonoaudiologas, transacoesFinanceiras, atendimentosCliente
} from "../../drizzle/schema";
import { eq, and, desc, like, or } from "drizzle-orm";

function gerarNumeroOrcamento(): string {
  const now = new Date();
  const ano = now.getFullYear().toString().slice(-2);
  const mes = String(now.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `ORC${ano}${mes}${rand}`;
}

const itemSchema = z.object({
  tipo: z.enum(["aparelho","acessorio","servico"]),
  aparelhoId: z.number().optional(),
  acessorioId: z.number().optional(),
  descricao: z.string().min(1),
  quantidade: z.number().min(1),
  precoUnitario: z.string(),
  desconto: z.string().optional(),
  subtotal: z.string(),
});

export const orcamentosRouter = router({
  list: protectedProcedure
    .input(z.object({
      search: z.string().optional(),
      tipo: z.enum(["venda","garantia","conserto"]).optional(),
      status: z.string().optional(),
      lojaId: z.number().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(20),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const conds = [];
      if (input.tipo) conds.push(eq(orcamentos.tipo, input.tipo));
      if (input.status) conds.push(eq(orcamentos.status, input.status as any));
      if (input.lojaId) conds.push(eq(orcamentos.lojaId, input.lojaId));
      if (input.search) {
        conds.push(or(
          like(orcamentos.numero, `%${input.search}%`),
          like(clientes.nomeCompleto, `%${input.search}%`),
        ) as any);
      }

      const offset = (input.page - 1) * input.pageSize;
      const whereClause = conds.length > 0 ? and(...conds) : undefined;

      const rows = await db
        .select({
          orcamento: orcamentos,
          clienteNome: clientes.nomeCompleto,
          medicoNome: medicos.nome,
          fonoNome: fonoaudiologas.nome,
        })
        .from(orcamentos)
        .leftJoin(clientes, eq(orcamentos.clienteId, clientes.id))
        .leftJoin(medicos, eq(orcamentos.medicoId, medicos.id))
        .leftJoin(fonoaudiologas, eq(orcamentos.fonoId, fonoaudiologas.id))
        .where(whereClause)
        .orderBy(desc(orcamentos.createdAt))
        .limit(input.pageSize)
        .offset(offset);

      const countRows = await db.select({ id: orcamentos.id }).from(orcamentos).where(whereClause);

      return { data: rows, total: countRows.length };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [row] = await db
        .select({
          orcamento: orcamentos,
          clienteNome: clientes.nomeCompleto,
          medicoNome: medicos.nome,
          fonoNome: fonoaudiologas.nome,
        })
        .from(orcamentos)
        .leftJoin(clientes, eq(orcamentos.clienteId, clientes.id))
        .leftJoin(medicos, eq(orcamentos.medicoId, medicos.id))
        .leftJoin(fonoaudiologas, eq(orcamentos.fonoId, fonoaudiologas.id))
        .where(eq(orcamentos.id, input.id))
        .limit(1);

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      const itens = await db
        .select()
        .from(itensOrcamento)
        .where(eq(itensOrcamento.orcamentoId, input.id));

      const historico = await db
        .select()
        .from(historicoOrcamento)
        .where(eq(historicoOrcamento.orcamentoId, input.id))
        .orderBy(desc(historicoOrcamento.createdAt));

      return { ...row, itens, historico };
    }),

  create: protectedProcedure
    .input(z.object({
      clienteId: z.number().optional(),
      lojaId: z.number().optional(),
      tipo: z.enum(["venda","garantia","conserto"]),
      medicoId: z.number().optional(),
      fonoId: z.number().optional(),
      indicacaoMedica: z.boolean().default(false),
      observacoes: z.string().optional(),
      formaPagamento: z.enum(["dinheiro","cartao_credito","cartao_debito","pix","boleto","cheque","financiamento","outro"]).optional(),
      numeroParcelas: z.number().optional(),
      desconto: z.string().optional(),
      itens: z.array(itemSchema),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const numero = gerarNumeroOrcamento();
      const subtotal = input.itens.reduce((acc, item) => acc + parseFloat(item.subtotal), 0);
      const desconto = parseFloat(input.desconto ?? "0");
      const total = subtotal - desconto;

      // Calcular comissão da fonoaudióloga
      let comissaoFonoPorcentagem = 0;
      let comissaoFonoValor = 0;
      if (input.fonoId && input.tipo === "venda") {
        const [fono] = await db.select().from(fonoaudiologas).where(eq(fonoaudiologas.id, input.fonoId)).limit(1);
        if (fono) {
          comissaoFonoPorcentagem = input.indicacaoMedica
            ? parseFloat(fono.porcentagemComIndicacao ?? "10")
            : parseFloat(fono.porcentagemSemIndicacao ?? "20");
          comissaoFonoValor = (total * comissaoFonoPorcentagem) / 100;
        }
      }

      // Calcular comissão do médico
      let comissaoMedicoPorcentagem = 0;
      let comissaoMedicoValor = 0;
      if (input.medicoId && input.tipo === "venda") {
        const [medico] = await db.select().from(medicos).where(eq(medicos.id, input.medicoId)).limit(1);
        if (medico) {
          comissaoMedicoPorcentagem = parseFloat(medico.porcentagem ?? "0");
          comissaoMedicoValor = (total * comissaoMedicoPorcentagem) / 100;
        }
      }

      const [r] = await db.insert(orcamentos).values({
        numero,
        clienteId: input.clienteId,
        lojaId: input.lojaId,
        tipo: input.tipo,
        medicoId: input.medicoId,
        fonoId: input.fonoId,
        indicacaoMedica: input.indicacaoMedica,
        comissaoFonoPorcentagem: comissaoFonoPorcentagem.toFixed(2),
        comissaoFonoValor: comissaoFonoValor.toFixed(2),
        comissaoMedicoPorcentagem: comissaoMedicoPorcentagem.toFixed(2),
        comissaoMedicoValor: comissaoMedicoValor.toFixed(2),
        observacoes: input.observacoes,
        formaPagamento: input.formaPagamento,
        numeroParcelas: input.numeroParcelas ?? 1,
        subtotal: subtotal.toFixed(2),
        desconto: desconto.toFixed(2),
        total: total.toFixed(2),
        usuarioCriouId: ctx.user.id,
      } as any);

      const orcamentoId = (r as any).insertId;

      // Inserir itens
      if (input.itens.length > 0) {
        await db.insert(itensOrcamento).values(
          input.itens.map(item => ({ ...item, orcamentoId } as any))
        );
      }

      // Histórico
      await db.insert(historicoOrcamento).values({
        orcamentoId,
        statusNovo: "rascunho",
        observacao: "Orçamento criado",
        usuarioId: ctx.user.id,
      });

      // Atendimento do cliente
      if (input.clienteId) {
        await db.insert(atendimentosCliente).values({
          clienteId: input.clienteId,
          tipo: input.tipo === "venda" ? "orcamento" : input.tipo === "garantia" ? "garantia" : "conserto",
          orcamentoId,
          descricao: `Orçamento ${numero} criado`,
          usuarioId: ctx.user.id,
        });
      }

      return { id: orcamentoId, numero };
    }),

  updateStatus: protectedProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(["rascunho","enviado","aprovado","recusado","concluido","cancelado"]),
      observacao: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [orc] = await db.select().from(orcamentos).where(eq(orcamentos.id, input.id)).limit(1);
      if (!orc) throw new TRPCError({ code: "NOT_FOUND" });

      const updateData: Record<string, any> = { status: input.status };
      if (input.status === "aprovado") updateData.dataAprovacao = new Date();
      if (input.status === "concluido") updateData.dataConclusao = new Date();

      await db.update(orcamentos).set(updateData).where(eq(orcamentos.id, input.id));

      await db.insert(historicoOrcamento).values({
        orcamentoId: input.id,
        statusAnterior: orc.status,
        statusNovo: input.status,
        observacao: input.observacao,
        usuarioId: ctx.user.id,
      });

      // Criar transação financeira ao concluir
      if (input.status === "concluido" && orc.total) {
        // Recalcular comissões com o total atual (caso tenha sido editado)
        let comissaoFonoPorcentagem = parseFloat(orc.comissaoFonoPorcentagem ?? "0");
        let comissaoFonoValor = parseFloat(orc.comissaoFonoValor ?? "0");
        let comissaoMedicoPorcentagem = parseFloat(orc.comissaoMedicoPorcentagem ?? "0");
        let comissaoMedicoValor = parseFloat(orc.comissaoMedicoValor ?? "0");

        // Sempre recalcular ao concluir com base no total final
        if (orc.fonoId && orc.tipo === "venda") {
          comissaoFonoValor = 0; // força recalculo
        }
        if (orc.fonoId && orc.tipo === "venda") {
          const [fono] = await db.select().from(fonoaudiologas).where(eq(fonoaudiologas.id, orc.fonoId)).limit(1);
          if (fono) {
            comissaoFonoPorcentagem = orc.indicacaoMedica
              ? parseFloat(fono.porcentagemComIndicacao ?? "10")
              : parseFloat(fono.porcentagemSemIndicacao ?? "20");
            comissaoFonoValor = (parseFloat(orc.total) * comissaoFonoPorcentagem) / 100;
          }
        }
        if (comissaoMedicoValor === 0 && orc.medicoId && orc.tipo === "venda") {
          const [medico] = await db.select().from(medicos).where(eq(medicos.id, orc.medicoId)).limit(1);
          if (medico) {
            comissaoMedicoPorcentagem = parseFloat(medico.porcentagem ?? "0");
            comissaoMedicoValor = (parseFloat(orc.total) * comissaoMedicoPorcentagem) / 100;
          }
        }

        // Atualizar comissões no orçamento
        await db.update(orcamentos).set({
          comissaoFonoPorcentagem: comissaoFonoPorcentagem.toFixed(2),
          comissaoFonoValor: comissaoFonoValor.toFixed(2),
          comissaoMedicoPorcentagem: comissaoMedicoPorcentagem.toFixed(2),
          comissaoMedicoValor: comissaoMedicoValor.toFixed(2),
        } as any).where(eq(orcamentos.id, input.id));

        await db.insert(transacoesFinanceiras).values({
          orcamentoId: input.id,
          lojaId: orc.lojaId,
          tipo: "receita",
          categoria: orc.tipo === "venda" ? "Venda de Aparelho" : orc.tipo === "garantia" ? "Troca em Garantia" : "Conserto",
          descricao: `Orçamento ${orc.numero} - ${orc.tipo}`,
          valor: orc.total,
          formaPagamento: orc.formaPagamento,
          totalParcelas: orc.numeroParcelas ?? 1,
        } as any);
      }

      return { success: true };
    }),

  stats: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const todos = await db.select().from(orcamentos);

    return {
      total: todos.length,
      rascunho: todos.filter(o => o.status === "rascunho").length,
      aprovados: todos.filter(o => o.status === "aprovado").length,
      concluidos: todos.filter(o => o.status === "concluido").length,
      recusados: todos.filter(o => o.status === "recusado").length,
      totalReceita: todos
        .filter(o => o.status === "concluido")
        .reduce((acc, o) => acc + parseFloat(o.total ?? "0"), 0),
    };
  }),
});
