import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { clientesRouter } from "./routers/clientes";
import { estoqueRouter } from "./routers/estoque";
import { agendaRouter } from "./routers/agenda";
import { orcamentosRouter } from "./routers/orcamentos";
import { financeiroRouter } from "./routers/financeiro";
import { configuracoesRouter } from "./routers/configuracoes";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  clientes: clientesRouter,
  estoque: estoqueRouter,
  agenda: agendaRouter,
  orcamentos: orcamentosRouter,
  financeiro: financeiroRouter,
  configuracoes: configuracoesRouter,
});

export type AppRouter = typeof appRouter;
