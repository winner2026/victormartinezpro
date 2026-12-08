"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface WaitlistMetrics {
  uniqueVisits: number;
  totalSignups: number;
  willingYesCount: number;
  willingNoCount: number;
  needMoreInfoCount: number;
  customerCount: number;
  invitedCount: number;
  marketingOptInCount: number;
  visitToSignupRatePct: number;
  signupToYesRatePct: number;
  signupToCustomerRatePct: number;
  yesToCustomerRatePct: number;
}

interface SourceBreakdown {
  source: string;
  visits: number;
  signups: number;
  willingYes: number;
  customers: number;
}

interface SignupRow {
  id: string;
  name: string;
  email: string;
  willingToPay: string;
  problemSummary: string | null;
  source: string;
  status: string;
  marketingConsent: boolean;
  unsubscribedAt: string | null;
  createdAt: string;
}

export default function AdminWaitlistPage() {
  const [inputKey, setInputKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<WaitlistMetrics | null>(null);
  const [bySource, setBySource] = useState<SourceBreakdown[]>([]);
  const [signups, setSignups] = useState<SignupRow[]>([]);

  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [willingFilter, setWillingFilter] = useState("ALL");

  const fetchReport = async (
    filters?: { source: string; status: string; willingToPay: string },
    options?: { silentUnauthorized?: boolean }
  ) => {
    setLoading(true);
    setError(null);
    const f = filters ?? {
      source: sourceFilter,
      status: statusFilter,
      willingToPay: willingFilter,
    };
    const params = new URLSearchParams();
    if (f.source !== "ALL") params.set("source", f.source);
    if (f.status !== "ALL") params.set("status", f.status);
    if (f.willingToPay !== "ALL") params.set("willingToPay", f.willingToPay);

    try {
      const res = await fetch(`/api/admin/waitlist?${params.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (res.status === 401) {
        setIsAuthenticated(false);
        if (!options?.silentUnauthorized) {
          setError("Sesión expirada o no autorizada.");
        }
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Error cargando métricas.");
        return;
      }
      setIsAuthenticated(true);
      setMetrics(json.metrics);
      setBySource(json.bySource || []);
      setSignups(json.signups || []);
    } catch {
      setError("Error de conexión al servidor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchReport(undefined, { silentUnauthorized: true });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = inputKey.trim();
    if (!candidate) return;
    setLoading(true);
    setError(null);
    setInputKey("");
    try {
      const res = await fetch("/api/admin/waitlist/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ adminKey: candidate }),
      });
      if (res.status === 401 || !res.ok) {
        setIsAuthenticated(false);
        setError("Clave administrativa inválida o no autorizada.");
        setLoading(false);
        return;
      }
      await fetchReport();
    } catch {
      setError("Error de conexión al servidor.");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/waitlist/session", {
        method: "DELETE",
        credentials: "include",
      });
    } finally {
      setIsAuthenticated(false);
      setMetrics(null);
      setBySource([]);
      setSignups([]);
      setError(null);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: string) => {
    try {
      const res = await fetch("/api/admin/waitlist", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (res.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      if (res.ok) {
        void fetchReport();
      }
    } catch {}
  };

  const handleExportCsv = async () => {
    const params = new URLSearchParams();
    if (sourceFilter !== "ALL") params.set("source", sourceFilter);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (willingFilter !== "ALL") params.set("willingToPay", willingFilter);

    const res = await fetch(`/api/admin/waitlist/export?${params.toString()}`, {
      credentials: "include",
    });
    if (res.status === 401) {
      setIsAuthenticated(false);
      return;
    }
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `voz-efectiva-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[100dvh] bg-slate-950 text-white flex items-center justify-center px-5 font-display">
        <form
          onSubmit={handleLogin}
          className="max-w-sm w-full rounded-3xl bg-[#0B111E] border border-white/10 p-6 space-y-4"
        >
          <h1 className="text-lg font-black text-white">
            Panel Privado · Lista de Espera
          </h1>
          <p className="text-xs text-slate-400">
            Ingresa la clave administrativa (`ADMIN_SECRET_KEY`) para consultar interesados y exportar CSV.
          </p>
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200">
              {error}
            </div>
          )}
          <input
            type="password"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="Clave administrativa"
            className="w-full rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            {loading ? "Verificando..." : "Entrar al panel"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-950 text-white font-display p-6 max-w-6xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white">
            Lista de espera — VOZ EFECTIVA
          </h1>
          <p className="text-xs text-slate-400">
            Métricas de visitas, intención de pago USD 12/mes y conversión comercial
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/stats"
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white"
          >
            Stats SaaS
          </Link>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {metrics && (
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#0B111E] border border-white/10 p-4">
            <span className="text-[11px] font-mono text-slate-400 uppercase">Visitas únicas</span>
            <p className="text-2xl font-black text-white mt-1">{metrics.uniqueVisits}</p>
          </div>
          <div className="rounded-2xl bg-[#0B111E] border border-white/10 p-4">
            <span className="text-[11px] font-mono text-slate-400 uppercase">Inscritos</span>
            <p className="text-2xl font-black text-white mt-1">{metrics.totalSignups}</p>
            <span className="text-[11px] text-slate-400">
              {metrics.visitToSignupRatePct}% de visitas (inscritos / visitas)
            </span>
          </div>
          <div className="rounded-2xl bg-[#0B111E] border border-amber-400/30 p-4">
            <span className="text-[11px] font-mono text-amber-300 uppercase">Aceptan USD 12</span>
            <p className="text-2xl font-black text-amber-300 mt-1">{metrics.willingYesCount}</p>
            <span className="text-[11px] text-slate-400">
              {metrics.signupToYesRatePct}% de inscritos (aceptan / inscritos)
            </span>
          </div>
          <div className="rounded-2xl bg-[#0B111E] border border-emerald-500/30 p-4">
            <span className="text-[11px] font-mono text-emerald-300 uppercase">Clientes convertidos</span>
            <p className="text-2xl font-black text-emerald-300 mt-1">{metrics.customerCount}</p>
            <span className="text-[11px] text-slate-400">
              {metrics.signupToCustomerRatePct}% de inscritos · {metrics.yesToCustomerRatePct}% de Aceptan USD 12
            </span>
          </div>
        </section>
      )}

      {/* Breakdown por fuente */}
      {bySource.length > 0 && (
        <section className="rounded-2xl bg-[#0B111E] border border-white/10 p-4 space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Desglose por procedencia
          </h2>
          <div className="flex flex-wrap gap-3">
            {bySource.map((s) => (
              <div key={s.source} className="px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs">
                <strong className="text-white uppercase">{s.source}</strong> · Visitas: {s.visits} · Inscritos: {s.signups} · USD 12: {s.willingYes} · Clientes: {s.customers}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filtros */}
      <section className="flex flex-wrap gap-3 items-center">
        <select
          value={sourceFilter}
          onChange={(e) => {
            const val = e.target.value;
            setSourceFilter(val);
            void fetchReport({ source: val, status: statusFilter, willingToPay: willingFilter });
          }}
          className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
        >
          <option value="ALL">Fuente: Todas</option>
          <option value="youtube">youtube</option>
          <option value="web">web</option>
          <option value="organic">organic</option>
          <option value="direct">direct</option>
        </select>

        <select
          value={willingFilter}
          onChange={(e) => {
            const val = e.target.value;
            setWillingFilter(val);
            void fetchReport({ source: sourceFilter, status: statusFilter, willingToPay: val });
          }}
          className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
        >
          <option value="ALL">Intención USD 12: Todas</option>
          <option value="YES">Sí (YES)</option>
          <option value="NEED_MORE_INFO">Necesita más info</option>
          <option value="NO">No</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            const val = e.target.value;
            setStatusFilter(val);
            void fetchReport({ source: sourceFilter, status: val, willingToPay: willingFilter });
          }}
          className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
        >
          <option value="ALL">Estado: Todos</option>
          <option value="NEW">NEW</option>
          <option value="INVITED">INVITED</option>
          <option value="CUSTOMER">CUSTOMER</option>
        </select>
      </section>

      {/* Tabla */}
      <section className="rounded-2xl bg-[#0B111E] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
            <tr>
              <th className="p-3">Nombre</th>
              <th className="p-3">Email</th>
              <th className="p-3">USD 12</th>
              <th className="p-3">Fuente</th>
              <th className="p-3">Consentimiento</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Fecha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {signups.map((row) => (
              <tr key={row.id} className="hover:bg-white/5">
                <td className="p-3 font-semibold text-white">{row.name}</td>
                <td className="p-3 text-slate-300">{row.email}</td>
                <td className="p-3">{row.willingToPay}</td>
                <td className="p-3">{row.source}</td>
                <td className="p-3">
                  {row.unsubscribedAt
                    ? "Baja"
                    : row.marketingConsent
                      ? "Sí"
                      : "No"}
                </td>
                <td className="p-3">
                  <select
                    value={row.status}
                    onChange={(e) => void handleStatusChange(row.id, e.target.value)}
                    className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-xs text-white"
                  >
                    <option value="NEW">NEW</option>
                    <option value="INVITED">INVITED</option>
                    <option value="CUSTOMER">CUSTOMER</option>
                  </select>
                </td>
                <td className="p-3 text-slate-400">
                  {new Date(row.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {signups.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-400">
                  No hay inscritos que coincidan con los filtros actuales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
