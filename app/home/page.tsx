"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import CtaButton from "@/components/CtaButton";
import ProductViewTracker from "@/components/ProductViewTracker";
import { trackFunnelEvent } from "@/lib/events/logEvent";

const LOSS_DIMENSIONS = [
  {
    dimension: "Reputación profesional",
    consequence: "No transmites todo tu conocimiento y experiencia.",
  },
  {
    dimension: "Relaciones laborales",
    consequence: "Tus ideas no reciben la consideración que merecen.",
  },
  {
    dimension: "Oportunidades",
    consequence: "Puedes perder ocasiones de presentar, negociar o defender propuestas.",
  },
];

const TRANSFORMATIONS = [
  {
    number: "01",
    context: "Reuniones directivas",
    title: "Hablar con seguridad y autoridad",
    description:
      "Expresar tus ideas sin titubeos innecesarios y transmitir convicción desde la primera frase.",
  },
  {
    number: "02",
    context: "Exposición de propuestas",
    title: "Conseguir que tus ideas sean escuchadas",
    description:
      "Comunicar propuestas con claridad y lograr que los demás comprendan su verdadero valor.",
  },
  {
    number: "03",
    context: "Preguntas incómodas y críticas",
    title: "Responder ante situaciones difíciles",
    description:
      "Manejar críticas, interrupciones y provocaciones sin perder la calma ni el control.",
  },
  {
    number: "04",
    context: "Presencia en sala o cámara",
    title: "Proyectar presencia profesional",
    description:
      "Utilizar la voz, la mirada y el lenguaje corporal para transmitir seguridad antes y mientras hablas.",
  },
  {
    number: "05",
    context: "Negociaciones y acuerdos",
    title: "Influir en conversaciones importantes",
    description:
      "Argumentar, persuadir y defender tus posiciones con criterio ante clientes, colegas y directivos.",
  },
];

const PILLARS = [
  {
    number: "PILAR 1",
    title: "VOZ DE AUTORIDAD",
    subtitle: "Cómo suenas",
    icon: "graphic_eq",
    description:
      "Domina los fundamentos vocales que transmiten seguridad: respiración, resonancia, proyección, articulación, ritmo, pausas y entonación.",
    skills: [
      "Respiración y soporte diafragmático",
      "Resonancia, proyección y articulación",
      "Control de ritmo, pausas e inflexión final",
    ],
    outcome: "Que tu voz transmita firmeza y confianza desde el primer segundo.",
    demoTitle: "Demostración práctica",
    demoText:
      "Antes vs. después de una intervención vocal: pasar de hablar acelerado sin pausas a iniciar con una pausa de 2 segundos y cerrar cada idea con entonación descendente firme.",
  },
  {
    number: "PILAR 2",
    title: "PRESENCIA Y LENGUAJE CORPORAL",
    subtitle: "Cómo te perciben",
    icon: "accessibility_new",
    description:
      "Aprende a utilizar la mirada, la postura, los gestos y los movimientos para acompañar tu mensaje.",
    skills: [
      "Postura estable antes de hablar",
      "Contacto visual sostenido con la audiencia",
      "Gestualidad intencional sin movimientos nerviosos",
    ],
    outcome: "Proyectar seguridad antes y mientras hablas.",
    demoTitle: "Demostración práctica",
    demoText:
      "Ejemplo de postura y contacto visual: apoyar ambos pies antes de intervenir, sostener la mirada 2 segundos al interlocutor clave y acompañar la idea central con un gesto abierto.",
  },
  {
    number: "PILAR 3",
    title: "RESPUESTAS INTELIGENTES",
    subtitle: "Cómo respondes",
    icon: "psychology",
    description:
      "Aprende a responder ante críticas, interrupciones, preguntas incómodas, desacuerdos y provocaciones sin perder el control.",
    skills: [
      "Pausa estratégica de 3 segundos antes de responder",
      "Estructuras rápidas de respuesta clara",
      "Neutralización de provocaciones y ataques sutiles",
    ],
    outcome: "No quedarte sin palabras cuando más necesitas responder.",
    demoTitle: "Demostración práctica",
    demoText:
      "Una crítica y dos formas de responder: evitar la reacción defensiva inmediata («eso no es así») y usar pausa + reencuadre («es un punto válido; veamos los datos que respaldan la propuesta»).",
  },
  {
    number: "PILAR 4",
    title: "COMUNICACIÓN BAJO PRESIÓN",
    subtitle: "Cómo reaccionas",
    icon: "bolt",
    description:
      "Desarrolla claridad mental, control emocional y capacidad para expresar tus ideas en situaciones exigentes.",
    skills: [
      "Regulación fisiológica ante nerviosismo",
      "Orden mental en intervenciones improvisadas",
      "Sostener el silencio sin apresurarte",
    ],
    outcome: "Mantener la firmeza cuando la conversación se vuelve difícil.",
    demoTitle: "Demostración práctica",
    demoText:
      "Cómo estructurar una respuesta improvisada en 3 pasos cuando te piden opinión sin aviso: Idea central → Razón principal → Cierre concreto.",
  },
  {
    number: "PILAR 5",
    title: "INFLUENCIA Y PERSUASIÓN",
    subtitle: "Cómo consigues impacto",
    icon: "trending_up",
    description:
      "Aprende a estructurar argumentos, formular preguntas estratégicas, generar confianza y defender propuestas.",
    skills: [
      "Arquitectura persuasiva de propuestas",
      "Preguntas estratégicas de diagnóstico",
      "Defensa firme de criterios y valor",
    ],
    outcome: "Conseguir que tus ideas tengan mayor capacidad de influencia.",
    demoTitle: "Demostración práctica",
    demoText:
      "Cómo defender una propuesta ante una objeción de presupuesto: en lugar de bajar el valor, contrastar el coste de no resolver el problema frente al retorno de la solución.",
  },
];

