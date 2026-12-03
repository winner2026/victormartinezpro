"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { trackFunnelEvent } from "@/lib/events/logEvent";
import type { ThirtyDayMission, ThirtyDayPlan } from "@/domain/training/ThirtyDayPlanEngine";
import type { TrainingProgressEvaluation } from "@/application/training/EvaluateTrainingProgress";

interface ThirtyDayApiResponse {
  success: boolean;
  hasDiagnostic: boolean;
  userId?: string | null;
  plan: ThirtyDayPlan;
  evaluation: TrainingProgressEvaluation;
}

export default function PlanTreintaDiasPage() {
  const [data, setData] = useState<ThirtyDayApiResponse | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/training/thirty-day", { cache: "no-store" });
        if (res.ok) {
          const json: ThirtyDayApiResponse = await res.json();
          if (active && json?.success) {
            setData(json);
            setSelectedDay(json.plan.currentDay);
          }
        }
      } catch (err) {
        console.error("[PLAN_30_DIAS] Error cargando plan:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleStartMission = (mission: ThirtyDayMission) => {
    trackFunnelEvent("TRAINING_DAY_STARTED", {
      day: mission.day,
      stage: mission.stage,
      exerciseId: mission.exercise.id,
    });
  };

  const handleCompleteDay = async (mission: ThirtyDayMission) => {
    if (submitting) return;
    setSubmitting(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/training/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day: mission.day,
          exerciseId: mission.exercise.id,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedbackMsg(
          json?.error || "No se pudo registrar el avance. Inicia sesión o completa tu diagnóstico."
        );
        return;
      }
      if (json?.plan && json?.evaluation) {
        setData({
          success: true,
          hasDiagnostic: Boolean(json.hasDiagnostic),
          userId: json.userId ?? data?.userId ?? null,
          plan: json.plan,
          evaluation: json.evaluation,
        });
        setSelectedDay(json.plan.currentDay);
        setFeedbackMsg(
          json.alreadyCompleted
            ? `El Día ${mission.day} ya figuraba como completado.`
            : `Día ${mission.day} registrado. Siguiente objetivo: Día ${json.plan.currentDay}.`
        );
      }
    } catch {
      setFeedbackMsg("Error de conexión al guardar tu progreso.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="size-10 rounded-full border-2 border-amber-400 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest text-slate-400">
            Cargando Plan de Evolución de 30 Días...
          </p>
        </div>
      </main>
    );
  }

  const plan = data?.plan;
  const evaluation = data?.evaluation;

  if (!plan || !evaluation) {
    return (
      <main className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-[#0B111E] border border-white/10 p-6 text-center space-y-4">
          <h1 className="text-xl font-black">Plan de Evolución de 30 Días</h1>
          <p className="text-sm text-slate-400">
            No pudimos cargar tu itinerario en este momento.
          </p>
          <Link
            href="/gym"
            className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider"
          >
            Volver al Gimnasio
          </Link>
        </div>
      </main>
    );
  }

  const activeDay = selectedDay ?? plan.currentDay;
  const activeMission =
    plan.missions.find((m) => m.day === activeDay) || plan.missions[0];
  const exerciseHref = activeMission.exercise.customRoute || "/gym";

  return (
    <div className="min-h-screen bg-[#020617] text-white pb-24">
      <header className="sticky top-0 z-40 bg-[#020617]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-3xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link
            href="/gym"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Gimnasio
          </Link>
          <div className="text-center">
            <h1 className="text-xs sm:text-sm font-black uppercase tracking-widest text-white">
              Plan de Evolución · 30 Días
            </h1>
            <p className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
              {plan.observedArchetypeName}
            </p>
          </div>
          <Link
            href="/results"
            className="text-xs font-bold text-blue-400 hover:text-blue-300"
          >
            Diagnóstico
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 pt-8 space-y-8">
        {/* 1. PROGRESO GENERAL */}
        <section className="rounded-3xl bg-[#0B111E] border border-white/10 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">
                Etapa actual: {evaluation.currentStage}
              </span>
              <h2 className="text-xl font-black text-white mt-1">
                Día {plan.currentDay} de 30 · {evaluation.percentage}% completado
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Obstáculo prioritario:{" "}
                <strong className="text-rose-300">{plan.obstacleLabel}</strong>
              </p>
            </div>
            <div className="flex gap-3">
              <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-center">
                <span className="block text-[10px] uppercase text-slate-400">
                  Completados
                </span>
                <span className="text-lg font-black text-emerald-400">
                  {evaluation.completedCount}/30
                </span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-center">
                <span className="block text-[10px] uppercase text-slate-400">
                  Racha
                </span>
                <span className="text-lg font-black text-amber-400">
                  {evaluation.streakDays}d
                </span>
              </div>
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${evaluation.percentage}%` }}
            />
          </div>

          {!data?.hasDiagnostic && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
              <p className="text-xs text-amber-200">
                Completa tu diagnóstico vocal para calibrar este plan de 30 días a tu voz real.
              </p>
              <Link
                href="/onboarding"
                className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-[11px] uppercase shrink-0"
              >
                Diagnosticar
              </Link>
            </div>
          )}
        </section>

        {/* 2. MISIÓN DEL DÍA SELECCIONADO / ACTUAL */}
        <section className="rounded-3xl bg-[#0B111E] border border-amber-500/30 p-6 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                Día {activeMission.day} · Etapa {activeMission.stageNumber}: {activeMission.stage}
              </span>
              <h3 className="text-lg font-black text-white mt-2">
                {activeMission.exercise.title}
              </h3>
              <p className="text-sm text-slate-300 mt-1">{activeMission.objective}</p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-200">
              ~{activeMission.durationMinutes} min
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <p className="font-black uppercase tracking-wider text-slate-400 text-[10px]">
                Situación profesional de aplicación
              </p>
              <p className="text-slate-200 leading-relaxed">
                {activeMission.professionalSituation}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <p className="font-black uppercase tracking-wider text-slate-400 text-[10px]">
                Por qué este ejercicio hoy
              </p>
              <p className="text-slate-200 leading-relaxed">
                {activeMission.personalizationReason}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Instrucciones paso a paso
            </p>
            <ol className="space-y-1.5 text-xs text-slate-300 list-decimal list-inside">
              {activeMission.instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <p className="text-[11px] text-emerald-300 pt-1">
              Criterio de finalización: {activeMission.completionCriteria}
            </p>
          </div>

          {feedbackMsg && (
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-200">
              {feedbackMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={exerciseHref}
              onClick={() => handleStartMission(activeMission)}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition-colors"
            >
              <span className="material-symbols-outlined text-base">play_arrow</span>
              Comenzar ejercicio
            </Link>

            <button
              type="button"
              disabled={submitting || activeMission.status === "completed"}
              onClick={() => handleCompleteDay(activeMission)}
              className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl font-black text-xs uppercase tracking-wider transition-colors ${
                activeMission.status === "completed"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default"
                  : "bg-white/10 hover:bg-white/20 text-white border border-white/15"
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {activeMission.status === "completed" ? "check_circle" : "task_alt"}
              </span>
              {activeMission.status === "completed"
                ? `Día ${activeMission.day} completado`
                : submitting
                ? "Guardando..."
                : `Marcar Día ${activeMission.day} completado`}
            </button>
          </div>
        </section>

        {/* 3. ETAPAS Y SELECTOR DE 30 DÍAS (HISTORIAL Y PENDIENTES) */}
        <section className="rounded-3xl bg-[#0B111E] border border-white/10 p-6 space-y-5">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              Mapa de 30 días y registro de cumplimiento
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Puedes revisar días anteriores o retomar cualquier misión pendiente sin perder tu avance.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {plan.stages.map((st) => (
              <div
                key={st.stageNumber}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-amber-300">{st.dayRange}</span>
                  <span className="text-slate-400 font-bold">
                    {st.completedCount}/{st.totalDays}
                  </span>
                </div>
                <p className="text-sm font-bold text-white">{st.stage}</p>
                <p className="text-[11px] text-slate-400">{st.focus}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2 pt-2">
            {plan.missions.map((m) => {
              const isSelected = m.day === activeDay;
              return (
                <button
                  key={m.day}
                  type="button"
                  onClick={() => setSelectedDay(m.day)}
                  className={`h-10 rounded-xl text-xs font-black transition-all border ${
                    m.status === "completed"
                      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                      : m.status === "current"
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  } ${isSelected ? "ring-2 ring-white" : ""}`}
                >
                  {m.day}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. EVALUACIÓN DE MÉTRICAS Y REEVALUACIÓN */}
        <section className="rounded-3xl bg-[#0B111E] border border-white/10 p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                Evaluación intermedia y final
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {evaluation.metricComparison.summary}
              </p>
            </div>
            <Link
              href="/voz_efectiva"
              className="px-4 py-2.5 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-300 font-black text-xs uppercase tracking-wider hover:bg-blue-500/30"
            >
              Reevaluar voz
            </Link>
          </div>
        </section>

        {/* 5. RECOMENDACIONES CONTEXTUALES (HOTMART) */}
        {plan.recommendedProducts.length > 0 && (
          <section className="rounded-3xl bg-[#0B111E] border border-white/10 p-6 space-y-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-400">
                Recursos complementarios recomendados
              </span>
              <h3 className="text-base font-black text-white mt-1">
                Acelera esta etapa según tu diagnóstico
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tu plan de 30 días es gratuito y completo. Estos recursos opcionales profundizan en tu perfil.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {plan.recommendedProducts.map((prod) => (
                <div
                  key={prod.slug}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                        {prod.type}
                      </span>
                      <span className="text-xs font-black text-amber-300">
                        {prod.priceLabel}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-white pt-1">
                      {prod.title}
                    </h4>
                    <p className="text-xs text-slate-400">{prod.reason}</p>
                  </div>
                  <Link
                    href={prod.route}
                    onClick={() =>
                      trackFunnelEvent("PRODUCT_VIEWED", {
                        productSlug: prod.slug,
                        source: "plan-30-dias",
                      })
                    }
                    className="inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider"
                  >
                    Ver recurso
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
