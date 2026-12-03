"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Lock,
  ChevronDown,
  Clock,
  Layers,
  BookOpen,
  AlertTriangle,
  PlayCircle,
  Smartphone,
  Sparkles,
} from "lucide-react";
import ProductViewTracker from "@/components/ProductViewTracker";
import CtaButton from "@/components/CtaButton";

const CHECKOUT_URL = "https://pay.hotmart.com/Q108091621U";
const PRODUCT_ID = "protocolo-de-respuestas-inteligentes";
const PRODUCT_NAME = "Protocolo de Respuestas Inteligentes";
const PRODUCT_PRICE = 9.99;
const PRODUCT_CATEGORY = "Libro Digital";

const DAILY_PAIN_SITUATIONS = [
  {
    title: "Te hacen una pregunta incómoda y no sabes qué responder",
    description:
      "La sala espera una respuesta clara, tu pulso se acelera y terminas improvisando palabras que debilitan tu postura.",
  },
  {
    title: "Te critican y reaccionas de una forma que termina perjudicándote",
    description:
      "Respondes a la defensiva o con impulsividad. En lugar de resolver el cuestionamiento, pierdes serenidad y autoridad.",
  },
  {
    title: "Termina la conversación y recién entonces encuentras la respuesta perfecta",
    description:
      "Dos horas después sabes exactamente qué debiste decir, pero la oportunidad de defender tu punto ya pasó.",
  },
  {
    title: "Permites que otra persona domine la conversación o te interrumpa",
    description:
      "Alguien corta tu idea o impone un marco tramposo y terminas cediendo terreno aunque tenías la razón.",
  },
];

const LOSS_COSTS = [
  {
    label: "Credibilidad",
    text: "Cuando dudas al responder bajo presión, los demás juzgan tu criterio por tu titubeo, no por lo que realmente sabes.",
  },
  {
    label: "Respeto y autoridad",
    text: "Si reaccionas a la defensiva o guardas silencio, proyectas inseguridad y pierdes peso en futuras decisiones.",
  },
  {
    label: "Defensa de tus ideas",
    text: "Proyectos sólidos y propuestas valiosas quedan descartados simplemente porque no supiste sostenerlas en el momento crítico.",
  },
  {
    label: "Oportunidades profesionales",
    text: "Con frecuencia avanza quien sabe responder con calma y contundencia en una reunión o entrevista, aunque tenga menos preparación.",
  },
];

const BEFORE_AFTER = {
  before: [
    "Tu mente se acelera y se queda en blanco ante una pregunta inesperada.",
    "Llenas el silencio con muletillas («ehhh...», «bueno...») por miedo a pausar.",
    "Respondes a la defensiva cuando cuestionan tu trabajo o tu criterio.",
    "Sales de la reunión frustrado pensando en lo que debiste haber dicho.",
  ],
  after: [
    "Usas una pausa breve y deliberada para ordenar tus ideas sin perder presencia.",
    "Respondes con estructura clara: punto central, respaldo y cierre firme.",
    "Desarmas preguntas capciosas e interrupciones sin levantar la voz.",
    "Proyectas serenidad, inteligencia y control incluso en conversaciones tensas.",
  ],
};

