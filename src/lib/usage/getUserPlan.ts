import { PlanType } from "@/types/Plan";
import { resolveEffectiveUserPlan } from "@/lib/usage/checkUsage";

/**
 * Obtiene el plan efectivo del usuario desde base de datos / entitlements.
 * Por defecto devuelve FREE si no hay plan activo.
 */
export async function getUserPlan(userId: string): Promise<PlanType> {
  if (!userId) return "FREE";
  try {
    return await resolveEffectiveUserPlan(userId);
  } catch {
    return "FREE";
  }
}