const LIBRARY_RESOURCES = [
  {
    pillar: "Relacionado con Pilar 3 · Respuestas inteligentes",
    title: "Protocolo de Respuestas Inteligentes",
    description:
      "Aprende a responder ante situaciones incómodas, críticas, provocaciones y conversaciones difíciles.",
    price: "USD 9,99",
    href: "/protocolo-de-respuestas-inteligentes",
    cover: "/libro-protocolo-respuestas-inteligentes.jpg",
    cta: "DESCUBRIR EL LIBRO",
  },
  {
    pillar: "Relacionado con Pilar 5 · Influencia y persuasión",
    title: "Negociación y Persuasión: Influencia y Cierre de Ventas",
    description:
      "Psicología de compra, autoridad comercial y prueba social para defender propuestas sin presión.",
    price: "USD 4,99",
    href: "/negociacion-y-persuasion",
    cover: "/nego-persuasion-3d.jpg",
    cta: "DESCUBRIR EL LIBRO",
  },
];

const SYLLABUS = [
  {
    module: "Módulo 1",
    title: "Fundamentos de la voz de autoridad",
    detail: "Respiración, resonancia, proyección, articulación, ritmo, pausas y entonación aplicados.",
  },
  {
    module: "Módulo 2",
    title: "Presencia y lenguaje corporal",
    detail: "Postura, contacto visual y gestualidad coherente en sala y cámara.",
  },
  {
    module: "Módulo 3",
    title: "Respuestas inteligentes",
    detail: "Estructuras para contestar con calma ante críticas, interrupciones y preguntas incómodas.",
  },
  {
    module: "Módulo 4",
    title: "Comunicación bajo presión",
    detail: "Regulación emocional y orden mental para intervenir sin bloquearte.",
  },
  {
    module: "Módulo 5",
    title: "Influencia y persuasión",
    detail: "Argumentación sólida, preguntas estratégicas y defensa de propuestas.",
  },
];

