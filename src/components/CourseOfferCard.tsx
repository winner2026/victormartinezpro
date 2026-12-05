"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { trackFunnelEvent } from "@/lib/events/logEvent";

interface CourseOfferCardProps {
  source?: string;
}

export default function CourseOfferCard({ source = "analysis_results" }: CourseOfferCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const viewedRef = useRef(false);
  const clickedRef = useRef(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || viewedRef.current) return;

    const recordViewOnce = () => {
      if (viewedRef.current) return;
      viewedRef.current = true;
      trackFunnelEvent("COURSE_OFFER_VIEWED", {
        courseId: "sin-miedo-a-hablar",
        source,
      });
    };

    if (typeof IntersectionObserver === "undefined") {
      recordViewOnce();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          recordViewOnce();
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [source]);

  const handleCourseClick = () => {
    if (clickedRef.current) return;
    clickedRef.current = true;
    trackFunnelEvent("COURSE_OFFER_CLICKED", {
      courseId: "sin-miedo-a-hablar",
      source,
    });
  };

  return (
    <section
      ref={cardRef}
      aria-label="Oferta de formación opcional: Sin Miedo a Hablar"
      className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-transparent border border-amber-400/40 space-y-3 text-left"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
          Continúa tu entrenamiento
        </span>
        <span className="text-[10px] font-bold text-slate-300 bg-black/40 border border-white/10 px-2.5 py-0.5 rounded-full">
          Formación opcional
        </span>
      </div>

      <h4 className="text-base sm:text-lg font-black text-white">
        Sin Miedo a Hablar
      </h4>

      <p className="text-xs text-slate-200 leading-relaxed">
        Transforma tu manera de comunicarte y aprende a desenvolverte con mayor seguridad al hablar.
      </p>
      <p className="text-xs text-slate-300 leading-relaxed">
        Después de analizar tu voz, puedes dar el siguiente paso y trabajar en las habilidades que te permiten comunicarte con confianza.
      </p>

      <Link
        href={`/sin_miedo_a_hablar?from=${encodeURIComponent(source)}`}
        onClick={handleCourseClick}
        className="inline-flex items-center justify-center w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition"
      >
        Conocer el curso →
      </Link>
    </section>
  );
}
