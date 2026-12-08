"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

type WillingOption = "YES" | "NO" | "NEED_MORE_INFO";

function WaitlistContent({ defaultSource }: { defaultSource?: string }) {
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [willingToPay, setWillingToPay] = useState<WillingOption | "">("");
  const [problemSummary, setProblemSummary] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unsubscribePath, setUnsubscribePath] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const rawSource =
    searchParams.get("source") ||
    searchParams.get("ref") ||
    defaultSource ||
    "";
  const utmSource = searchParams.get("utm_source") || "";
  const utmMedium = searchParams.get("utm_medium") || "";
  const utmCampaign = searchParams.get("utm_campaign") || "";

  useEffect(() => {
    void fetch("/api/waitlist/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: rawSource || null,
        utmSource: utmSource || null,
      }),
    }).catch(() => {});
  }, [rawSource, utmSource]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!willingToPay) {
      setError("Por favor indica tu respuesta sobre el plan Starter de USD 12/mes.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          willingToPay,
          problemSummary: problemSummary.trim() || null,
          source: rawSource || null,
          utmSource: utmSource || null,
          utmMedium: utmMedium || null,
          utmCampaign: utmCampaign || null,
          marketingConsent,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "No pudimos registrar tu solicitud.");
        return;
      }
      setUnsubscribePath(json?.signup?.unsubscribePath || null);
      setSubmitted(true);
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-slate-950 text-white font-display flex flex-col">
      <header className="max-w-4xl w-full mx-auto px-5 py-6 flex items-center justify-between border-b border-white/10">
        <Link href="/" className="text-sm font-black tracking-tight text-white">
          VOZ EFECTIVA
        </Link>
        <span className="text-[11px] font-mono uppercase tracking-widest text-amber-300 bg-amber-500/10 border border-amber-400/30 px-3 py-1 rounded-full">
          Acceso anticipado · USD 12/mes
        </span>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-5 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-400 font-bold block">
              Lista de espera · Pre-lanzamiento
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Tu voz también puede mejorar con datos.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Analiza tu voz, identifica tus fortalezas y entrena claridad, ritmo, pausas y proyección con métricas objetivas.
            </p>
          </div>

          <div className="rounded-2xl bg-[#0B111E] border border-white/10 p-5 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold">
              Próximo lanzamiento: Starter — USD 12/mes
            </p>
            <ul className="space-y-2 text-sm text-slate-200">
              <li>• Análisis acústico de claridad, ritmo, pausas y estabilidad</li>
              <li>• Historial permanente de evolución multidispositivo</li>
              <li>• Gimnasio Vocal con progresión guiada de 16 misiones</li>
              <li>• Sin cobro ahora: te avisamos al abrir tu invitación</li>
            </ul>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-3xl bg-[#0B111E] border border-amber-400/30 p-6 sm:p-7 shadow-2xl">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-black text-white">
                  Únete a la lista de espera
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Queremos conocer si este servicio y su precio mensual de USD 12 encajan contigo.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="wl-name" className="block text-xs font-bold text-slate-200">
                  Tu nombre
                </label>
                <input
                  id="wl-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Juan Pérez"
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="wl-email" className="block text-xs font-bold text-slate-200">
                  Tu correo electrónico
                </label>
                <input
                  id="wl-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-bold text-slate-200">
                  ¿Estarías dispuesto a pagar USD 12 mensuales por este servicio?
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { value: "YES" as const, label: "Sí, aceptaría pagar USD 12/mes" },
                    { value: "NEED_MORE_INFO" as const, label: "Necesito conocerlo mejor" },
                    { value: "NO" as const, label: "No por ahora" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                        willingToPay === opt.value
                          ? "border-amber-400 bg-amber-400/15 text-white"
                          : "border-white/10 bg-slate-900/70 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <input
                        type="radio"
                        name="willingToPay"
                        value={opt.value}
                        checked={willingToPay === opt.value}
                        onChange={() => setWillingToPay(opt.value)}
                        className="accent-amber-400"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="wl-problem" className="block text-xs font-bold text-slate-300">
                  ¿Qué aspecto de tu voz quieres mejorar primero? <span className="text-slate-500">(opcional)</span>
                </label>
                <input
                  id="wl-problem"
                  type="text"
                  maxLength={400}
                  value={problemSummary}
                  onChange={(e) => setProblemSummary(e.target.value)}
                  placeholder="Ej. hablar más lento, proyectar seguridad, reducir muletillas"
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 accent-amber-400"
                />
                <span>
                  Acepto recibir comunicaciones comerciales e invitaciones de lanzamiento de VOZ EFECTIVA{" "}
                  <span className="text-slate-500">(opcional — puedes darte de baja cuando quieras)</span>.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Registrando..." : "Solicitar acceso anticipado"}
              </button>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Al enviarnos tus datos aceptas nuestro{" "}
                <Link href="/privacidad" className="text-amber-300 underline hover:text-amber-200">
                  Aviso de Privacidad
                </Link>
                . No creamos cuentas ni realizamos cobros desde este formulario.{" "}
                <Link href="/waitlist/unsubscribe" className="text-slate-300 underline hover:text-white">
                  ¿Ya estás inscrito y quieres darte de baja?
                </Link>
              </p>
            </form>
          ) : (
            <div className="space-y-4 py-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                Registro confirmado
              </div>
              <h2 className="text-2xl font-black text-white">
                ¡Gracias, {name.trim()}!
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Registramos tu solicitud en la lista de espera de <strong>VOZ EFECTIVA Starter (USD 12/mes)</strong>. No realizamos ningún cobro ni creamos cuentas automáticamente.
              </p>
              {unsubscribePath && (
                <p className="text-xs text-slate-400 border-t border-white/10 pt-3">
                  Si en cualquier momento deseas darte de baja, puedes usar{" "}
                  <Link href={unsubscribePath} className="text-amber-300 underline hover:text-amber-200">
                    tu enlace personal de baja
                  </Link>
                  .
                </p>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export function WaitlistLandingView({ defaultSource }: { defaultSource?: string }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-slate-950 text-white flex items-center justify-center text-sm">
          Cargando lista de espera...
        </div>
      }
    >
      <WaitlistContent defaultSource={defaultSource} />
    </Suspense>
  );
}
