"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Lock,
  ChevronDown,
  AlertTriangle,
  Wind,
  Mic,
  Brain,
  Compass,
  Smartphone,
  Award,
  PlayCircle,
} from "lucide-react";
import ProductViewTracker from "@/components/ProductViewTracker";
import CtaButton from "@/components/CtaButton";

const CHECKOUT_URL =
  "https://pay.hotmart.com/F99862019P?off=dlcepqmr&hotfeature=51";
const PRODUCT_ID = "sin-miedo-a-hablar";
const PRODUCT_NAME = "Sin Miedo a Hablar";
const PRODUCT_PRICE = 29;
const PRODUCT_CATEGORY = "Curso Online";

const FEAR_SYMPTOMS = [
  {
    title: "Sabes lo que quieres decir, pero el cuerpo se bloquea",
    description:
      "Llega tu turno de hablar delante de otras personas, el pulso se acelera y la mente se queda en blanco justo cuando más necesitas claridad.",
  },
  {
    title: "Dudas de tu propia voz y temes equivocarte",
    description:
      "Sientes que tu voz sale débil o temblorosa, y el miedo a ser juzgado te hace hablar rápido para terminar cuanto antes.",
  },
  {
    title: "Te cuesta ordenar las ideas mientras hablas",
    description:
      "Empiezas una explicación con una idea clara en la cabeza, pero los nervios hacen que te pierdas a mitad de camino.",
  },
  {
    title: "Evitas participar aunque tengas algo valioso que aportar",
    description:
      "Prefieres quedarte callado en reuniones o conversaciones grupales para no exponerte, y luego te frustras por no haber hablado.",
  },
];

const CONSEQUENCES = [
  {
    label: "Ideas invisibles",
    text: "Tu experiencia y tu criterio no se valoran si se quedan guardados. Quienes se atreven a expresarse terminan marcando el rumbo de la conversación.",
  },
  {
    label: "Oportunidades que pasan de largo",
    text: "Reuniones, presentaciones, entrevistas o proyectos donde prefieres dar un paso atrás simplemente para evitar el momento de hablar.",
  },
  {
    label: "Desgaste y frustración personal",
    text: "Salir de una conversación sabiendo que tenías la capacidad, pero que el miedo volvió a decidir por ti.",
  },
  {
    label: "Techo profesional innecesario",
    text: "No te falta preparación técnica; lo que te limita es no poder expresar lo que sabes con seguridad frente a otros.",
  },
];

const LEARNING_METHOD = [
  {
    step: "Etapa 01",
    icon: Brain,
    title: "Identificar y desactivar la raíz del miedo",
    description:
      "Comprende qué dispara el bloqueo mental y la ansiedad al hablar para dejar de pelear contra los síntomas y empezar a desactivar el miedo desde su origen.",
  },
  {
    step: "Etapa 02",
    icon: Wind,
    title: "La respiración como ancla fisiológica",
    description:
      "Aprende a utilizar la respiración como herramienta práctica para estabilizar el sistema nervioso antes y durante una intervención, recuperando la calma en tiempo real.",
  },
  {
    step: "Etapa 03",
    icon: Mic,
    title: "Voz firme, sin máscaras ni impostaciones",
    description:
      "Trabaja la proyección y el peso de tu voz natural para sonar claro y convincente, sin fingir una personalidad artificial ni forzar tonos que no son tuyos.",
  },
  {
    step: "Etapa 04",
    icon: Compass,
    title: "Orden mental y expresión con presencia",
    description:
      "Estructura tus ideas con claridad para sostener tu palabra frente a cualquier grupo, participando en reuniones y conversaciones sin que el miedo te frene.",
  },
];

const BEFORE_AFTER = {
  before: [
    "Evitas intervenir en reuniones o conversaciones por temor a bloquearte.",
    "Sientes nervios físicos intensos antes de que te toque hablar.",
    "Hablas apresurado, con voz insegura o disculpándote por ocupar espacio.",
    "Sientes que tus conocimientos no se reflejan cuando te expresas.",
  ],
  after: [
    "Controlas los nervios con un ancla respiratoria práctica antes de hablar.",
    "Proyectas una voz más firme, clara y natural, sin impostaciones.",
    "Ordenas tus ideas y las expresas con mayor tranquilidad y presencia.",
    "Participas y defiendes tu punto de vista sin que el miedo decida por ti.",
  ],
};

