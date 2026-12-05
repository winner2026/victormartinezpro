"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { signIn, useSession } from "next-auth/react";

declare global {
  interface Window {
    Paddle?: {
      Environment?: { set: (env: "sandbox" | "production") => void };
      Initialize?: (opts: {
        token: string;
        eventCallback?: (event: { name?: string }) => void;
      }) => void;
      Checkout?: {
        open: (opts: {
          items: Array<{ priceId: string; quantity: number }>;
          customer?: { email?: string };
          customData?: Record<string, string>;
          settings?: { displayMode?: "overlay" | "inline"; theme?: "dark" | "light" };
        }) => void;
      };
    };
  }
}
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
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [data, setData] = useState<StarterDashboardData | null>(null);
  const [profileData, setProfileData] = useState<StarterProfileData | null>(null);
  const [savingGoal, setSavingGoal] = useState(false);
  const [paddleReady, setPaddleReady] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);

  const paddleClientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || "";
  const starterPriceId = process.env.NEXT_PUBLIC_PADDLE_STARTER_PRICE_ID || "";
  const paddleEnvironment =
    process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT === "sandbox" ? "sandbox" : "production";
  const isPaddleCheckoutConfigured = Boolean(paddleClientToken && starterPriceId);

  const initPaddle = () => {
    if (!isPaddleCheckoutConfigured || typeof window === "undefined" || !window.Paddle) return;
    try {
      if (paddleEnvironment === "sandbox") {
        window.Paddle.Environment?.set("sandbox");
      }
      window.Paddle.Initialize?.({
        token: paddleClientToken,
        eventCallback: (event) => {
          if (event?.name === "checkout.completed") {
            setCheckoutMessage(
              "Pago recibido. Estamos activando tu plan STARTER en unos segundos..."
            );
            setTimeout(() => {
              void loadDashboard();
            }, 2000);
          }
        },
      });
      setPaddleReady(true);
    } catch {
      setPaddleReady(false);
    }
  };

  useEffect(() => {
    initPaddle();
  }, [isPaddleCheckoutConfigured]);

  const handleOpenPaddleCheckout = () => {
    if (!isPaddleCheckoutConfigured) return;
    const sessionUserId = (session?.user as { id?: string } | undefined)?.id;
    const sessionEmail = session?.user?.email || undefined;

    if (!sessionUserId) {
      void signIn("google", { callbackUrl: "/starter" });
      return;
    }

    if (!window.Paddle?.Checkout?.open) {
      setErrorMsg("El módulo de pago aún está cargando. Intenta nuevamente en un segundo.");
      return;
    }

    window.Paddle.Checkout.open({
      items: [{ priceId: starterPriceId, quantity: 1 }],
      ...(sessionEmail ? { customer: { email: sessionEmail } } : {}),
      customData: { userId: sessionUserId },
      settings: { displayMode: "overlay", theme: "dark" },
    });
  };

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

  if (statusCode === 401 || statusCode === 403 || !data) {
    return (
      <main className="min-h-screen bg-[#040608] text-white font-sans pb-16">
        <header className="border-b border-white/10 px-6 py-4 max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-black text-lg tracking-tight text-white">
            VOZ <span className="text-amber-400">EFECTIVA</span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-bold">
            <Link href="/" className="text-slate-300 hover:text-white">
              Analizador gratuito
            </Link>
            {statusCode === 401 && (
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/starter" })}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-wider cursor-pointer"
              >
                Iniciar sesión
              </button>
            )}
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-6 pt-12 space-y-10">
          <section className="text-center space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-bold uppercase tracking-widest">
              Software SaaS de Evolución Vocal
            </span>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              VOZ EFECTIVA <span className="text-amber-400">STARTER</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Entrena tu voz, mide tus características acústicas y sigue tu evolución mensual con historial permanente y objetivos personalizados.
            </p>
          </section>

          {/* Tarjeta principal de precio público */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="rounded-3xl bg-[#0A0F1A] border border-white/15 p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-mono uppercase tracking-widest text-slate-400">
                  Plan Inicial · Descubrimiento
                </span>
                <h2 className="text-2xl font-black uppercase">FREE</h2>
                <p className="text-3xl font-black text-white">
                  USD 0 <span className="text-xs font-normal text-slate-400">/ sin cargo</span>
                </p>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-2 pt-3 border-t border-white/10">
                  <li>• Hasta 3 análisis acústicos totales (30–60s)</li>
                  <li>• Diagnóstico vocal y métricas inmediatas</li>
                  <li>• Sin historial permanente ni comparación</li>
                </ul>
              </div>
              <Link
                href="/"
                className="w-full py-3.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider text-center"
              >
                Probar diagnóstico gratuito
              </Link>
            </div>

            <div className="rounded-3xl bg-[#0A0F1A] border-2 border-amber-400/60 p-7 flex flex-col justify-between space-y-6 shadow-2xl">
              <div className="space-y-3">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
                  Suscripción Mensual Recurrente
                </span>
                <h2 className="text-2xl font-black uppercase">VOZ EFECTIVA STARTER</h2>
                <p className="text-4xl font-black text-white">
                  USD 12 <span className="text-sm font-semibold text-slate-300">/ mes</span>
                </p>
                <p className="text-xs text-slate-400">
                  Facturación recurrente mensual. Se renueva automáticamente cada mes salvo cancelación previa.
                </p>
                <ul className="text-xs sm:text-sm text-slate-200 space-y-2 pt-3 border-t border-white/10">
                  <li>• 30 análisis acústicos mensuales (30–60s cada uno)</li>
                  <li>• Historial permanente de resultados multidispositivo</li>
                  <li>• Comparación directa entre evaluaciones del período</li>
                  <li>• Objetivos personales (Ritmo, Pausas, Consistencia)</li>
                  <li>• Cuestionario de 12 preguntas y programa de 4 semanas</li>
                </ul>
              </div>

              <div className="space-y-3">
                {isPaddleCheckoutConfigured && (
                  <Script
                    src="https://cdn.paddle.com/paddle/v2/paddle.js"
                    strategy="afterInteractive"
                    onLoad={initPaddle}
                  />
                )}
                {checkoutMessage && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                    {checkoutMessage}
                  </div>
                )}
                {isPaddleCheckoutConfigured ? (
                  <button
                    type="button"
                    disabled={!paddleReady && Boolean(session?.user)}
                    onClick={handleOpenPaddleCheckout}
                    className="w-full py-3.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider text-center transition cursor-pointer disabled:opacity-60"
                  >
                    {session?.user
                      ? "Activar STARTER (USD 12/mes)"
                      : "Conectar con Google y activar STARTER (USD 12/mes)"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 px-4 rounded-xl bg-amber-400/25 border border-amber-400/50 text-amber-200 font-black text-xs uppercase tracking-wider text-center cursor-not-allowed"
                  >
                    Suscripción Paddle (USD 12/mes) · En habilitación
                  </button>
                )}
                {statusCode === 401 && (
                  <button
                    type="button"
                    onClick={() => signIn("google", { callbackUrl: "/starter" })}
                    className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs uppercase tracking-wider text-center cursor-pointer"
                  >
                    ¿Ya tienes cuenta STARTER? Entra con Google
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Condiciones transparentes de facturación, cancelación y reembolso */}
          <section className="rounded-2xl bg-slate-900/60 border border-white/10 p-6 space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <h3 className="text-base font-black uppercase text-white">
              Condiciones de suscripción y cancelación
            </h3>
            <ul className="space-y-2">
              <li>
                <strong className="text-white">Facturación recurrente:</strong> el plan STARTER tiene un costo de{" "}
                <strong>USD 12 por mes</strong> con renovación automática mensual hasta que decidas cancelar.
              </li>
              <li>
                <strong className="text-white">Cómo cancelar:</strong> puedes cancelar en cualquier momento antes de la
                siguiente fecha de renovación desde el enlace de gestión incluido en tu recibo de Paddle o escribiendo a{" "}
                <a href="mailto:contacto@victormartinezpro.com" className="text-amber-400 underline">
                  contacto@victormartinezpro.com
                </a>.
              </li>
              <li>
                <strong className="text-white">Acceso tras cancelar:</strong> al cancelar, conservas todas las
                funciones STARTER hasta el final del período mensual ya pagado; luego la cuenta vuelve al plan FREE
                conservando tus registros previos sin eliminarlos.
              </li>
              <li>
                <strong className="text-white">Pagos fallidos:</strong> si un cobro mensual falla, el procesador realiza
                reintentos automáticos. Si el pago no se regulariza tras el período de gracia, el acceso STARTER se
                suspende hasta actualizar el método de pago.
              </li>
              <li>
                <strong className="text-white">Política de reembolsos:</strong> las primeras suscripciones cuentan con{" "}
                <strong>garantía de reembolso de 7 días calendario</strong> desde la fecha de compra (ver{" "}
                <Link href="/reembolsos" className="text-amber-400 underline">
                  Política de Reembolsos
                </Link>).
              </li>
            </ul>
          </section>
        </div>

        <footer className="max-w-4xl mx-auto px-6 mt-12 pt-6 border-t border-white/10 text-center text-xs text-slate-500 space-y-2">
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/terminos" className="hover:text-white transition-colors">Términos de Servicio</Link>
            <Link href="/privacidad" className="hover:text-white transition-colors">Aviso de Privacidad</Link>
            <Link href="/reembolsos" className="hover:text-white transition-colors">Política de Reembolsos</Link>
          </div>
          <p>© {new Date().getFullYear()} Víctor Martínez · VOZ EFECTIVA</p>
        </footer>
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