const SITUATION_DEMOS = [
  {
    category: "Admitir desconocimiento",
    title: "Cuando te preguntan un dato o métrica que no tienes en ese momento",
    commonReaction:
      "«Ehhhh... bueno, la verdad es que... creo que era más o menos eso, pero tendría que revisar... discúlpame, no estoy seguro.»",
    strategicResponse:
      "«Ese desglose exacto está en el cierre de auditoría. Te confirmo el panorama general ahora y en 20 minutos tienes la cifra precisa en tu correo. El punto clave aquí es...»",
    takeaway:
      "No pides perdón ni dudas. Separas el dato puntual de tu criterio profesional y mantienes el control con una acción concreta.",
  },
  {
    category: "Preguntas capciosas",
    title: "Cuando intentan arrinconarte con una premisa falsa o malintencionada",
    commonReaction:
      "«¡No, no es así! Estás malinterpretando todo, nosotros jamás quisimos retrasar la entrega...»",
    strategicResponse:
      "«Tu pregunta parte de la idea de que el cambio fue un retraso, cuando en realidad fue una reasignación para proteger el margen. Veamos los datos de retorno...»",
    takeaway:
      "Desarmas la premisa antes de responder. Quien redefine el marco de la pregunta recupera la dirección de la charla.",
  },
  {
    category: "Frenar interrupciones",
    title: "Cuando alguien te corta la palabra en medio de tu argumento",
    commonReaction:
      "Bajas la voz y cedes el turno con frustración, o intentas hablar más rápido compitiendo por volumen.",
    strategicResponse:
      "«Permíteme cerrar este punto en 10 segundos para que todos tengamos el contexto completo, y enseguida escuchamos tu propuesta.»",
    takeaway:
      "Pones un límite temporal explícito con tono sereno y firme. No peleas: ordenas la conversación.",
  },
  {
    category: "Críticas o ataques sutiles",
    title: "Cuando cuestionan tu experiencia o criterio delante del grupo",
    commonReaction:
      "«Llevo años capacitándome, no entiendo por qué dudas de mi trabajo...» (tono defensivo que delata tensión).",
    strategicResponse:
      "«Más allá de la trayectoria, lo que está sobre la mesa son los resultados verificables del último trimestre. Concentrémonos en resolver la desviación del proyecto.»",
    takeaway:
      "Rediriges el ataque personal hacia el problema objetivo con frialdad profesional, neutralizando la provocación.",
  },
];

const METHOD_PILLARS = [
  {
    step: "Pilar 01",
    icon: Clock,
    title: "El Protocolo de los 3 Segundos",
    description:
      "Cómo gestionar la reacción biológica al estrés en tiempo real. Aprende a usar la micropausa táctica, el anclaje respiratorio y el lenguaje corporal para ganar tiempo proyectando serenidad y estatus, sin muletillas.",
    tag: "Control fisiológico y pausa deliberada",
  },
  {
    step: "Pilar 02",
    icon: Layers,
    title: "Las 3 Estructuras Mentales",
    description:
      "Tres esquemas cognitivos concretos para organizar cualquier respuesta bajo presión: apertura contundente, evidencia o argumento central y cierre con dirección. Sin rodeos ni divagaciones.",
    tag: "Orden mental instantáneo",
  },
  {
    step: "Pilar 03",
    icon: BookOpen,
    title: "Recetario de 25 Situaciones Reales",
    description:
      "Veinticinco escenarios de conversación difícil analizados paso a paso con el contraste exacto entre la reacción impulsiva habitual y la respuesta estratégica que protege tu autoridad.",
    tag: "Guiones aplicados y criterio verbal",
  },
];

const CONCRETE_BENEFITS = [
  "Responder sin bloquearte cuando la conversación se vuelve tensa.",
  "Pensar tres segundos antes de hablar sin que el silencio juegue en tu contra.",
  "Defender tus ideas con firmeza sin sonar agresivo ni defensivo.",
  "Mantener la calma ante críticas, objeciones o provocaciones.",
  "Evitar respuestas impulsivas de las que luego te arrepientes.",
  "Manejar preguntas difíciles en reuniones, entrevistas y negociaciones.",
  "Proyectar inteligencia, criterio y seguridad con cada intervención.",
];

const FAQS = [
  {
    q: "¿Es un libro digital o físico?",
    a: "Es un manual digital en formato PDF de alta resolución, optimizado para lectura rápida en teléfono móvil, tablet o computadora. Recibes acceso inmediato tras la compra.",
  },
  {
    q: "¿En qué se diferencia de otros libros de oratoria?",
    a: "La mayoría de los libros tradicionales se centran en teoría general o consejos motivacionales para discursos preparados. Este manual está enfocado en conversaciones reales bajo presión: juntas, entrevistas, objeciones de clientes, críticas y preguntas inesperadas.",
  },
  {
    q: "¿Cuánto tiempo toma aprender y aplicar el protocolo?",
    a: "Es una guía concisa y directa. El Protocolo de los 3 Segundos y las 3 Estructuras Mentales se comprenden en una sola lectura rápida y pueden aplicarse desde tu siguiente conversación.",
  },
  {
    q: "¿Me servirá si suelo ponerme nervioso y quedarme en blanco?",
    a: "Sí. Precisamente aborda qué ocurre con la respuesta de estrés cuando te sientes presionado y cómo usar la pausa breve y la estructura mental para recuperar el control antes de hablar.",
  },
  {
    q: "¿Cómo funciona el pago y la garantía?",
    a: "El pago es único de $9,99 USD y se procesa de forma 100% segura. Cuentas con 7 días de garantía según las condiciones de la plataforma para evaluar el material sin riesgo.",
  },
];