const REAL_CAPABILITIES = [
  "Hablar con mayor seguridad delante de otras personas.",
  "Expresar tus ideas con orden y claridad.",
  "Controlar mejor los nervios y la tensión física al intervenir.",
  "Superar progresivamente los bloqueos mentales al hablar.",
  "Desarrollar una voz más firme, estable y audible.",
  "Participar activamente en reuniones, presentaciones y conversaciones.",
];

const FAQS = [
  {
    q: "¿Para quién es este curso?",
    a: "Para cualquier profesional, emprendedor o persona que sienta que los nervios, la inseguridad o el miedo a ser juzgado le impiden expresar sus ideas con claridad y seguridad.",
  },
  {
    q: "¿Necesito experiencia previa en oratoria?",
    a: "No. El curso está diseñado paso a paso precisamente para personas que hoy evitan hablar o se bloquean al hacerlo, ayudándote a construir seguridad desde la base.",
  },
  {
    q: "¿Cómo accedo al curso después de comprar?",
    a: "Inmediatamente después de confirmar tu pago, recibirás un correo electrónico con tus datos de acceso y el enlace directo a la plataforma para ver las lecciones desde cualquier dispositivo.",
  },
  {
    q: "¿Incluye certificado de conclusión?",
    a: "Sí. Al completar todas las lecciones del curso, la plataforma genera automáticamente un certificado digital a tu nombre que valida tu participación.",
  },
  {
    q: "¿Cómo funciona la garantía de 7 días?",
    a: "Cuentas con 7 días a partir de la confirmación de tu pago para evaluar el curso. Si dentro de ese plazo consideras que no es para ti, puedes solicitar el reembolso total directamente en la plataforma.",
  },
];

