"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    token ? "loading" : "idle"
  );
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetch("/api/waitlist/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.ok && json.success) {
          setStatus("done");
          setMessage(
            json.alreadyUnsubscribed
              ? "Tu suscripción a la lista de espera ya estaba dada de baja."
              : "Te hemos dado de baja de la lista de espera y de comunicaciones comerciales."
          );
        } else {
          setStatus("error");
          setMessage(json.error || "El enlace de baja no es válido o ha expirado.");
        }
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
        setMessage("Error de conexión al procesar la baja.");
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="min-h-[100dvh] bg-slate-950 text-white flex items-center justify-center px-5 font-display">
      <div className="max-w-md w-full rounded-3xl bg-[#0B111E] border border-white/10 p-6 space-y-4 text-center">
        <h1 className="text-xl font-black text-white">Baja de lista de espera</h1>
        {status === "idle" && (
          <p className="text-sm text-slate-300">
            Para darte de baja de forma segura sin iniciar sesión, abre el enlace personal con token incluido en tu confirmación o en nuestros correos.
          </p>
        )}
        {status === "loading" && (
          <p className="text-sm text-slate-300">Procesando baja segura...</p>
        )}
        {status === "done" && (
          <p className="text-sm text-emerald-300">{message}</p>
        )}
        {status === "error" && (
          <p className="text-sm text-rose-300">{message}</p>
        )}
        <div className="pt-2">
          <Link
            href="/waitlist"
            className="inline-block px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white"
          >
            Volver a lista de espera
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function WaitlistUnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-slate-950 text-white flex items-center justify-center text-sm">
          Procesando...
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}
