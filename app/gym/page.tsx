'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { VOICE_EXERCISES } from '@/domain/training/VoiceExercises';
import {
  buildPersonalizedTrainingPlan,
  type PersonalizedTrainingPlan,
} from '@/domain/training/PersonalizedTrainingEngine';
import { evaluateDeclaredDiagnostic } from '@/domain/archetype/ArchetypeEngine';
import ExerciseCard from '@/components/ExerciseCard';
import { trackFunnelEvent } from '@/lib/events/logEvent';

export default function GymPage() {
  const [personalizedPlan, setPersonalizedPlan] =
    useState<PersonalizedTrainingPlan | null>(null);
  const [hasDiagnostic, setHasDiagnostic] = useState(false);

  const exercises = useMemo(() => {
    return VOICE_EXERCISES.map((ex) => ({
      ...ex,
      isLocked: false,
      isVisible: true,
    }));
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPlan() {
      let completedIds: string[] = [];
      try {
        completedIds = JSON.parse(
          localStorage.getItem('completed_exercises') || '[]'
        );
      } catch {}

      try {
        const res = await fetch('/api/training/plan', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (active && json?.success && json?.plan) {
            setPersonalizedPlan(json.plan);
            setHasDiagnostic(Boolean(json.hasDiagnostic));
            return;
          }
        }
      } catch {}

      // Respaldo local si el usuario completó diagnóstico en localStorage
      try {
        const rawAnswers = localStorage.getItem('user_onboarding_answers');
        const rawAnalysis = localStorage.getItem('voiceAnalysisResult');
        const answers = rawAnswers ? JSON.parse(rawAnswers) : {};
        const analysis = rawAnalysis ? JSON.parse(rawAnalysis) : null;

        const declared =
          answers && Object.keys(answers).length > 0
            ? evaluateDeclaredDiagnostic(answers)
            : null;
        const observedId =
          analysis?.archetypeComparison?.targetArchetype?.id ||
          declared?.declaredProfile.archetype?.id ||
          null;

        const localPlan = buildPersonalizedTrainingPlan({
          observedArchetypeId: observedId,
          obstacleCode: declared?.primaryObstacle.code,
          developmentNeeds: declared?.developmentNeeds || [],
          completedExerciseIds: completedIds,
          lastSessionWeaknesses: analysis?.weaknesses || [],
        });

        if (active) {
          setPersonalizedPlan(localPlan);
          setHasDiagnostic(Boolean(observedId || declared));
        }
      } catch {}
    }

    loadPlan();

    const lastExerciseId = sessionStorage.getItem('last_exercise_id');
    if (lastExerciseId) {
      setTimeout(() => {
        const element = document.getElementById(`exercise-${lastExerciseId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add(
            'ring-2',
            'ring-blue-500',
            'shadow-2xl',
            'shadow-blue-500/20'
          );
          setTimeout(
            () =>
              element.classList.remove(
                'ring-2',
                'ring-blue-500',
                'shadow-2xl',
                'shadow-blue-500/20'
              ),
            2000
          );
        }
        sessionStorage.removeItem('last_exercise_id');
      }, 300);
    }

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-[100dvh] bg-slate-950 text-white pb-24 font-display">
      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/listen" className="text-slate-400 hover:text-white">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <div className="flex flex-col items-center">
            <h1 className="font-bold text-sm uppercase tracking-widest text-white">
              Tu Entrenamiento Vocal
            </h1>
            <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider">
              Gimnasio Personalizado
            </span>
          </div>
          <div className="w-6"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 mobile-container space-y-8 animate-fade-in pb-20">
        {/* SESIÓN PERSONALIZADA DE HOY */}
        {personalizedPlan && (
          <section className="rounded-3xl bg-[#0B111E] border border-amber-500/30 p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 block">
                  Tu sesión de hoy
                </span>
                <h2 className="text-base font-black text-white mt-0.5">
                  Perfil: {personalizedPlan.archetypeName}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Obstáculo principal:{' '}
                  <strong className="text-rose-300">
                    {personalizedPlan.obstacleLabel}
                  </strong>
                </p>
              </div>
              <div className="text-right shrink-0 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl">
                <span className="block text-[9px] font-mono uppercase text-amber-300">
                  Duración
                </span>
                <span className="text-sm font-black text-white">
                  {personalizedPlan.totalMinutes} min
                </span>
              </div>
            </div>

            {!hasDiagnostic && (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                <p className="text-[11px] text-slate-300">
                  Completa tu diagnóstico para ajustar esta rutina a tu voz real.
                </p>
                <Link
                  href="/onboarding"
                  className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider shrink-0"
                >
                  Diagnosticar
                </Link>
              </div>
            )}

            <Link
              href="/plan-30-dias"
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30 hover:bg-amber-500/20 transition-colors"
            >
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                  Plan de Evolución de 30 Días
                </span>
                <span className="text-xs text-slate-200">
                  Sigue tu itinerario diario de 4 etapas y mide tu progreso
                </span>
              </div>
              <span className="material-symbols-outlined text-amber-300 text-lg">
                arrow_forward
              </span>
            </Link>

            <div className="space-y-3">
              {personalizedPlan.todaySession.map((step) => (
                <Link
                  key={step.exercise.id}
                  href={
                    step.exercise.customRoute ||
                    `/practice?exercise=${step.exercise.id}`
                  }
                  onClick={() => {
                    sessionStorage.setItem('last_exercise_id', step.exercise.id);
                    trackFunnelEvent('EXERCISE_STARTED', {
                      exerciseId: step.exercise.id,
                      title: step.exercise.title,
                      category: step.exercise.category,
                      source: 'personalized_session',
                      order: step.order,
                    });
                  }}
                  className="block p-4 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-amber-400/50 transition-all group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-black text-[11px] flex items-center justify-center shrink-0">
                          {step.order}
                        </span>
                        <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                          {step.exercise.title}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed pl-7">
                        {step.reason}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-amber-300 shrink-0">
                      {step.durationMinutes} min
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* CATÁLOGO COMPLETO */}
        <div className="space-y-4 px-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="flex size-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
              Catálogo Completo de Misiones
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {exercises.map((ex) => (
              <ExerciseCard key={ex.id} exercise={ex} locked={false} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