export default function ProtocoloLandingClient() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyCta(window.scrollY > 520);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <main className="min-h-screen bg-[#070709] text-white font-sans selection:bg-amber-500/30 overflow-x-hidden">
      <ProductViewTracker
        itemId={PRODUCT_ID}
        itemName={PRODUCT_NAME}
        price={PRODUCT_PRICE}
        category={PRODUCT_CATEGORY}
      />

      {/* HEADER / NAVBAR */}
      <header className="sticky top-0 z-40 w-full bg-[#070709]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 select-none">
            <a href="/" className="font-display font-bold tracking-tight text-lg sm:text-xl text-white hover:text-amber-400 transition-colors">
              VÍCTOR <span className="text-amber-400">MARTÍNEZ</span>
            </a>
            <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-neutral-300">
              Comunicación de Autoridad · Biblioteca
            </span>
          </div>

          <CtaButton
            href={CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            location="navbar"
            productId={PRODUCT_ID}
            productName={PRODUCT_NAME}
            price={PRODUCT_PRICE}
            category={PRODUCT_CATEGORY}
            className="px-4 sm:px-5 py-2.5 min-h-[42px] rounded-full bg-amber-500 hover:bg-amber-400 text-black font-black text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0"
          >
            <span>Obtener el Protocolo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </CtaButton>
        </div>
      </header>

      {/* 1. HERO: PROMESA ASPIRACIONAL */}
      <section className="relative bg-[#070709] pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 overflow-hidden border-b border-white/10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-b from-red-700/15 via-amber-500/10 to-transparent rounded-full blur-[140px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/15 border border-red-500/30 text-red-300 text-xs font-semibold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Libro Digital · Protocolo de Respuestas Inteligentes
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-white leading-[1.08]">
              No vuelvas a quedarte desarmado{" "}
              <span className="text-amber-400">
                cuando la conversación se pone difícil.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
              Pasa de bloquearte, dudar o reaccionar por impulso ante preguntas incómodas y críticas, a{" "}
              <strong className="text-white font-semibold">
                responder con serenidad, criterio y autoridad
              </strong>
              . No estás comprando un PDF: estás adquiriendo un sistema práctico para no perder el control de una conversación crucial.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <CtaButton
                href={CHECKOUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                location="hero"
                productId={PRODUCT_ID}
                productName={PRODUCT_NAME}
                price={PRODUCT_PRICE}
                category={PRODUCT_CATEGORY}
                className="w-full sm:w-auto px-7 py-4 min-h-[54px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-base uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2.5"
              >
                <span>Quiero el Protocolo ($9,99 USD)</span>
                <ArrowRight className="w-4 h-4" />
              </CtaButton>

              <a
                href="#situaciones"
                className="w-full sm:w-auto px-6 py-4 min-h-[52px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-4 h-4 text-amber-400" />
                <span>Ver ejemplos reales</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-400 pt-1">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                Pago único de $9,99 USD
              </span>
              <span className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                Acceso digital inmediato
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Garantía de 7 días
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[320px] sm:max-w-[380px] flex flex-col items-center">
              <div className="absolute -inset-4 bg-gradient-to-tr from-red-600/20 via-amber-500/15 to-transparent rounded-3xl blur-2xl pointer-events-none" />
              <img
                src="/libro-mockup-3d.png"
                alt="Protocolo de Respuestas Inteligentes - Víctor Martínez"
                className="relative z-10 w-full h-auto max-h-[460px] object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.9)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. IDENTIFICACIÓN DEL PROBLEMA (SECCIÓN CLARA EDITORIAL) */}
      <section className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-3xl mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
              El problema real
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0A0A0D] leading-tight">
              El problema no es que no sepas lo suficiente. Es lo que ocurre en los primeros segundos bajo presión.
            </h2>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
              Si alguna vez sentiste que tu capacidad real no se refleja cuando la conversación se vuelve incómoda, probablemente reconoces estas escenas:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {DAILY_PAIN_SITUATIONS.map((item, idx) => (
              <div
                key={idx}
                className="p-6 sm:p-7 rounded-2xl bg-[#F1F3F5] border border-neutral-300 shadow-sm hover:border-red-300 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-red-50 border border-red-200 text-red-600 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    0{idx + 1}
                  </span>
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-lg text-[#0A0A0D] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. COSTE DE NO SABER RESPONDER (SECCIÓN OSCURA CON ACENTO ROJO) */}
      <section className="bg-[#0B0B0E] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                <AlertTriangle className="w-4 h-4" />
                El coste de seguir improvisando
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Lo que pierdes cada vez que callas o respondes mal
              </h2>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                Quedarse sin palabras no es un simple momento incómodo que se olvida a los cinco minutos. Tiene consecuencias reales en cómo te perciben y en el lugar que ocupas en tu entorno.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {LOSS_COSTS.map((cost, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 rounded-2xl bg-[#121217] border border-red-500/20 space-y-2"
                >
                  <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                    {cost.label}
                  </p>
                  <p className="text-sm text-neutral-200 leading-relaxed">
                    {cost.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. ANTES / DESPUÉS + SITUACIONES COTIDIANAS INTERACTIVAS (CLARO) */}
      <section id="situaciones" className="bg-[#E2E5E9] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto space-y-16">
          {/* ANTES VS DESPUÉS */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
                La transformación
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                Cómo cambias la forma en que enfrentas conversaciones difíciles
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 sm:p-8 rounded-2xl bg-[#EDEEF0] border border-red-200 space-y-4">
                <div className="flex items-center gap-2 text-red-600 font-bold text-xs uppercase tracking-widest">
                  <XCircle className="w-4 h-4" />
                  Antes: Sin protocolo
                </div>
                <ul className="space-y-3">
                  {BEFORE_AFTER.before.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-neutral-700">
                      <span className="text-red-500 font-bold mt-0.5">✕</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 sm:p-8 rounded-2xl bg-[#0A0A0D] text-white border border-amber-500/40 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-widest">
                  <CheckCircle2 className="w-4 h-4" />
                  Después: Con el Protocolo
                </div>
                <ul className="space-y-3">
                  {BEFORE_AFTER.after.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-neutral-200">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* DEMO INTERACTIVA DE ESCENARIOS */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
                Muestra del manual
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Reacción común vs. Respuesta estratégica
              </h3>
              <p className="text-sm sm:text-base text-neutral-600">
                Selecciona una situación para ver cómo cambia el resultado cuando aplicas estructura en lugar de impulso.
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center mb-6 pb-1">
              {SITUATION_DEMOS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shrink-0 min-h-[44px] ${
                    activeTab === idx
                      ? "bg-[#0A0A0D] text-amber-400 shadow-md"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-[#0A0A0D]"
                  }`}
                >
                  {item.category}
                </button>
              ))}
            </div>

            <div className="rounded-3xl bg-[#0A0A0D] text-white p-6 sm:p-9 border border-neutral-800 shadow-xl">
              <h4 className="font-display text-lg sm:text-2xl font-bold text-white mb-6">
                {SITUATION_DEMOS[activeTab].title}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-red-950/30 border border-red-500/30 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                    Reacción habitual (pierdes terreno)
                  </p>
                  <p className="text-sm text-neutral-200 italic leading-relaxed">
                    {SITUATION_DEMOS[activeTab].commonReaction}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/40 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                    Respuesta con el Protocolo
                  </p>
                  <p className="text-sm text-white font-medium leading-relaxed">
                    {SITUATION_DEMOS[activeTab].strategicResponse}
                  </p>
                </div>
              </div>

              <p className="mt-5 pt-4 border-t border-white/10 text-xs sm:text-sm text-neutral-300">
                <strong className="text-amber-400">Por qué funciona:</strong>{" "}
                {SITUATION_DEMOS[activeTab].takeaway}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRESENTACIÓN DEL PROTOCOLO + VIDEO DEMOSTRACIÓN (OSCURO) */}
      <section className="bg-[#070709] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              El sistema en acción
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Mira cómo funciona el Protocolo de Respuestas Inteligentes
            </h2>
            <p className="text-neutral-300 text-sm sm:text-base max-w-2xl mx-auto">
              No se trata de memorizar frases robóticas ni de fingir seguridad. Se trata de contar con un criterio claro para pensar y responder cuando más importa.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl">
            <div className="relative aspect-video w-full">
              <iframe
                src="https://www.youtube.com/embed/WcFRCvUOYmw?si=_-87cuO2tzqYi81M"
                title="Mi protocolo para responder preguntas incómodas al instante - Víctor Martínez"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. METODOLOGÍA Y CONTENIDO REAL (CLARO) */}
      <section className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex justify-center">
              <img
                src="/libro-portada-2d.png"
                alt="Portada Protocolo de Respuestas Inteligentes"
                className="w-56 sm:w-64 h-auto rounded-xl shadow-2xl border border-neutral-200"
                loading="lazy"
              />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
                Metodología y contenido real
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                Tres herramientas concretas para pensar rápido y responder con autoridad
              </h2>
              <p className="text-neutral-600 text-base leading-relaxed">
                Cada parte del manual está pensada para consulta directa y aplicación inmediata, sin relleno académico ni consejos abstractos.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {METHOD_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="p-7 rounded-2xl bg-[#F1F3F5] border border-neutral-300 shadow-sm flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                        {pillar.step}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[#0A0A0D] text-amber-400 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0A0A0D]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                  <p className="pt-4 border-t border-neutral-100 text-xs font-semibold text-neutral-800">
                    {pillar.tag}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. BENEFICIOS CONCRETOS (OSCURO) */}
      <section className="bg-[#0B0B0E] text-white py-16 sm:py-20 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              Capacidades que desarrollas
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Qué podrás hacer distinto desde tu próxima conversación
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CONCRETE_BENEFITS.map((benefit, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl bg-[#121217] border border-white/10"
              >
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-sm sm:text-base text-neutral-200">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PRESENTACIÓN DEL AUTOR (CLARO) */}
      <section className="bg-[#E2E5E9] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#0A0A0D] text-white p-7 sm:p-12 border border-neutral-800 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex flex-col items-center">
              <img
                src="/victor-martinez.png"
                alt="Víctor Martínez - Autor y Docente de Comunicación"
                className="w-40 h-40 sm:w-44 sm:h-44 rounded-2xl object-cover object-[center_20%] border-2 border-amber-400"
                loading="lazy"
              />
              <p className="mt-3 font-display font-bold text-base text-white">Víctor Martínez</p>
              <p className="text-xs text-amber-400 font-medium">@victormartinezpro</p>
            </div>

            <div className="md:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                VÍCTOR MARTÍNEZ · Docente y divulgador de comunicación
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                Más de 20 años enseñando Lengua, Comunicación y expresión oral.
              </h3>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Con más de dos décadas de experiencia docente en Lengua y Comunicación, Víctor Martínez desarrolla recursos prácticos para comprender y mejorar la manera en que las personas hablan, argumentan y responden bajo presión.
              </p>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                A través de <strong className="text-white">Víctor Martínez | Comunicación de Autoridad</strong>, este manual funciona como una herramienta directa para ayudarte a responder con serenidad, criterio y firmeza cuando más importa.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. QUÉ INCLUYE LA COMPRA + PRECIO Y CTA (OSCURO) */}
      <section id="comprar" className="bg-[#070709] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-3xl mx-auto rounded-3xl bg-[#101015] border border-amber-500/40 p-7 sm:p-12 text-center shadow-[0_0_70px_rgba(245,158,11,0.12)]">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            Acceso Digital Inmediato
          </span>

          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight mb-3">
            Protocolo de Respuestas Inteligentes
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base max-w-xl mx-auto mb-8">
            Todo lo que necesitas para dejar de bloquearte y empezar a responder con criterio y seguridad.
          </p>

          <div className="max-w-md mx-auto text-left space-y-3 mb-8 bg-black/50 border border-white/10 p-5 sm:p-6 rounded-2xl">
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Libro digital completo en PDF de alta resolución.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Guía del Protocolo de los 3 Segundos para controlar la presión.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Las 3 Estructuras Mentales para ordenar respuestas al instante.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Recetario con 25 situaciones reales y su contraste estratégico.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Acceso inmediato desde móvil, tablet o computadora.</span>
            </div>
          </div>

          <div className="mb-7">
            <p className="text-xs uppercase tracking-widest text-neutral-400 font-semibold mb-1">
              Pago único · Sin suscripciones
            </p>
            <div className="flex items-baseline justify-center gap-2">
              <span className="font-display text-5xl sm:text-6xl font-bold text-amber-400">
                $9,99
              </span>
              <span className="text-lg font-bold text-white">USD</span>
            </div>
          </div>

          <CtaButton
            href={CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            location="pricing"
            productId={PRODUCT_ID}
            productName={PRODUCT_NAME}
            price={PRODUCT_PRICE}
            category={PRODUCT_CATEGORY}
            className="w-full max-w-md mx-auto py-4 px-8 min-h-[56px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-base uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] flex items-center justify-center gap-2.5"
          >
            <span>Quiero Mi Libro ($9,99 USD)</span>
            <ArrowRight className="w-4 h-4" />
          </CtaButton>

          <p className="mt-5 text-xs text-neutral-400 flex flex-wrap items-center justify-center gap-4">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              Pago 100% seguro
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              Garantía de 7 días
            </span>
          </p>
        </div>
      </section>

      {/* 10. PREGUNTAS FRECUENTES (CLARO) */}
      <section className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-20 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Preguntas frecuentes
            </h2>
            <p className="text-sm text-neutral-600">
              Información clara sobre el libro, el acceso y el pago.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#F1F3F5] border border-neutral-300 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-bold text-sm sm:text-base text-[#0A0A0D] flex items-center justify-between gap-4"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. CTA FINAL + FOOTER (OSCURO) */}
      <section className="bg-[#070709] text-white py-16 px-4 sm:px-6 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
            La próxima conversación difícil va a llegar. Decide hoy si vuelves a improvisar o respondes con criterio.
          </h2>
          <CtaButton
            href={CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            location="checkout"
            productId={PRODUCT_ID}
            productName={PRODUCT_NAME}
            price={PRODUCT_PRICE}
            category={PRODUCT_CATEGORY}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 min-h-[54px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-base uppercase tracking-wider transition-all"
          >
            <span>Obtener mi copia ($9,99 USD)</span>
            <ArrowRight className="w-4 h-4" />
          </CtaButton>
        </div>
      </section>

      <footer className="bg-[#050507] border-t border-white/10 py-8 px-4 sm:px-6 text-xs text-neutral-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-neutral-300">
            victormartinezpro &copy; {new Date().getFullYear()}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <span>Pago 100% seguro</span>
            <span>Garantía de 7 días</span>
            <span>contacto@oratoriaefectiva.in</span>
          </div>
        </div>
      </footer>

      {/* STICKY BOTTOM CTA */}
      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0D]/95 backdrop-blur-lg border-t border-amber-500/30 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.7)]">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-white truncate">
                Protocolo de Respuestas Inteligentes
              </p>
              <p className="text-[11px] sm:text-xs text-amber-400 font-semibold">
                Libro digital · Pago único $9,99 USD
              </p>
            </div>
            <CtaButton
              href={CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              location="checkout"
              productId={PRODUCT_ID}
              productName={PRODUCT_NAME}
              price={PRODUCT_PRICE}
              category={PRODUCT_CATEGORY}
              className="px-5 py-3 min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-sm uppercase tracking-wider shrink-0 flex items-center gap-1.5"
            >
              <span>Comprar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </CtaButton>
          </div>
        </div>
      )}
    </main>
  );
}
