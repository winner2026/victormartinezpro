import { redirect } from "next/navigation";

export default async function ProtocoloPreguntasRedirectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(resolved || {})) {
    if (Array.isArray(value)) {
      for (const v of value) {
        if (typeof v === "string") params.append(key, v);
      }
    } else if (typeof value === "string") {
      params.set(key, value);
    }
  }

  const qs = params.toString();
  redirect(
    qs
      ? `/protocolo-de-respuestas-inteligentes?${qs}`
      : "/protocolo-de-respuestas-inteligentes"
  );
}
