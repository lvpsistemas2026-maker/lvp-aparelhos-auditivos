import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeCtx(role: string = "admin"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@lvp.com",
      name: "Test User",
      loginMethod: "manus",
      role: role as any,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

// ── Auth ─────────────────────────────────────────────────────────────────────

describe("auth", () => {
  it("logout retorna success true", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });

  it("me retorna o usuário autenticado", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const user = await caller.auth.me();
    expect(user?.email).toBe("test@lvp.com");
    expect(user?.role).toBe("admin");
  });
});

// ── Clientes ─────────────────────────────────────────────────────────────────

describe("clientes", () => {
  it("list retorna objeto com data e total", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.clientes.list({ page: 1, pageSize: 10 });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("total");
    expect(Array.isArray(result.data)).toBe(true);
  });

  it("list retorna dados de clientes", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.clientes.list({ page: 1, pageSize: 10 });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("total");
    expect(typeof result.total).toBe("number");
  });
});

// ── Estoque ───────────────────────────────────────────────────────────────────

describe("estoque", () => {
  it("listModelos retorna array", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const modelos = await caller.estoque.listModelos({});
    expect(Array.isArray(modelos)).toBe(true);
  });

  it("listAcessorios retorna objeto com data e total", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.estoque.listAcessorios({ page: 1, pageSize: 10 });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("total");
  });

  it("dashboardStats retorna métricas", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.estoque.dashboardStats();
    expect(stats).toHaveProperty("aparelhosDisponiveis");
    expect(stats).toHaveProperty("alertasEstoque");
  });
});

// ── Orçamentos ────────────────────────────────────────────────────────────────

describe("orcamentos", () => {
  it("list retorna objeto com data e total", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.orcamentos.list({ page: 1, pageSize: 10 });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("total");
  });

  it("stats retorna métricas de orçamentos", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.orcamentos.stats();
    expect(stats).toHaveProperty("total");
    expect(stats).toHaveProperty("aprovados");
    expect(stats).toHaveProperty("concluidos");
    expect(stats).toHaveProperty("totalReceita");
  });
});

// ── Financeiro ────────────────────────────────────────────────────────────────

describe("financeiro", () => {
  it("list retorna objeto com data e total (admin)", async () => {
    const ctx = makeCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.financeiro.list({ page: 1, pageSize: 10 });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("total");
  });

  it("list lança FORBIDDEN para secretaria", async () => {
    const ctx = makeCtx("secretaria");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.financeiro.list({ page: 1, pageSize: 10 })).rejects.toThrow();
  });

  it("dashboard retorna métricas financeiras", async () => {
    const ctx = makeCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const dash = await caller.financeiro.dashboard({});
    expect(dash).toHaveProperty("totalReceitas");
    expect(dash).toHaveProperty("saldo");
    expect(dash).toHaveProperty("porMes");
    expect(Array.isArray(dash.porMes)).toBe(true);
  });
});

// ── Configurações ─────────────────────────────────────────────────────────────

describe("configuracoes", () => {
  it("listMedicos retorna array", async () => {
    const ctx = makeCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const medicos = await caller.configuracoes.listMedicos();
    expect(Array.isArray(medicos)).toBe(true);
  });

  it("listLojas retorna array", async () => {
    const ctx = makeCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const lojas = await caller.configuracoes.listLojas();
    expect(Array.isArray(lojas)).toBe(true);
  });

  it("listUsuarios lança FORBIDDEN para não-admin", async () => {
    const ctx = makeCtx("vendedor");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.configuracoes.listUsuarios()).rejects.toThrow();
  });

  it("createMedico lança FORBIDDEN para não-admin", async () => {
    const ctx = makeCtx("vendedor");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.configuracoes.createMedico({ nome: "Dr. Teste" })
    ).rejects.toThrow();
  });
});

// ── Agenda ────────────────────────────────────────────────────────────────────

describe("agenda", () => {
  it("list retorna array de consultas", async () => {
    const ctx = makeCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.agenda.list({ page: 1, pageSize: 10 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("statsHoje retorna métricas do dia", async () => {
    const ctx = makeCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.agenda.statsHoje();
    expect(stats).toHaveProperty("agendadas");
    expect(stats).toHaveProperty("confirmadas");
    expect(stats).toHaveProperty("realizadas");
  });
});