export default function SinMiedoLandingClient() {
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
              Comunicación de Autoridad · Formación
            </span>
          </div>

          <CtaButton
            href={CHECKOUT_URL}
            location="navbar"
            productId={PRODUCT_ID}
            productName={PRODUCT_NAME}
            price={PRODUCT_PRICE}
            category={PRODUCT_CATEGORY}
            className="px-4 sm:px-5 py-2.5 min-h-[42px] rounded-full bg-amber-500 hover:bg-amber-400 text-black font-black text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0"
          >
            <span>Inscribirme al Curso</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </CtaButton>
        </div>
      </header>

      {/* 1. HERO: PROMESA DE TRANSFORMACIÓN + VSL */}
      <section className="relative bg-[#070709] pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 overflow-hidden border-b border-white/10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-b from-red-700/15 via-amber-500/10 to-transparent rounded-full blur-[140px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/15 border border-red-500/30 text-red-300 text-xs font-semibold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Curso Online · Sin Miedo a Hablar
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.08]">
            Deja de callarte lo que sabes{" "}
            <span className="text-amber-400">por miedo a hablar.</span>
          </h1>

          <p className="text-base sm:text-xl text-neutral-300 leading-relaxed max-w-2xl mx-auto">
            Pasa de sentir nervios, bloqueos y temor a ser juzgado, a expresar tus ideas con{" "}
            <strong className="text-white font-semibold">
              voz firme, claridad y seguridad real
            </strong>
            . No compras horas de video: recuperas la capacidad de hablar sin que el miedo te limite.
          </p>

          {/* VSL */}
          <div className="pt-2">
            <div className="w-full rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl">
              <div className="relative aspect-video w-full">
                <iframe
                  src="https://www.youtube.com/embed/FQxA4yntAEY?si=ccx3Cjt7btG__eWS"
                  title="Presentación del curso Sin Miedo a Hablar - Víctor Martínez"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <CtaButton
              href={CHECKOUT_URL}
              location="hero"
              productId={PRODUCT_ID}
              productName={PRODUCT_NAME}
              price={PRODUCT_PRICE}
              category={PRODUCT_CATEGORY}
              className="w-full sm:w-auto px-8 py-4 min-h-[54px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-base uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2.5"
            >
              <span>Empezar Ahora (29 USD)</span>
              <ArrowRight className="w-4 h-4" />
            </CtaButton>

            <a
              href="#metodo"
              className="w-full sm:w-auto px-6 py-4 min-h-[52px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
            >
              <PlayCircle className="w-4 h-4 text-amber-400" />
              <span>Cómo funciona el método</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-400">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              Pago único de 29 USD
            </span>
            <span className="flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
              Acceso desde cualquier dispositivo
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              Garantía de 7 días
            </span>
          </div>
        </div>
      </section>

      {/* 2. IDENTIFICACIÓN EMOCIONAL CON EL MIEDO A HABLAR (CLARO) */}
      <section className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-3xl mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
              Lo que ocurre en silencio
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
              Tu problema no es falta de conocimientos ni de capacidad.
            </h2>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
              Muchas personas tienen ideas claras, experiencia y criterio, pero cuando llega el momento de expresarse delante de otros, el cuerpo y la mente reaccionan así:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEAR_SYMPTOMS.map((item, idx) => (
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

      {/* 3. CONSECUENCIAS PERSONALES Y PROFESIONALES (OSCURO + ROJO) */}
      <section className="bg-[#0B0B0E] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                <AlertTriangle className="w-4 h-4" />
                El coste de evitar hablar
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Lo que dejas pasar cada vez que el miedo decide por ti
              </h2>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                Callarse para evitar la incomodidad parece la opción segura en el momento, pero con el tiempo reduce tu presencia y las oportunidades a las que accedes.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CONSEQUENCES.map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 rounded-2xl bg-[#121217] border border-red-500/20 space-y-2"
                >
                  <p className="text-xs font-bold uppercase tracking-widest text-red-400">
                    {item.label}
                  </p>
                  <p className="text-sm text-neutral-200 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. EL ERROR DE LA FUERZA DE VOLUNTAD (CLARO) */}
      <section className="bg-[#E2E5E9] text-[#0A0A0D] py-16 sm:py-20 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#EDEEF0] border border-neutral-200 p-7 sm:p-12 space-y-5">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            Por qué los consejos típicos fallan
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
            El error de intentar vencer el miedo únicamente con fuerza de voluntad
          </h2>
          <p className="text-base text-neutral-700 leading-relaxed">
            Frases como «solo ten confianza» o «no te pongas nervioso» no funcionan porque el miedo a hablar activa una respuesta física y emocional automática. Cuando te obligas a hablar sin haber trabajado la raíz del bloqueo ni tu respiración y voz, el cuerpo sigue reaccionando con tensión.
          </p>
          <p className="text-base font-semibold text-[#0A0A0D] border-l-4 border-amber-500 pl-4">
            No necesitas fingir seguridad ni ponerte una máscara. Necesitas un proceso práctico para desactivar el bloqueo y entrenar tu voz como instrumento.
          </p>
        </div>
      </section>

      {/* 5. PRESENTACIÓN DEL CURSO + ANTES Y DESPUÉS (OSCURO) */}
      <section className="bg-[#070709] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-5xl mx-auto space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                <img
                  src="/course-mockup.jpg"
                  alt="Curso online Sin Miedo a Hablar - Víctor Martínez"
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                La solución práctica
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Sin Miedo a Hablar: recupera tu voz y exprésate con control
              </h2>
              <p className="text-neutral-300 text-base leading-relaxed">
                Un entrenamiento guiado paso a paso para identificar el origen de tu bloqueo, estabilizar tu respiración y proyectar una voz firme y auténtica ante cualquier persona o grupo.
              </p>
              <CtaButton
                href={CHECKOUT_URL}
                location="mid_page"
                productId={PRODUCT_ID}
                productName={PRODUCT_NAME}
                price={PRODUCT_PRICE}
                category={PRODUCT_CATEGORY}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-4 min-h-[52px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-base uppercase tracking-wider transition-all"
              >
                <span>Acceder al Curso Ahora</span>
                <ArrowRight className="w-4 h-4" />
              </CtaButton>
            </div>
          </div>

          {/* ANTES VS DESPUÉS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#111116] border border-red-500/25 space-y-4">
              <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest">
                <XCircle className="w-4 h-4" />
                Antes: Limitado por el miedo
              </div>
              <ul className="space-y-3">
                {BEFORE_AFTER.before.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-neutral-300">
                    <span className="text-red-400 font-bold mt-0.5">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-[#121218] border border-amber-500/40 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-widest">
                <CheckCircle2 className="w-4 h-4" />
                Después: Expresión con seguridad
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
      </section>

      {/* 6. MÉTODO DE APRENDIZAJE (CLARO) */}
      <section id="metodo" className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
              Método de aprendizaje
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Cómo trabajamos tu voz y tu seguridad paso a paso
            </h2>
            <p className="text-neutral-600 text-base">
              Un recorrido claro desde la raíz emocional y física del bloqueo hasta la expresión firme y ordenada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {LEARNING_METHOD.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-7 rounded-2xl bg-[#F1F3F5] border border-neutral-300 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#0A0A0D] text-amber-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0A0A0D]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. CONTENIDOS REALES Y BENEFICIOS (OSCURO) */}
      <section className="bg-[#0B0B0E] text-white py-16 sm:py-20 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              Resultados en tu comunicación
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Lo que vas a desarrollar al aplicar el curso
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {REAL_CAPABILITIES.map((cap, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl bg-[#121217] border border-white/10"
              >
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-sm sm:text-base text-neutral-200">{cap}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PRESENTACIÓN DEL INSTRUCTOR (CLARO) */}
      <section className="bg-[#E2E5E9] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#0A0A0D] text-white p-7 sm:p-12 border border-neutral-800 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex flex-col items-center">
              <img
                src="/victor-martinez.png"
                alt="Víctor Martínez - Instructor de Sin Miedo a Hablar"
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
                Más de 20 años de experiencia en la enseñanza de Lengua y Comunicación.
              </h3>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                A lo largo de su trayectoria docente en Lengua y Comunicación, Víctor Martínez ha trabajado en el desarrollo de la expresión oral, la claridad del discurso y la capacidad de comunicar ideas.
              </p>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                A través de <strong className="text-white">Víctor Martínez | Comunicación de Autoridad</strong>, ofrece este entrenamiento como medio práctico para que pases del bloqueo al dominio vocal y expreses tus ideas con firmeza.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. QUÉ INCLUYE EL CURSO + PRECIO Y CTA (OSCURO) */}
      <section id="comprar" className="bg-[#070709] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-3xl mx-auto rounded-3xl bg-[#101015] border border-amber-500/40 p-7 sm:p-12 text-center shadow-[0_0_70px_rgba(245,158,11,0.12)]">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest mb-5">
            <Award className="w-3.5 h-3.5" />
            Acceso Completo al Curso
          </span>

          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight mb-3">
            Curso Online: Sin Miedo a Hablar
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base max-w-xl mx-auto mb-8">
            Empieza hoy a trabajar tu voz, tu respiración y tu seguridad para hablar sin bloqueos.
          </p>

          <div className="max-w-md mx-auto text-left space-y-3 mb-8 bg-black/50 border border-white/10 p-5 sm:p-6 rounded-2xl">
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Acceso completo al curso online grabado en la plataforma de alumnos.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Entrenamiento en raíz del miedo, anclaje respiratorio y proyección vocal.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Disponible desde cualquier dispositivo (móvil, tablet o computadora).</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Certificado digital de conclusión al completar las lecciones.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Garantía de 7 días para evaluar el curso sin riesgo.</span>
            </div>
          </div>

          <div className="mb-7">
            <p className="text-xs uppercase tracking-widest text-neutral-400 font-semibold mb-1">
              Pago único al contado · Sin cuotas
            </p>
            <div className="flex items-baseline justify-center gap-2">
              <span className="font-display text-5xl sm:text-6xl font-bold text-amber-400">
                29
              </span>
              <span className="text-lg font-bold text-white">USD</span>
            </div>
          </div>

          <CtaButton
            href={CHECKOUT_URL}
            location="pricing"
            productId={PRODUCT_ID}
            productName={PRODUCT_NAME}
            price={PRODUCT_PRICE}
            category={PRODUCT_CATEGORY}
            className="w-full max-w-md mx-auto py-4 px-8 min-h-[56px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-base uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] flex items-center justify-center gap-2.5"
          >
            <span>Quiero Mi Curso (29 USD)</span>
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
              Todo lo que necesitas saber antes de inscribirte.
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
            Deja de postergar tu voz. Empieza hoy a hablar sin que el miedo te frene.
          </h2>
          <CtaButton
            href={CHECKOUT_URL}
            location="checkout"
            productId={PRODUCT_ID}
            productName={PRODUCT_NAME}
            price={PRODUCT_PRICE}
            category={PRODUCT_CATEGORY}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 min-h-[52px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm uppercase tracking-wider transition-all"
          >
            <span>Acceder al Curso (29 USD)</span>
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
                Curso Sin Miedo a Hablar
              </p>
              <p className="text-[11px] sm:text-xs text-amber-400 font-semibold">
                Acceso inmediato · Pago único 29 USD
              </p>
            </div>
            <CtaButton
              href={CHECKOUT_URL}
              location="checkout"
              productId={PRODUCT_ID}
              productName={PRODUCT_NAME}
              price={PRODUCT_PRICE}
              category={PRODUCT_CATEGORY}
              className="px-5 py-3 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs sm:text-sm uppercase tracking-wider shrink-0 flex items-center gap-1.5"
            >
              <span>Inscribirme</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </CtaButton>
          </div>
        </div>
      )}
    </main>
  );
}
