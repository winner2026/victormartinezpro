"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import type {
  StarterDashboardData,
  StarterGoalKey,
} from "@/application/starter/starterEvolutionService";
import type { StarterProfileData } from "@/application/starter/starterProfileService";

const GOAL_OPTIONS: Array<{
  key: StarterGoalKey;
  label: string;
  description: string;
}> = [
  {
    key: "RITMO",
    label: "Ritmo",
    description: "Mejorar la regularidad del ritmo al hablar.",
  },
  {
    key: "PAUSAS",
    label: "Pausas",
    description: "Usar pausas breves y controladas entre ideas.",
  },
  {
    key: "CONSISTENCIA",
    label: "Consistencia energética",
    description: "Sostener la proyección vocal de principio a fin.",
  },
];

export default function StarterDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [data, setData] = useState<StarterDashboardData | null>(null);
  const [profileData, setProfileData] = useState<StarterProfileData | null>(null);
  const [savingGoal, setSavingGoal] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [res, profRes] = await Promise.all([
        fetch("/api/starter/dashboard", { cache: "no-store" }),
        fetch("/api/starter/profile", { cache: "no-store" }).catch(() => null),
      ]);
      setStatusCode(res.status);
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json.data);
        setErrorMsg(null);
      } else {
        setErrorMsg(json.error || "No se pudo cargar tu panel STARTER.");
      }

      if (profRes && profRes.ok) {
        const profJson = await profRes.json().catch(() => null);
        if (profJson?.success) {
          setProfileData(profJson.data);
        }
      }
    } catch {
      setErrorMsg("Error de conexión al cargar tu evolución vocal.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSelectGoal = async (goalKey: StarterGoalKey) => {
    if (!data || savingGoal || data.selectedGoal === goalKey) return;
    setSavingGoal(true);
    try {
      const res = await fetch("/api/starter/goal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalKey }),
      });
      if (res.ok) {
        await loadDashboard();
      }
    } finally {
      setSavingGoal(false);
    }
  };

  const formatDate = (iso: string | null) => {
    if (!iso) return "Hoy";
    return new Date(iso).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#040608] text-white flex items-center justify-center p-6">
        <p className="text-sm text-slate-400">Cargando tu evolución vocal STARTER...</p>
      </main>
    );
  }

  if (statusCode === 401) {
    return (
      <main className="min-h-screen bg-[#040608] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-[#0A0F1A] border border-white/15 p-8 text-center space-y-5">
          <h1 className="text-2xl font-black uppercase">Inicia sesión para continuar</h1>
          <p className="text-sm text-slate-400">
            Accede con tu cuenta de Google para consultar tu panel STARTER y tu evolución vocal.
          </p>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/starter" })}
            className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Continuar con Google
          </button>
          <Link href="/" className="block text-xs text-slate-400 hover:text-white">
            Volver al analizador
          </Link>
        </div>
      </main>
    );
  }

  if (statusCode === 403 || !data) {
    return (
      <main className="min-h-screen bg-[#040608] text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-3xl bg-[#0A0F1A] border border-amber-500/30 p-8 text-center space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-bold uppercase tracking-widest">
            Exclusivo STARTER · USD 12/mes
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase">
            Evolución vocal continua
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {errorMsg ||
              "El panel de evolución mensual, objetivos personales, cuestionario de 12 preguntas e historial permanente están disponibles en la suscripción VOZ EFECTIVA STARTER."}
          </p>
          <ul className="text-left text-xs text-slate-300 space-y-1.5 bg-black/30 border border-white/10 rounded-2xl p-4">
            <li>• 30 análisis acústicos mensuales (30–60s)</li>
            <li>• Historial permanente y comparación de evolución</li>
            <li>• Cuestionario estratégico y programa de 4 semanas</li>
          </ul>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled
              className="flex-1 py-3.5 px-4 rounded-xl bg-amber-400/30 border border-amber-400/40 text-amber-200 font-black text-xs uppercase tracking-wider text-center cursor-not-allowed"
            >
              Suscripción STARTER (USD 12/mes) · Próximamente
            </button>
            <Link
              href="/"
              className="flex-1 py-3.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider text-center"
            >
              Volver al diagnóstico
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#040608] text-white font-sans pb-16">
      <header className="border-b border-white/10 px-6 py-4 max-w-5xl mx-auto flex items-center justify-between">
        <Link href="/" className="font-black text-lg tracking-tight text-white">
          VOZ <span className="text-amber-400">EFECTIVA</span>
          <span className="ml-2 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-amber-300 uppercase">
            STARTER
          </span>
        </Link>
        <div className="flex items-center gap-4 text-xs font-bold">
          <Link href="/my-sessions" className="text-slate-300 hover:text-white">
            Historial
          </Link>
          <Link
            href="/"
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black uppercase tracking-wider"
          >
            Nuevo análisis
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 pt-8 space-y-8">
        <div className="space-y-1">
          <p className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            {data.calendarPeriodLabel}
          </p>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
            Tu evolución vocal
          </h1>
        </div>

        {/* Métricas de capacidad y registro */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Análisis del mes
            </p>
            <p className="text-4xl font-black text-white mt-2">
              {data.monthlyUsage.used}{" "}
              <span className="text-lg text-slate-400 font-bold">/ {data.monthlyUsage.limit}</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Evaluaciones utilizadas en el mes calendario actual
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Evaluaciones guardadas
            </p>
            <p className="text-4xl font-black text-amber-400 mt-2">
              {data.totalEvaluations}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {data.monthlyEvaluationsCount} en este período mensual
            </p>
          </div>
        </section>

        {/* Objetivo personal persistente */}
        <section className="p-6 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
                Tu objetivo actual
              </p>
              <h2 className="text-xl font-black text-white mt-1">
                {data.goalInfo.description}
              </h2>
            </div>
            {savingGoal && (
              <span className="text-xs text-cyan-400 font-mono">Guardando...</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {GOAL_OPTIONS.map((opt) => {
              const active = data.selectedGoal === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={savingGoal}
                  onClick={() => handleSelectGoal(opt.key)}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? "bg-amber-500/15 border-amber-400 text-white"
                      : "bg-black/30 border-white/10 text-slate-300 hover:border-white/30"
                  }`}
                >
                  <p className="text-sm font-black">{opt.label}</p>
                  <p className="text-xs text-slate-400 mt-1">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Próximo paso recomendado */}
        <section className="p-6 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-400/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
              Tu próximo paso ({data.nextStep.daysBetweenRecommended})
            </span>
            <span className="text-xs font-bold text-white bg-black/40 border border-white/10 px-3 py-1 rounded-full">
              Siguiente evaluación sugerida: {formatDate(data.nextStep.suggestedNextEvaluationAt)}
            </span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            {data.nextStep.practiceInstruction}
          </p>
          <p className="text-xs text-slate-400">
            {data.nextStep.comparableConditionsNote}
          </p>
        </section>

        {/* Resumen mensual y comparación */}
        <section className="p-6 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4">
          <h2 className="text-lg font-black uppercase">Evolución del período</h2>
          <p className="text-sm text-slate-300">{data.monthlySummary.message}</p>

          {data.monthlySummary.hasEnoughDataToCompare &&
            data.monthlySummary.firstEvaluation &&
            data.monthlySummary.latestEvaluation && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-black/30 border border-white/10">
                    <p className="text-slate-400 uppercase font-mono">Primera evaluación</p>
                    <p className="text-white font-bold mt-1">
                      {formatDate(data.monthlySummary.firstEvaluation.createdAt)} · Score:{" "}
                      {data.monthlySummary.firstEvaluation.authorityScore}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-black/30 border border-white/10">
                    <p className="text-slate-400 uppercase font-mono">Última evaluación</p>
                    <p className="text-amber-400 font-bold mt-1">
                      {formatDate(data.monthlySummary.latestEvaluation.createdAt)} · Score:{" "}
                      {data.monthlySummary.latestEvaluation.authorityScore}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.monthlySummary.deltas.map((d) => (
                    <div
                      key={d.metric}
                      className="p-4 rounded-xl bg-black/30 border border-white/10 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-white">{d.label}</p>
                        <p className="text-[11px] text-slate-400">
                          Inicial: {d.firstValue ?? "N/A"}
                          {d.firstValue !== null ? d.unit : ""} → Última:{" "}
                          {d.latestValue ?? "N/A"}
                          {d.latestValue !== null ? d.unit : ""}
                        </p>
                      </div>
                      <span className="text-sm font-black text-cyan-300">
                        {d.delta === null
                          ? "N/A"
                          : `${d.delta > 0 ? "+" : ""}${d.delta}${d.unit}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="flex-1 py-3.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider text-center"
            >
              Realizar nuevo análisis
            </Link>
            <Link
              href="/my-sessions"
              className="flex-1 py-3.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider text-center"
            >
              Ver historial completo
            </Link>
          </div>
        </section>

        {/* Perfil estratégico (12 preguntas) y Programa de 4 Semanas */}
        <section className="p-6 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                Personalización STARTER (12 preguntas)
              </p>
              <h2 className="text-lg font-black uppercase mt-1">
                {profileData?.completed
                  ? "Tu programa personalizado de 4 semanas"
                  : "Configura tu programa de 4 semanas"}
              </h2>
            </div>
            <Link
              href="/starter/perfil"
              className="shrink-0 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider text-center"
            >
              {profileData?.completed ? "Actualizar respuestas" : "Completar 12 preguntas →"}
            </Link>
          </div>

          {profileData?.completed ? (
            <div className="space-y-4">
              {profileData.declaredArchetype && (
                <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-1">
                  <p className="text-xs font-bold text-amber-400 uppercase">
                    Perfil aspiracional declarado: {profileData.declaredArchetype.name}
                  </p>
                  <p className="text-xs text-slate-300">{profileData.declaredArchetype.tagline}</p>
                  <p className="text-[11px] text-slate-400 pt-1">{profileData.separationNote}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profileData.fourWeekProgram.map((w) => (
                  <div key={w.week} className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                    <p className="text-xs font-black text-white">{w.title}</p>
                    <p className="text-[11px] text-cyan-300">{w.focus}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{w.exercise}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-300">
              Responde las 12 preguntas estratégicas cuando quieras para adaptar tus ejercicios de 4 semanas a tu escenario profesional.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
