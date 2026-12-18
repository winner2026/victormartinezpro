export type HotmartProductSlug =
  | "protocolo-respuestas-inteligentes"
  | "potentes-disparadores-ventas";

export function normalizeProductSlug(
  productId?: string | null,
  productName?: string | null
): HotmartProductSlug | null {
  const id = String(productId || "").trim().toLowerCase();
  const name = String(productName || "").trim().toLowerCase();

  if (
    id === "protocolo-respuestas-inteligentes" ||
    name.includes("respuestas inteligentes") ||
    name.includes("protocolo")
  ) {
    return "protocolo-respuestas-inteligentes";
  }
  if (
    id === "potentes-disparadores-ventas" ||
    name.includes("disparadores") ||
    name.includes("ventas") ||
    name.includes("persuasi")
  ) {
    return "potentes-disparadores-ventas";
  }
  return null;
}
