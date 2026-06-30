import { useState, useCallback } from "react";

export interface CepData {
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
}

export interface CepLookupResult {
  loading: boolean;
  error: string | null;
  lookup: (cep: string) => Promise<CepData | null>;
}

export function useCepLookup(): CepLookupResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = useCallback(async (cep: string): Promise<CepData | null> => {
    const cleaned = cep.replace(/\D/g, "");
    if (cleaned.length !== 8) {
      setError("CEP deve ter 8 dígitos.");
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleaned}/json/`);
      if (!res.ok) throw new Error("Erro ao consultar o CEP.");
      const data = await res.json();

      if (data.erro) {
        setError("CEP não encontrado.");
        return null;
      }

      return {
        logradouro: data.logradouro ?? "",
        bairro: data.bairro ?? "",
        cidade: data.localidade ?? "",
        estado: data.uf ?? "",
      };
    } catch {
      setError("Não foi possível buscar o CEP. Verifique sua conexão.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, lookup };
}
