"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import CtaButton from "@/components/CtaButton";
import ProductViewTracker from "@/components/ProductViewTracker";
import { trackFunnelEvent } from "@/lib/events/logEvent";

const CHECKOUT_URL =
  "https://pay.hotmart.com/F99862019P?off=dlcepqmr&hotfeature=51";

const TRANSFORMATIONS = [
  {
    icon: "record_voice_over",
    title: "Hablar con seguridad y autoridad",
    description:
      "Expresar tus ideas sin titubeos innecesarios y transmitir convicción desde la primera frase.",
  },
  {
    icon: "campaign",
    title: "Conseguir que tus ideas sean escuchadas",
    description:
      "Comunicar propuestas con claridad y lograr que los demás comprendan su verdadero valor.",
  },
  {
    icon: "shield",
    title: "Responder ante situaciones difíciles",
    description:
      "Manejar críticas, preguntas incómodas, interrupciones y provocaciones sin perder el control.",
  },
  {
    icon: "person_check",
    title: "Proyectar presencia profesional",
    description:
      "Utilizar la voz, la mirada y el lenguaje corporal para transmitir seguridad antes y mientras hablas.",
  },
  {
    icon: "handshake",
    title: "Influir en conversaciones importantes",
    description:
      "Argumentar, persuadir y defender tus posiciones con criterio ante clientes, colegas y directivos.",
  },
];

const PILLARS = [
  {
    number: "PILAR 1",
    title: "VOZ DE AUTORIDAD",
    icon: "graphic_eq",
    description:
      "Domina los fundamentos vocales que transmiten seguridad y peso en cualquier sala.",
    skills: [
      "Respiración y soporte vocal",
      "Resonancia y proyección",
      "Articulación, ritmo, pausas y entonación",
    ],
    outcome: "Que tu voz transmita firmeza y confianza desde el primer segundo.",
  },
  {
    number: "PILAR 2",
    title: "PRESENCIA Y LENGUAJE CORPORAL",
    icon: "accessibility_new",
    description:
      "Alinea tu postura, mirada y gestos con el peso de lo que estás diciendo.",
    skills: [
      "Control visual y contacto con la audiencia",
      "Postura estable y gestualidad intencional",
      "Manejo del espacio al exponer",
    ],
    outcome: "Proyectar seguridad antes y mientras hablas.",
  },
  {
    number: "PILAR 3",
    title: "RESPUESTAS INTELIGENTES",
    icon: "psychology",
    description:
      "Responde ante críticas, interrupciones, preguntas incómodas y desacuerdos sin bloquearse.",
    skills: [
      "Pausa estratégica antes de contestar",
      "Estructuras claras de respuesta rápida",
      "Neutralización de objeciones y provocaciones",
    ],
    outcome: "No quedarte sin palabras cuando más necesitas responder.",
  },
  {
    number: "PILAR 4",
    title: "COMUNICACIÓN BAJO PRESIÓN",
    icon: "bolt",
    description:
      "Desarrolla claridad mental y control emocional cuando la conversación se vuelve exigente.",
    skills: [
      "Regulación fisiológica ante nerviosismo",
      "Orden mental en intervenciones improvisadas",
      "Sostener el silencio sin apresurarte",
    ],
    outcome: "Mantener la firmeza cuando la conversación se vuelve difícil.",
  },
  {
    number: "PILAR 5",
    title: "INFLUENCIA Y PERSUASIÓN",
    icon: "trending_up",
    description:
      "Estructura argumentos sólidos, formula preguntas estratégicas y defiende tus propuestas.",
    skills: [
      "Arquitectura persuasiva de ideas",
      "Preguntas estratégicas de cierre",
      "Construcción de credibilidad y confianza",
    ],
    outcome: "Conseguir que tus ideas tengan mayor capacidad de influencia.",
  },
];

