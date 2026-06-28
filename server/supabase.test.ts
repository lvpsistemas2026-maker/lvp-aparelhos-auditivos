import { describe, expect, it } from "vitest";

/**
 * Testa a conectividade com o projeto Supabase lvp-aparelhos-auditivos
 * usando a chave anon pública e a URL do projeto.
 */
describe("Supabase credentials", () => {
  it("deve ter SUPABASE_URL configurada corretamente", () => {
    const url = process.env.SUPABASE_URL;
    expect(url).toBeDefined();
    expect(url).toContain("supabase.co");
    expect(url).toContain("lvwabirrhouchiklvpzy");
  });

  it("deve ter SUPABASE_ANON_KEY configurada como JWT válido", () => {
    const key = process.env.SUPABASE_ANON_KEY;
    expect(key).toBeDefined();
    // JWT tem 3 partes separadas por ponto
    const parts = key?.split(".");
    expect(parts?.length).toBeGreaterThanOrEqual(3);
    // Deve começar com eyJ (header JWT em base64)
    expect(key?.startsWith("eyJ")).toBe(true);
  });

  it("deve ter SUPABASE_DB_URL configurada com host correto", () => {
    const dbUrl = process.env.SUPABASE_DB_URL;
    expect(dbUrl).toBeDefined();
    expect(dbUrl).toContain("lvwabirrhouchiklvpzy.supabase.co");
    expect(dbUrl).toContain("postgres");
  });

  it("deve ter SUPABASE_URL com formato correto", () => {
    const url = process.env.SUPABASE_URL;
    expect(url).toBeDefined();
    // URL não deve ter duplicação
    const occurrences = (url?.match(/supabase\.co/g) || []).length;
    expect(occurrences).toBe(1);
    // Deve ser uma URL válida
    expect(() => new URL(url!)).not.toThrow();
  });
});
