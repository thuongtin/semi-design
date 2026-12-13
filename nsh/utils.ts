/** Joins class fragments without pulling an npm utility into QuickJS. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export type SemiSize = "small" | "default" | "large";
export type SemiTone = "primary" | "secondary" | "success" | "warning" | "danger" | "default";