const FAQS = [
  {
    q: "¿Necesito experiencia previa en oratoria?",
    a: "No. La formación comienza con fundamentos de comunicación y avanza hacia situaciones profesionales más exigentes.",
  },
  {
    q: "¿Sirve para hablar con autoridad en reuniones de trabajo?",
    a: "Sí. Uno de sus objetivos es ayudarte a expresar ideas con claridad, intervenir con seguridad y defender propuestas en reuniones profesionales.",
  },
  {
    q: "¿Aprenderé a responder ante críticas y preguntas incómodas?",
    a: "Sí. El programa incluye estructuras de respuesta y herramientas para afrontar críticas, interrupciones, desacuerdos y preguntas difíciles.",
  },
  {
    q: "¿Incluye ejercicios prácticos de voz?",
    a: "Sí. El pilar de Voz de Autoridad trabaja respiración, resonancia, proyección, articulación, ritmo y entonación mediante los ejercicios incluidos en la formación.",
  },
  {
    q: "¿Puedo aplicar lo aprendido en conversaciones profesionales?",
    a: "Sí. Los conceptos están orientados a situaciones como reuniones, presentaciones, conversaciones difíciles y exposición de propuestas.",
  },
  {
    q: "¿Cuánto tiempo necesito dedicar al entrenamiento?",
    a: "Puedes avanzar a tu propio ritmo. La dedicación dependerá de las clases y los ejercicios que realices.",
  },
  {
    q: "¿Durante cuánto tiempo tendré acceso?",
    a: "Tienes acceso continuo al contenido del curso dentro de la plataforma Hotmart según las condiciones vigentes indicadas en la página de pago.",
  },
  {
    q: "¿Cómo puedo acceder después de comprar?",
    a: "Una vez confirmado el pago, recibirás las instrucciones de acceso a través de Hotmart.",
  },
  {
    q: "¿Qué medios de pago están disponibles?",
    a: "Los medios de pago disponibles se muestran durante el proceso de compra, según el país.",
  },
  {
    q: "¿Cuál es la política de devolución?",
    a: "La formación ofrece una garantía de devolución de siete días, conforme a las condiciones indicadas en la página de pago.",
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
        itemId="hablar-con-autoridad"
        itemName="HABLAR CON AUTORIDAD — Sistema de Comunicación Profesional"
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
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider transition-colors shrink-0"
            >
              ACCEDER A LA FORMACIÓN
            </a>
          </nav>
        </div>
      </header>

      {/* 1. HERO: CONVIÉRTETE EN UNA VOZ IMPOSIBLE DE IGNORAR */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block text-xs font-black uppercase tracking-widest text-amber-400">
              Comunicación de Autoridad
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[1.08] text-white">
              CONVIÉRTETE EN UNA{" "}
              <span className="text-amber-400">VOZ IMPOSIBLE DE IGNORAR</span>
            </h1>

            <div className="space-y-4 text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              <p>
                Tus conocimientos y experiencia tienen valor. Pero si no sabes comunicarlos con{" "}
                <strong className="text-white">autoridad</strong>, los demás pueden no llegar a reconocerlos.
              </p>
              <p>
                Aprende a expresar tus ideas con firmeza, proyectar seguridad, defender tus propuestas y conseguir que tu capacidad profesional sea reconocida.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <CtaButton
                href="#oferta"
                productId="hablar-con-autoridad"
                productName="HABLAR CON AUTORIDAD — Sistema de Comunicación Profesional"
                price={29}
                location="hero"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-base uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(251,191,36,0.3)]"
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

      {/* 2. PROBLEMA: 3 DIMENSIONES */}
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {LOSS_DIMENSIONS.map((item) => (
              <div
                key={item.dimension}
                className="p-6 rounded-2xl bg-[#050505] border border-amber-400/25 space-y-2"
              >
                <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                  {item.dimension}
                </span>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {item.consequence}
                </p>
              </div>
            ))}
          </div>

          <p className="text-lg sm:text-xl font-black text-amber-400 pt-2">
            Tu capacidad profesional merece una comunicación que esté a su altura.
          </p>
        </div>
      </section>

      {/* 3. TRANSFORMACIÓN */}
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
                className="p-6 rounded-3xl bg-[#0A0C10] border border-white/10 hover:border-amber-400/40 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest">
                  <span className="text-amber-400">{card.context}</span>
                  <span className="text-slate-500">{card.number}</span>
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

      {/* 4. MÉTODO: LOS 5 PILARES + DEMOSTRACIÓN PRÁCTICA */}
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
                className="p-6 sm:p-8 rounded-3xl bg-[#050505] border border-amber-400/25 space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-400">
                      <span className="material-symbols-outlined text-lg">{pillar.icon}</span>
                      <span>
                        {pillar.number} · {pillar.subtitle}
                      </span>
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

                  <div className="lg:col-span-3 p-4 rounded-2xl bg-amber-400/10 border border-amber-400/25">
                    <p className="text-[11px] font-black uppercase tracking-widest text-amber-400 mb-1">
                      Resultado profesional
                    </p>
                    <p className="text-sm font-semibold text-white leading-relaxed">
                      {pillar.outcome}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                  <p className="text-[11px] font-black uppercase tracking-widest text-amber-400 mb-1">
                    {pillar.demoTitle}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {pillar.demoText}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BIBLIOTECA DE LIBROS ASOCIADA A LOS PILARES */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Biblioteca Práctica · Escalera de Habilidades
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              PROFUNDIZA EN TU COMUNICACIÓN CON{" "}
              <span className="text-amber-400">HERRAMIENTAS PRÁCTICAS</span>
            </h2>
            <p className="text-slate-300 text-base leading-relaxed">
              Cada libro y manual de esta biblioteca profundiza en un pilar concreto del sistema para que puedas aplicarlo inmediatamente en tus conversaciones profesionales.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {LIBRARY_RESOURCES.map((book) => (
              <div
                key={book.href}
                className="p-6 sm:p-8 rounded-3xl bg-[#0A0C10] border border-amber-400/30 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center"
              >
                <div className="sm:col-span-4 flex justify-center">
                  <div className="w-full max-w-[160px] aspect-[4/5] rounded-2xl overflow-hidden border border-amber-400/40 bg-black">
                    <img
                      src={book.cover}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="sm:col-span-8 space-y-3">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 block">
                    {book.pillar}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black uppercase text-white">
                    {book.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {book.description}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <span className="text-2xl font-black text-amber-400">
                      {book.price}
                    </span>
                    <Link
                      href={book.href}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-sm uppercase tracking-wider transition-colors"
                    >
                      <span>{book.cta}</span>
                      <span className="material-symbols-outlined text-base">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/libros"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400 hover:text-amber-300"
            >
              <span>Ver biblioteca completa y próximos manuales en /libros</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. DIFERENCIACIÓN: POR QUÉ ESTE MÉTODO */}
      <section className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              «No necesitas convertirte en otra persona. Necesitas aprender a comunicar el valor de la persona que ya eres.»
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              HERRAMIENTAS DE COMUNICACIÓN PARA{" "}
              <span className="text-amber-400">TRANSFORMAR TU REALIDAD PROFESIONAL</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-[#050505] border border-white/10 space-y-3">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Fundamentos científicos
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Explica los mecanismos psicológicos, conductuales y comunicativos que permiten comprender por qué determinadas técnicas generan credibilidad.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-[#050505] border border-white/10 space-y-3">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Aplicación práctica
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cada concepto se convierte en una conducta concreta que puedes practicar en conversaciones, reuniones y presentaciones.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-[#050505] border border-white/10 space-y-3">
              <h3 className="text-lg font-black text-amber-400 uppercase">
                Entrenamiento progresivo
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Avanzas desde el dominio de tu voz y tu presencia hasta la capacidad de responder, argumentar e influir con criterio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. APLICACIÓN EN SITUACIONES PROFESIONALES REALES (ALTERNATIVA A HONESTA) */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              APLICA EL SISTEMA EN{" "}
              <span className="text-amber-400">SITUACIONES PROFESIONALES REALES</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Escenarios concretos donde el entrenamiento se traduce en conductas comunicativas claras:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                context: "Reuniones ejecutivas",
                before: "Dificultad para intervenir o sostener la atención ante directivos.",
                change: "Pausa inicial, postura firme y exposición directa de tu postura.",
              },
              {
                context: "Presentaciones y clientes",
                before: "Ritmo acelerado que diluye el valor de la propuesta.",
                change: "Ritmo controlado, inflexión firme y argumentos ordenados.",
              },
              {
                context: "Críticas y objeciones",
                before: "Bloqueo momentáneo o respuestas defensivas bajo presión.",
                change: "Manejo sereno del silencio y respuestas estructuradas con criterio.",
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

      {/* 8. AUTOR: ¿QUIÉN ESTÁ DETRÁS DE ESTE MÉTODO? */}
      <section id="sobre-mi" className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
            ¿QUIÉN ESTÁ DETRÁS DE{" "}
            <span className="text-amber-400">ESTE MÉTODO?</span>
          </h2>
          <div className="flow-root text-slate-300 text-base leading-relaxed space-y-4">
            <div className="w-56 sm:w-64 aspect-square rounded-3xl overflow-hidden border-2 border-amber-400/50 bg-black shadow-2xl mx-auto mb-6 sm:float-left sm:mx-0 sm:mr-8 sm:mb-4">
              <img
                src="/victor-martinez.png"
                alt="Víctor Martínez - Comunicación de Autoridad"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <p>
              Soy <strong className="text-white">Víctor Martínez</strong>, docente con más de 20 años de experiencia en la enseñanza de Lengua y Comunicación.
            </p>
            <p>
              A lo largo de mi trayectoria he trabajado en el desarrollo de habilidades relacionadas con la expresión oral, la claridad del discurso y la capacidad de comunicar ideas.
            </p>
            <p>
              Mi trabajo integra oratoria, entrenamiento vocal, comunicación asertiva, psicología del comportamiento y persuasión.
            </p>
            <p>
              A través de <strong className="text-white">Víctor Martínez | Comunicación de Autoridad</strong>, desarrollo herramientas prácticas para ayudar a profesionales y personas que desean expresar sus ideas con mayor seguridad, responder inteligentemente ante situaciones difíciles y proyectar autoridad al comunicarse.
            </p>
            <p className="text-white font-semibold">
              Mi objetivo es que aprendas a comunicar el valor de lo que sabes y a defender tus ideas con criterio, claridad y firmeza.
            </p>
          </div>
        </div>
      </section>

      {/* 9. TEMARIO Y CONTENIDO DETALLADO DE LA FORMACIÓN */}
      <section className="border-t border-white/10 py-20 px-6">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              HABLAR CON AUTORIDAD — Sistema de Comunicación Profesional
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              TODO LO QUE INCLUYE{" "}
              <span className="text-amber-400">TU FORMACIÓN</span>
            </h2>
            <p className="text-sm text-slate-300">
              Clases audiovisuales paso a paso · Avance a tu propio ritmo · Ejercicios prácticos y materiales descargables
            </p>
          </div>

          <div className="space-y-3">
            {SYLLABUS.map((item) => (
              <div
                key={item.module}
                className="p-5 rounded-2xl bg-[#0A0C10] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                    {item.module}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm text-slate-300 sm:max-w-md">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. OFERTA PRINCIPAL */}
      <section id="oferta" className="border-t border-white/10 bg-[#0A0C10] py-20 px-6">
        <div className="max-w-3xl mx-auto p-8 sm:p-12 rounded-3xl bg-[#050505] border-2 border-amber-400 shadow-[0_0_50px_rgba(251,191,36,0.15)] text-center space-y-6">
          <span className="text-xs font-black uppercase tracking-widest text-amber-400">
            HABLAR CON AUTORIDAD · Sistema de Comunicación Profesional
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase text-white">
            TU COMUNICACIÓN PUEDE ABRIRTE NUEVAS OPORTUNIDADES
          </h2>

          <div className="text-left max-w-md mx-auto space-y-2.5 text-sm text-slate-200 bg-white/[0.03] border border-white/10 p-5 rounded-2xl">
            <p className="text-xs font-black uppercase tracking-widest text-amber-400 mb-2">
              Tu sistema de entrenamiento incluye:
            </p>
            <p>• Los cinco pilares de comunicación de autoridad.</p>
            <p>• Clases audiovisuales paso a paso.</p>
            <p>• Ejercicios prácticos de voz y presencia.</p>
            <p>• Protocolos para responder ante situaciones difíciles.</p>
            <p>• Materiales complementarios descargables.</p>
          </div>

          <div className="py-4 border-y border-white/10 space-y-2">
            <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">
              Pago único
            </p>
            <p className="text-5xl sm:text-6xl font-black text-amber-400">
              USD 29
            </p>
            <p className="text-xs text-slate-300">
              Acceso inmediato · Sin suscripciones · Garantía de 7 días, según las condiciones aplicables
            </p>
          </div>

          <Link
            href="/sin_miedo_a_hablar"
            className="w-full inline-flex items-center justify-center gap-3 px-8 py-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-base uppercase tracking-wider transition-all"
          >
            <span>QUIERO HABLAR CON AUTORIDAD</span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </Link>

          <p className="text-xs sm:text-sm text-slate-400">
            Accede a la formación, comienza a practicar y desarrolla progresivamente tus habilidades comunicativas.
          </p>
        </div>
      </section>

      {/* 11. PREGUNTAS FRECUENTES */}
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

      {/* 12. CIERRE EMOCIONAL */}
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
              productId="hablar-con-autoridad"
              productName="HABLAR CON AUTORIDAD — Sistema de Comunicación Profesional"
              price={29}
              location="mid_page"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-base uppercase tracking-wider transition-all"
            >
              <span>QUIERO HABLAR CON AUTORIDAD</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </CtaButton>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/terminos" className="hover:text-white transition-colors">Términos de Servicio</Link>
          <Link href="/privacidad" className="hover:text-white transition-colors">Aviso de Privacidad</Link>
          <Link href="/reembolsos" className="hover:text-white transition-colors">Política de Reembolsos</Link>
        </div>
        <p>© {new Date().getFullYear()} Víctor Martínez · Comunicación de Autoridad. Todos los derechos reservados.</p>
      </footer>
    </main>
  );
}
