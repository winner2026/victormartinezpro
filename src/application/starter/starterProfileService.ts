import { prisma } from "@/infrastructure/db/client";
import { resolveEffectiveUserPlan } from "@/lib/usage/checkUsage";
import { PLAN_CONFIGS, PlanType } from "@/types/Plan";
import { evaluateDeclaredDiagnostic } from "@/domain/archetype/ArchetypeEngine";

export interface StarterWeekPlan {
  week: number;
  title: string;
  focus: string;
  exercise: string;
  targetScenario: string;
}

export interface StarterProfileData {
  completed: boolean;
  updatedAt: string | null;
  answers: Record<string, string>;
  declaredArchetype: {
    id: string;
    name: string;
    tagline: string;
  } | null;
  separationNote: string;
  fourWeekProgram: StarterWeekPlan[];
}

let profileTableEnsured = false;

async function ensureStarterProfileTable(db: typeof prisma): Promise<void> {
  if (profileTableEnsured) return;
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS starter_profiles (
      user_id TEXT PRIMARY KEY,
      answers JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  profileTableEnsured = true;
}

export function buildFourWeekProgram(answers: Record<string, string>): StarterWeekPlan[] {
  const objective = answers.objective || "liderazgo";
  const fear = answers.fearSymptom || "temblor";
  const pace = answers.speakingPace || "variable_ansioso";
  const scenario = answers.highStakesScenario || "juntas_directivas";
  const impromptu = answers.impromptuAbility || "rodeos_largos";
  const tone = answers.vocalTone || "aceptable_sin_peso";

  const scenarioLabelMap: Record<string, string> = {
    juntas_directivas: "reuniones directivas y comités",
    negociacion_1a1: "negociaciones 1 a 1 y conversaciones comerciales",
    auditorios_eventos: "presentaciones frente a audiencias y eventos",
    videos_camaras: "cámara, webinars y grabaciones digitales",
  };
  const targetScenario = scenarioLabelMap[scenario] || "reuniones profesionales clave";

  // Semana 1: Control fisiológico y base respiratoria según síntoma declarado
  const week1Exercise =
    fear === "aceleracion" || pace === "demasiado_rapido"
      ? "Bloques cortos de 5–8 segundos con pausa obligatoria de 0.8s al cerrar cada idea."
      : fear === "nudo_garganta" || fear === "temblor"
      ? "Respiración diafragmática previa (4s inhalar / 6s exhalar) antes de iniciar la grabación."
      : "Anclaje de primera frase: prepara el titular inicial antes de abrir el micrófono.";

  // Semana 2: Hábito vocal (ritmo, pausas, muletillas o timbre)
  const week2Exercise =
    tone === "debil_apagada" || tone === "aguda_tensa"
      ? "Sostener la proyección abdominal hasta la última sílaba evitando caídas de volumen."
      : pace === "monotono_plano"
      ? "Lectura con énfasis en palabras clave y cierre descendente al final de afirmaciones."
      : "Sustituir muletillas por silencio breve (0.5s) entre frases.";

  // Semana 3: Estructura bajo presión / improvisación según impromptuAbility
  const week3Exercise =
    impromptu === "rodeos_largos"
      ? "Estructura en 3 puntos (Idea central → Razón → Cierre) en menos de 45 segundos."
      : impromptu === "bloqueo_total"
      ? "Protocolo de pausa de 2 segundos antes de responder preguntas imprevistas."
      : "Exposición directa de argumentos eliminando introducciones innecesarias.";

  // Semana 4: Simulación en contexto real según objetivo y escenario
  const week4Focus =
    objective === "ventas"
      ? "Claridad y firmeza en propuestas de valor y manejo de objeciones."
      : objective === "confianza"
      ? "Presencia vocal sostenida en intervenciones completas de 60 segundos."
      : "Autoridad ejecutiva y cierre contundente de decisiones.";

  return [
    {
      week: 1,
      title: "Semana 1 · Estabilización física y arranque",
      focus: "Reducir tensión inicial y establecer un punto de partida medible.",
      exercise: week1Exercise,
      targetScenario,
    },
    {
      week: 2,
      title: "Semana 2 · Control de ritmo, pausas y proyección",
      focus: "Corregir hábitos vocales cotidianos observados en tu perfil.",
      exercise: week2Exercise,
      targetScenario,
    },
    {
      week: 3,
      title: "Semana 3 · Claridad estructural bajo presión",
      focus: "Ordenar ideas al hablar sin preparación previa.",
      exercise: week3Exercise,
      targetScenario,
    },
    {
      week: 4,
      title: "Semana 4 · Integración en tu escenario real",
      focus: week4Focus,
      exercise: `Graba una simulación de 45–60s orientada a ${targetScenario} y compárala con tu Semana 1.`,
      targetScenario,
    },
  ];
}

export async function getStarterProfile(
  userId: string,
  deps?: {
    customPrisma?: typeof prisma;
    planResolver?: (uid: string) => Promise<PlanType>;
  }
): Promise<
  | { allowed: true; data: StarterProfileData }
  | { allowed: false; reason: "STARTER_REQUIRED"; currentPlan: PlanType }
> {
  const db = deps?.customPrisma ?? prisma;
  const planResolver = deps?.planResolver ?? resolveEffectiveUserPlan;

  const effectivePlan = await planResolver(userId);
  if (!PLAN_CONFIGS[effectivePlan].hasHistory) {
    return { allowed: false, reason: "STARTER_REQUIRED", currentPlan: effectivePlan };
  }

  await ensureStarterProfileTable(db);
  const rows = await db.$queryRaw<Array<{ answers: any; updated_at: Date }>>`
    SELECT answers, updated_at FROM starter_profiles WHERE user_id = ${userId} LIMIT 1
  `;

  const row = rows?.[0];
  const answers = (row?.answers && typeof row.answers === "object" ? row.answers : {}) as Record<
    string,
    string
  >;
  const completed = Object.keys(answers).length >= 6;
  const declared = completed ? evaluateDeclaredDiagnostic(answers) : null;

  return {
    allowed: true,
    data: {
      completed,
      updatedAt: row?.updated_at ? new Date(row.updated_at).toISOString() : null,
      answers,
      declaredArchetype: declared
        ? {
            id: declared.declaredProfile.archetype.id,
            name: declared.declaredProfile.archetype.name,
            tagline: declared.declaredProfile.archetype.tagline,
          }
        : null,
      separationNote:
        "Tu perfil estratégico refleja tus objetivos y preferencias declaradas; es independiente de las mediciones acústicas obtenidas en tus grabaciones.",
      fourWeekProgram: completed ? buildFourWeekProgram(answers) : [],
    },
  };
}

export async function saveStarterProfile(
  userId: string,
  answers: Record<string, string>,
  deps?: {
    customPrisma?: typeof prisma;
    planResolver?: (uid: string) => Promise<PlanType>;
  }
): Promise<
  | { allowed: true; data: StarterProfileData }
  | { allowed: false; reason: "STARTER_REQUIRED"; currentPlan: PlanType }
> {
  const db = deps?.customPrisma ?? prisma;
  const planResolver = deps?.planResolver ?? resolveEffectiveUserPlan;

  const effectivePlan = await planResolver(userId);
  if (!PLAN_CONFIGS[effectivePlan].hasHistory) {
    return { allowed: false, reason: "STARTER_REQUIRED", currentPlan: effectivePlan };
  }

  await ensureStarterProfileTable(db);
  const jsonStr = JSON.stringify(answers || {});

  await db.$executeRaw`
    INSERT INTO starter_profiles (user_id, answers, updated_at)
    VALUES (${userId}, ${jsonStr}::jsonb, NOW())
    ON CONFLICT (user_id)
    DO UPDATE SET answers = EXCLUDED.answers, updated_at = NOW()
  `;

  return await getStarterProfile(userId, deps);
}
