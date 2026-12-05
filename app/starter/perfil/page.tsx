"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STRATEGIC_QUESTIONS_12 } from "@/domain/archetype/strategicQuestions12";

export default function StarterProfileQuestionnairePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadExisting = async () => {
      try {
        const res = await fetch("/api/starter/profile", { cache: "no-store" });
        setStatusCode(res.status);
        const json = await res.json();
        if (res.ok && json.success && json.data?.answers) {
          setAnswers(json.data.answers);
        }
      } catch {
        setErrorMsg("Error de conexión al cargar tu perfil.");
      } finally {
        setLoading(false);
      }
    };
    loadExisting();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#040608] text-white flex items-center justify-center p-6">
        <p className="text-sm text-slate-400">Cargando cuestionario STARTER...</p>
      </main>
    );
  }

  if (statusCode === 401 || statusCode === 403) {
    return (
      <main className="min-h-screen bg-[#040608] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-[#0A0F1A] border border-amber-500/30 p-8 text-center space-y-5">
          <h1 className="text-2xl font-black uppercase">Exclusivo STARTER</h1>
          <p className="text-sm text-slate-300">
            El cuestionario estratégico de 12 preguntas y el programa personalizado de 4 semanas están incluidos en el plan STARTER (USD 12/mes).
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/starter"
              className="py-3.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider"
            >
              Ir a mi panel STARTER
            </Link>
            <Link href="/" className="text-xs text-slate-400 hover:text-white">
              Volver al diagnóstico
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const currentQ = STRATEGIC_QUESTIONS_12[step];

  const handleSelect = (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
    if (step < STRATEGIC_QUESTIONS_12.length - 1) {
      setTimeout(() => setStep((s) => s + 1), 180);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/starter/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || "No se pudo guardar tu perfil.");
        setSaving(false);
        return;
      }
      router.push("/starter");
    } catch {
      setErrorMsg("Error de conexión al guardar.");
      setSaving(false);
    }
  };

  const allAnswered = STRATEGIC_QUESTIONS_12.every((q) => !!answers[q.id]);

  return (
    <main className="min-h-screen bg-[#040608] text-white font-sans pb-16">
      <header className="border-b border-white/10 px-6 py-4 max-w-4xl mx-auto flex items-center justify-between">
        <Link href="/starter" className="text-xs font-bold text-slate-300 hover:text-white">
          ← Volver a Evolución STARTER
        </Link>
        <span className="text-xs font-mono text-amber-400 uppercase">
          Paso {step + 1} / {STRATEGIC_QUESTIONS_12.length}
        </span>
      </header>

      <div className="max-w-3xl mx-auto px-6 pt-8 space-y-6">
        <div className="flex gap-1.5">
          {STRATEGIC_QUESTIONS_12.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setStep(i)}
              className={`h-2 flex-1 rounded-full transition cursor-pointer ${
                i === step
                  ? "bg-amber-400"
                  : answers[q.id]
                  ? "bg-cyan-400"
                  : "bg-slate-800"
              }`}
              aria-label={`Pregunta ${i + 1}`}
            />
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
            Perfilamiento Estratégico STARTER
          </p>
          <h1 className="text-2xl sm:text-3xl font-black uppercase leading-tight">
            {currentQ.title}
          </h1>
          <p className="text-sm text-slate-400">{currentQ.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {currentQ.options.map((opt) => {
            const selected = answers[currentQ.id] === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelect(opt.id)}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition cursor-pointer ${
                  selected
                    ? "bg-amber-500/15 border-amber-400 text-amber-200"
                    : "bg-slate-900/60 border-white/10 text-slate-200 hover:border-white/30"
                }`}
              >
                <span className="text-sm font-semibold">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-300 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
            {errorMsg}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 pt-4">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            ← Anterior
          </button>

          {step < STRATEGIC_QUESTIONS_12.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STRATEGIC_QUESTIONS_12.length - 1, s + 1))}
              className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Siguiente →
            </button>
          ) : (
            <button
              type="button"
              disabled={!allAnswered || saving}
              onClick={handleSave}
              className="px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              {saving ? "Generando programa..." : "Guardar Perfil y Ver Programa →"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