const FAQS = [
  {
    q: "¿Necesito tener experiencia previa en oratoria?",
    a: "No. El programa está diseñado para profesionales que ya dominan su área de trabajo pero sienten que su comunicación no refleja su verdadero nivel. Comienzas desde los fundamentos hasta situaciones de alta exigencia.",
  },
  {
    q: "¿La formación sirve para hablar con autoridad en reuniones de trabajo?",
    a: "Sí. Todo el sistema está orientado a situaciones reales: reuniones ejecutivas, presentaciones de proyectos, llamadas con clientes y defensa de propuestas.",
  },
  {
    q: "¿Aprenderé a responder ante críticas y preguntas incómodas?",
    a: "Sí. El Pilar 3 (Respuestas Inteligentes) y el Pilar 4 (Comunicación bajo Presión) trabajan exactamente cómo pausar, ordenar la mente y responder con firmeza ante interrupciones o cuestionamientos.",
  },
  {
    q: "¿Incluye ejercicios prácticos de voz?",
    a: "Sí. Incluye prácticas concretas de respiración, proyección, articulación, ritmo, pausas estratégicas e inflexión para entrenar la voz de forma progresiva.",
  },
  {
    q: "¿Puedo aplicar lo aprendido en conversaciones profesionales?",
    a: "Sí. Cada concepto se traduce en conductas aplicables de inmediato en reuniones uno a uno, presentaciones grupales, entrevistas y negociaciones.",
  },
  {
    q: "¿Cuánto tiempo necesito dedicar al entrenamiento?",
    a: "Con bloques prácticos breves de 10 a 15 minutos al día puedes incorporar progresivamente las técnicas en tu rutina laboral.",
  },
  {
    q: "¿Durante cuánto tiempo tendré acceso?",
    a: "El acceso al programa es inmediato y permanente tras confirmar tu compra, para que avances a tu ritmo y repases cada pilar cuando lo necesites.",
  },
  {
    q: "¿Cómo puedo acceder después de comprar?",
    a: "Una vez completado el pago en Hotmart, recibes automáticamente en tu correo los datos de acceso a la plataforma del curso.",
  },
  {
    q: "¿Qué medios de pago están disponibles?",
    a: "Hotmart acepta tarjeta de crédito, débito y métodos de pago locales habilitados según tu país, en una transacción única y segura.",
  },
  {
    q: "¿Cuál es la política de devolución?",
    a: "Cuentas con 7 días de garantía incondicional gestionada directamente a través de Hotmart. Si sientes que la formación no es para ti, puedes solicitar el reembolso total dentro de ese plazo.",
  },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    trackFunnelEvent("VISITA");
  }, []);

  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans selection:bg-amber-400 selection:text-black overflow-x-hidden">
      <ProductViewTracker
        itemId="sin-miedo-a-hablar"
        itemName="Sistema de Comunicación de Autoridad (Sin Miedo a Hablar)"
        price={29}
        category="Formación Principal"
      />

      {/* Header */}
      <header className="w-full border-b border-white/10 bg-[#050505]/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
            VÍCTOR <span className="text-amber-400">MARTÍNEZ</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 sm:gap-7 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Link href="/" className="text-white hover:text-amber-400 transition-colors">
              Inicio
            </Link>
            <a href="#sistema" className="hover:text-white transition-colors">
              Hablar con autoridad
            </a>
            <Link href="/libros" className="hover:text-amber-400 transition-colors">
              Libros
            </Link>
            <a href="#sobre-mi" className="hover:text-white transition-colors">
              Sobre mí
            </a>
            <a
              href="#oferta"
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-[11px] sm:text-xs uppercase tracking-wider transition-colors shrink-0"
            >
              ACCEDER A LA FORMACIÓN
            </a>
          </nav>
        </div>
      </header>

      {/* 1. PRIMERA PANTALLA: VENDE LA TRANSFORMACIÓN */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[1.08] text-white">
              CONVIÉRTETE EN UNA{" "}
              <span className="text-amber-400">VOZ IMPOSIBLE DE IGNORAR</span>
            </h1>

            <div className="space-y-4 text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              <p>
                Tus conocimientos, experiencia y capacidad profesional pueden llevarte muy lejos, pero si no sabes comunicar tus ideas con{" "}
                <strong className="text-white">autoridad, claridad y seguridad</strong>, estarás limitando las oportunidades que puedes conseguir.
              </p>
              <p>
                Aprende a hablar con firmeza, proyectar confianza, defender tus ideas y conseguir que los demás tomen en serio lo que tienes para decir.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <CtaButton
                href="#oferta"
                productId="sin-miedo-a-hablar"
                productName="Sistema de Comunicación de Autoridad"
                price={29}
                location="hero"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs sm:text-sm uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(251,191,36,0.3)]"
              >
                <span>QUIERO HABLAR CON AUTORIDAD</span>
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </CtaButton>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
                Deja de tener conocimientos que los demás no llegan a valorar. Aprende a comunicar el verdadero valor de lo que sabes.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden border-2 border-amber-400/50 bg-neutral-950 shadow-[0_20px_60px_rgba(0,0,0,0.9)]">
              <img
                src="/victor-martinez.png"
                alt="Víctor Martínez - Comunicación con Autoridad"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. SEGUNDA SECCIÓN: LO QUE ESTÁ PERDIENDO */}
      <section className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
            ¿CUÁNTO TE ESTÁ COSTANDO{" "}
            <span className="text-amber-400">NO SABER HABLAR CON AUTORIDAD?</span>
          </h2>

          <div className="space-y-4 text-slate-300 text-base sm:text-lg leading-relaxed">
            <p>
              Puedes tener experiencia, preparación y conocimientos superiores a los de muchas personas. Pero eso no garantiza que los demás reconozcan tu capacidad.
            </p>
            <p>
              Cuando hablas sin firmeza, dudas al expresar tus ideas o no sabes responder ante situaciones difíciles, puedes transmitir una imagen que no representa tu verdadero potencial.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {[
              "La credibilidad que proyectas en el trabajo.",
              "El respeto que recibes en reuniones.",
              "Tu capacidad para defender tus propuestas.",
              "La confianza que transmites ante clientes y superiores.",
              "Las oportunidades profesionales que consigues.",
              "Tu capacidad para influir en las decisiones.",
            ].map((item) => (
              <div
                key={item}
                className="p-4 rounded-2xl bg-[#050505] border border-amber-400/20 flex items-start gap-3"
              >
                <span className="material-symbols-outlined text-amber-400 text-xl shrink-0">
                  warning
                </span>
                <span className="text-sm sm:text-base text-slate-200">{item}</span>
              </div>
            ))}
          </div>

          <p className="text-lg sm:text-xl font-black text-amber-400 pt-2">
            Tu capacidad profesional merece una comunicación que esté a su altura.
          </p>
        </div>
      </section>

      {/* 3. TERCERA SECCIÓN: LA TRANSFORMACIÓN */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="max-w-3xl">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Tu nueva realidad profesional
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white mt-2">
              DESPUÉS DE DESARROLLAR TU COMUNICACIÓN,{" "}
              <span className="text-amber-400">PODRÁS...</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRANSFORMATIONS.map((card) => (
              <div
                key={card.title}
                className="p-6 rounded-3xl bg-[#0A0C10] border border-white/10 hover:border-amber-400/40 transition-colors space-y-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                  <span className="material-symbols-outlined text-2xl">{card.icon}</span>
                </div>
                <h3 className="text-lg font-black text-white">{card.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CUARTA SECCIÓN: EL SISTEMA DE 5 PILARES */}
      <section id="sistema" className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="max-w-3xl">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Sistema de Comunicación de Autoridad
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white mt-2">
              UN SISTEMA PARA DESARROLLAR UNA COMUNICACIÓN QUE{" "}
              <span className="text-amber-400">TRANSMITE AUTORIDAD</span>
            </h2>
          </div>

          <div className="space-y-6">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="p-6 sm:p-8 rounded-3xl bg-[#050505] border border-amber-400/25 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className="lg:col-span-4 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-400">
                    <span className="material-symbols-outlined text-lg">{pillar.icon}</span>
                    <span>{pillar.number}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="lg:col-span-4 space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                    Habilidades concretas
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-200">
                    {pillar.skills.map((skill) => (
                      <li key={skill} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-amber-400 text-base mt-0.5">
                          check_circle
                        </span>
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-4 p-4 rounded-2xl bg-amber-400/10 border border-amber-400/25">
                  <p className="text-[11px] font-black uppercase tracking-widest text-amber-400 mb-1">
                    Resultado profesional
                  </p>
                  <p className="text-sm font-semibold text-white leading-relaxed">
                    {pillar.outcome}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECCIÓN LIBROS: HERRAMIENTAS PRÁCTICAS (ESCALERA DE PRODUCTOS) */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Biblioteca Práctica
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              PROFUNDIZA EN TU COMUNICACIÓN CON{" "}
              <span className="text-amber-400">HERRAMIENTAS PRÁCTICAS</span>
            </h2>
            <p className="text-slate-300 text-base leading-relaxed">
              Desarrollar una comunicación de autoridad también comienza por aprender a pensar, responder y expresarte estratégicamente.
            </p>
            <p className="text-slate-300 text-base leading-relaxed">
              Descubre mis libros y manuales prácticos para desarrollar habilidades específicas que puedes aplicar inmediatamente en tus conversaciones profesionales.
            </p>
          </div>

          <div className="p-6 sm:p-10 rounded-3xl bg-[#0A0C10] border border-amber-400/35 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex justify-center">
              <div className="w-full max-w-[220px] aspect-[4/5] rounded-2xl overflow-hidden border border-amber-400/40 bg-black shadow-2xl">
                <img
                  src="/libro-protocolo-respuestas-inteligentes.jpg"
                  alt="Protocolo de Respuestas Inteligentes"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-8 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-400 text-[11px] font-black uppercase tracking-widest">
                Producto digital de entrada
              </span>
              <h3 className="text-2xl sm:text-3xl font-black uppercase text-white">
                PROTOCOLO DE RESPUESTAS INTELIGENTES
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Aprende a responder ante situaciones incómodas, críticas, provocaciones y conversaciones difíciles.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                <span className="text-3xl font-black text-amber-400">USD 9,99</span>
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href="/protocolo-de-respuestas-inteligentes"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-widest transition-colors"
                  >
                    <span>DESCUBRIR EL LIBRO</span>
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </Link>
                  <Link
                    href="/libros"
                    className="text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-amber-400 transition-colors"
                  >
                    Ver todos los libros →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. QUINTA SECCIÓN: FORMACIÓN EN VÍDEO */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Por qué este método es diferente
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase text-white">
              «No necesitas convertirte en otra persona. Necesitas aprender a comunicar el valor de la persona que ya eres.»
            </h2>
          </div>

          <div className="rounded-3xl border border-amber-400/30 bg-[#0A0C10] p-6 sm:p-10 shadow-2xl space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-400 text-[11px] font-black uppercase tracking-widest">
              <span className="material-symbols-outlined text-sm">videocam</span>
              Presentación del método
            </span>
            <h3 className="text-lg sm:text-2xl font-black text-white">
              Qué ocurre cuando tu comunicación está a la altura de tu experiencia
            </h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              En el entrenamiento verás situaciones reales de reuniones, presentaciones, conversaciones difíciles y respuestas ante críticas, paso a paso y sin teoría vacía.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Por qué tener conocimientos no garantiza que los demás reconozcan tu capacidad.",
              "Qué errores de comunicación hacen que profesionales competentes pierdan autoridad.",
              "Cómo aplicar la voz, la pausa y la estructura en reuniones, presentaciones y críticas.",
              "Por qué la formación trabaja conductas reales y no teoría académica aislada.",
            ].map((point) => (
              <div
                key={point}
                className="p-4 rounded-2xl bg-[#0A0C10] border border-white/10 flex items-start gap-3 text-sm text-slate-200"
              >
                <span className="material-symbols-outlined text-amber-400 text-lg shrink-0">
                  play_circle
                </span>
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SEXTA SECCIÓN: FORMACIÓN PROFESIONAL PRÁCTICA */}
      <section className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white max-w-3xl">
            HERRAMIENTAS DE COMUNICACIÓN PARA{" "}
            <span className="text-amber-400">TRANSFORMAR TU REALIDAD PROFESIONAL</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-[#050505] border border-white/10 space-y-3">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Fundamentos científicos
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Comprende los mecanismos psicológicos, conductuales y vocales que explican por qué determinadas formas de hablar generan credibilidad y respeto.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-[#050505] border border-white/10 space-y-3">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Aplicación práctica
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cada concepto se convierte en una conducta concreta que puedes aplicar en conversaciones difíciles, reuniones de trabajo y presentaciones.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-[#050505] border border-white/10 space-y-3">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Entrenamiento progresivo
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Avanzas desde el dominio de tu voz y tu presencia hasta la capacidad de responder con serenidad, argumentar e influir en decisiones.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SÉPTIMA SECCIÓN: APLICACIÓN EN SITUACIONES REALES (SIN TESTIMONIOS INVENTADOS) */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              PROFESIONALES QUE YA ESTÁN{" "}
              <span className="text-amber-400">TRANSFORMANDO SU COMUNICACIÓN</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Escenarios concretos donde los participantes entrenan y aplican el sistema en su vida laboral cotidiana:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                context: "Reuniones ejecutivas",
                before: "Antes: quedarse callado o dudar al intervenir frente a directivos.",
                change: "Aplicación: pausa inicial, postura firme y exposición directa en 60 segundos.",
              },
              {
                context: "Presentaciones y clientes",
                before: "Antes: hablar acelerado y perder fuerza al defender el valor del trabajo.",
                change: "Aplicación: ritmo controlado, inflexión firme y argumentos ordenados.",
              },
              {
                context: "Críticas y objeciones",
                before: "Antes: bloqueo mental o respuestas defensivas bajo presión.",
                change: "Aplicación: manejo sereno del silencio y respuestas estructuradas con criterio.",
              },
            ].map((item) => (
              <div
                key={item.context}
                className="p-6 rounded-3xl bg-[#0A0C10] border border-white/10 space-y-3"
              >
                <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                  {item.context}
                </span>
                <p className="text-sm text-slate-400">{item.before}</p>
                <p className="text-sm text-white font-semibold">{item.change}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. OCTAVA SECCIÓN: AUTORIDAD COMO FORMADOR */}
      <section id="sobre-mi" className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-4xl mx-auto space-y-5">
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
            ¿QUIÉN TE VA A <span className="text-amber-400">ENSEÑAR?</span>
          </h2>
          <div className="space-y-4 text-slate-300 text-base leading-relaxed">
            <p>
              Soy <strong className="text-white">Víctor Martínez</strong> y me dedico a estudiar y enseñar las habilidades que permiten comunicarnos con claridad, seguridad y autoridad.
            </p>
            <p>
              Mi trabajo integra técnicas de oratoria, entrenamiento vocal, comunicación asertiva, psicología del comportamiento y persuasión, respaldado por más de 20 años de experiencia docente formando profesionales y líderes.
            </p>
            <p>
              Mi objetivo es ayudarte a desarrollar una comunicación que esté a la altura de tus conocimientos, tu experiencia y tus aspiraciones profesionales.
            </p>
            <p className="text-white font-semibold">
              Quiero que aprendas a expresar tus ideas con firmeza, responder con inteligencia y conseguir que tu capacidad sea reconocida por los demás.
            </p>
          </div>
        </div>
      </section>

      {/* 9. NOVENA SECCIÓN: EMPAQUETADO DE LA OFERTA */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              SISTEMA DE COMUNICACIÓN DE AUTORIDAD
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              TODO LO QUE NECESITAS PARA DESARROLLAR TU{" "}
              <span className="text-amber-400">COMUNICACIÓN DE AUTORIDAD</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-[#0A0C10] border border-amber-400/30 space-y-4">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Formación principal
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li>• Los cinco pilares completos de entrenamiento.</li>
                <li>• Clases en vídeo paso a paso.</li>
                <li>• Ejercicios prácticos de voz y presencia.</li>
                <li>• Aplicaciones directas a situaciones profesionales.</li>
              </ul>
            </div>

            <div className="p-6 rounded-3xl bg-[#0A0C10] border border-amber-400/30 space-y-4">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Materiales complementarios
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li>• Guías de ejercicios vocales.</li>
                <li>• Estructuras para respuestas inteligentes.</li>
                <li>• Recursos de comunicación asertiva bajo presión.</li>
                <li>• Marcos prácticos para ordenar argumentos.</li>
              </ul>
            </div>

            <div className="p-6 rounded-3xl bg-[#0A0C10] border border-amber-400/30 space-y-4">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Entrenamiento adicional
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li>• Casos prácticos en reuniones y presentaciones.</li>
                <li>• Protocolos para objeciones y preguntas difíciles.</li>
                <li>• Acceso inmediato y permanente desde cualquier dispositivo.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 10. DÉCIMA SECCIÓN: PRECIO Y LLAMADA A LA ACCIÓN */}
      <section id="oferta" className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-3xl mx-auto p-8 sm:p-12 rounded-3xl bg-[#050505] border-2 border-amber-400 shadow-[0_0_50px_rgba(251,191,36,0.15)] text-center space-y-6">
          <span className="text-xs font-black uppercase tracking-widest text-amber-400">
            Sin Miedo a Hablar · Sistema de Comunicación de Autoridad
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase text-white">
            TU COMUNICACIÓN PUEDE ABRIRTE NUEVAS OPORTUNIDADES
          </h2>

          <div className="py-4 border-y border-white/10 space-y-2">
            <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">
              Inversión única · Acceso inmediato
            </p>
            <p className="text-5xl sm:text-6xl font-black text-amber-400">
              USD 29
            </p>
            <p className="text-xs text-slate-300">
              Pago único con tarjeta o medios locales vía Hotmart · Sin suscripciones · Garantía de devolución de 7 días
            </p>
          </div>

          <CtaButton
            href={CHECKOUT_URL}
            productId="sin-miedo-a-hablar"
            productName="Sistema de Comunicación de Autoridad"
            price={29}
            location="pricing"
            className="w-full inline-flex items-center justify-center gap-3 px-8 py-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs sm:text-sm uppercase tracking-widest transition-all"
          >
            <span>QUIERO DESARROLLAR MI COMUNICACIÓN DE AUTORIDAD</span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </CtaButton>

          <p className="text-xs sm:text-sm text-slate-400">
            Accede a la formación, comienza a practicar y desarrolla progresivamente tus habilidades comunicativas.
          </p>
        </div>
      </section>

      {/* 11. UNDÉCIMA SECCIÓN: PREGUNTAS FRECUENTES */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-4xl mx-auto space-y-10">
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white text-center">
            TODO LO QUE NECESITAS SABER{" "}
            <span className="text-amber-400">ANTES DE COMENZAR</span>
          </h2>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-[#0A0C10] border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-white hover:text-amber-400 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="material-symbols-outlined text-amber-400 shrink-0">
                      {isOpen ? "expand_less" : "expand_more"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-300 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. DUODÉCIMA SECCIÓN: CIERRE EMOCIONAL Y ÚLTIMO BOTÓN */}
      <section className="border-t border-white/10 bg-[#0A0C10] py-24 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-tight">
            TUS IDEAS MERECEN SER ESCUCHADAS.{" "}
            <span className="text-amber-400">TU VOZ DEBE ESTAR A LA ALTURA.</span>
          </h2>

          <div className="space-y-3 text-slate-300 text-base sm:text-lg leading-relaxed">
            <p>
              No permitas que la inseguridad, la falta de claridad o la dificultad para responder limiten la manera en que los demás perciben tu capacidad.
            </p>
            <p>
              Desarrolla una comunicación firme, clara y estratégica. Aprende a expresar lo que sabes, defender tus ideas y participar con seguridad en las conversaciones que pueden marcar tu futuro profesional.
            </p>
          </div>

          <div className="pt-4">
            <CtaButton
              href="#oferta"
              productId="sin-miedo-a-hablar"
              productName="Sistema de Comunicación de Autoridad"
              price={29}
              location="mid_page"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs sm:text-sm uppercase tracking-widest transition-all"
            >
              <span>QUIERO HABLAR CON AUTORIDAD</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </CtaButton>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Víctor Martínez Pro · Hablar con Autoridad. Todos los derechos reservados.
      </footer>
    </main>
  );
}
