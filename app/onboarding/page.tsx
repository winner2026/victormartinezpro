"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { trackDiagnosticCompleted } from "@/lib/analytics/gtag";
import { trackFunnelEvent } from "@/lib/events/logEvent";

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      setUserEmail(session.user.email);
    }
    if (session?.user?.name) {
      setUserName(session.user.name);
    } else if (typeof window !== "undefined") {
      try {
        const storedName = localStorage.getItem("user_name");
        const storedEmail = localStorage.getItem("user_email");
        if (storedName) setUserName(storedName);
        if (storedEmail && !session?.user?.email) setUserEmail(storedEmail);
      } catch {}
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = userName.trim();
    const cleanEmail = (userEmail || session?.user?.email || "").trim().toLowerCase();

    if (cleanName.length < 2) {
      setErrorMsg("Ingresa tu nombre para preparar tu diagnóstico.");
      return;
    }

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Ingresa un correo electrónico válido para habilitar tus 3 análisis gratuitos.");
      return;
    }

    setIsSaving(true);
    trackFunnelEvent("ONBOARDING_STARTED", { mode: "fast_free" });

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          answers: {},
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        setErrorMsg(data.error || "No se pudo completar el registro. Inténtalo nuevamente.");
        setIsSaving(false);
        return;
      }

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("user_name", cleanName);
          localStorage.setItem("user_email", cleanEmail);
          if (data.userId) {
            localStorage.setItem("user_id", data.userId);
          }
        } catch {}
      }

      trackDiagnosticCompleted({
        archetypeId: "FAST_FREE",
        archetypeName: "Acceso Rápido FREE",
        score: 0,
      });
      trackFunnelEvent("ONBOARDING_COMPLETED", {
        mode: "fast_free",
        persisted: !!data.persisted,
      });

      router.push("/voz_efectiva");
    } catch {
      setErrorMsg("Error de conexión al guardar tu acceso.");
      setIsSaving(false);
    }
  };

  return (
    <main
      suppressHydrationWarning
      className="min-h-screen bg-[#040608] text-white flex flex-col justify-between p-4 sm:p-6 selection:bg-amber-500/30"
    >
      <header className="max-w-md w-full mx-auto pt-2 flex items-center justify-between">
        <Link href="/" className="font-black text-base tracking-tight text-white">
          VOZ <span className="text-amber-400">EFECTIVA</span>
        </Link>
        <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
          3 análisis gratis
        </span>
      </header>

      <div className="max-w-md w-full mx-auto my-8 rounded-3xl bg-[#0A0F1A] border border-white/15 p-7 sm:p-9 shadow-2xl space-y-6">
        <div className="space-y-2 text-center">
          <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
            Acceso Rápido · Plan FREE
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            Prueba tu Voz Ahora
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Ingresa tu nombre y correo para habilitar tus 3 análisis acústicos gratuitos (30–60s).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Nombre *
            </label>
            <input
              id="profile-name"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Ej. Santiago López"
              autoFocus
              className="w-full px-4 py-3.5 rounded-xl bg-slate-950 border border-white/15 text-white text-sm outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Correo electrónico *
            </label>
            <input
              id="profile-email"
              type="email"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full px-4 py-3.5 rounded-xl bg-slate-950 border border-white/15 text-white text-sm outline-none focus:border-amber-400"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs text-rose-300 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-black font-black text-xs sm:text-sm uppercase tracking-widest transition-all cursor-pointer"
          >
            {isSaving ? "Preparando micrófono..." : "Ir a Grabar Mi Voz →"}
          </button>
        </form>

        <div className="pt-4 border-t border-white/10 space-y-3 text-center">
          <p className="text-xs text-slate-400">
            ¿Ya hiciste tu análisis antes?
          </p>
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.setItem("pending_google_auth_source", "onboarding");
              } catch {}
              trackFunnelEvent("GOOGLE_SIGNIN_CLICKED", { source: "onboarding" });
              signIn("google", { callbackUrl: "/voz_efectiva" });
            }}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition cursor-pointer"
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google"
              className="w-4 h-4"
            />
            Continuar con Google
          </button>
        </div>
      </div>

      <footer className="max-w-md w-full mx-auto text-center text-[11px] text-slate-500 pb-2">
        Al continuar aceptas nuestros{" "}
        <Link href="/terminos" className="underline hover:text-white">Términos</Link> y{" "}
        <Link href="/privacidad" className="underline hover:text-white">Privacidad</Link>.
      </footer>
    </main>
  );
}
