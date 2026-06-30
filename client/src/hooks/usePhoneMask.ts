/**
 * Utilitários de máscara para telefone e celular no padrão brasileiro.
 * Telefone fixo:  (00) 0000-0000
 * Celular:        (00) 00000-0000
 */

export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
}

export function maskCelular(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** Handler para usar em onChange de inputs de telefone fixo */
export function handlePhoneChange(
  e: React.ChangeEvent<HTMLInputElement>,
  onChange: (v: string) => void
) {
  onChange(maskPhone(e.target.value));
}

/** Handler para usar em onChange de inputs de celular */
export function handleCelularChange(
  e: React.ChangeEvent<HTMLInputElement>,
  onChange: (v: string) => void
) {
  onChange(maskCelular(e.target.value));
}
