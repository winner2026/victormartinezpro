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
  Zap,
  RefreshCw,
  Users,
  Award,
  Play,
  Smartphone,
  BookOpen,
} from "lucide-react";
import ProductViewTracker from "@/components/ProductViewTracker";
import CtaButton from "@/components/CtaButton";

const CHECKOUT_URL = "https://pay.hotmart.com/T84779417W";
const PRODUCT_ID = "negociacion-persuasion";
const PRODUCT_NAME =
  "Negociación y Persuasión: Cómo Influenciar y Convencer para Alcanzar el Éxito";
const PRODUCT_PRICE = 4.99;
const PRODUCT_CATEGORY = "Libro Digital";

const PAIN_SITUATIONS = [
  {
    title: "Explicas todo tu producto con entusiasmo, pero el cliente dice «lo voy a pensar»",
    description:
      "Sientes que tu oferta es buena, pero no logras activar el interés suficiente para que la otra persona tome una decisión en el momento.",
  },
  {
    title: "Terminas compitiendo por precio porque no logras transmitir autoridad",
    description:
      "Cuando el cliente no percibe tu reputación ni la credibilidad de tu negocio, la conversación se reduce a pedir descuentos.",
  },
  {
    title: "Insistir de más genera rechazo en lugar de confianza",
    description:
      "Empujar la venta de forma directa pone a la defensiva al comprador y cierra la puerta a una conversación genuina.",
  },
  {
    title: "Tienes clientes satisfechos, pero no sabes usar esa prueba social para vender más",
    description:
      "Dejas pasar el peso real de los testimonios, reseñas y casos de éxito para convencer a nuevos compradores que aún dudan.",
  },
];

const LOSS_COSTS = [
  {
    label: "Ventas que se enfrían",
    text: "Cada conversación donde no despiertas interés ni urgencia real termina en silencios incómodos o seguimientos interminables.",
  },
  {
    label: "Desgaste comercial",
    text: "Dedicas tiempo y energía a prospectos que nunca deciden comprar porque tu presentación no activa los disparadores correctos.",
  },
  {
    label: "Falta de diferenciación",
    text: "Sin una autoridad clara en tu industria, el cliente te compara con cualquiera y elige la opción más barata.",
  },
  {
    label: "Potencial desaprovechado",
    text: "Tener un buen producto o servicio no basta si no dominas cómo influir en la decisión de compra de forma ética y estratégica.",
  },
];

const BEFORE_AFTER = {
  before: [
    "Presentas características esperando que el cliente se convenza solo.",
    "Sientes que presionar aleja al comprador, pero no sabes cómo guiarlo.",
    "Dependes de bajar precios para cerrar una venta difícil.",
    "No aprovechas la prueba social ni tu autoridad como experto.",
  ],
  after: [
    "Activas los 6 disparadores de ventas para captar atención e interés real.",
    "Aplicas psicología inversa para presentar tu oferta sin generar rechazo.",
    "Usas testimonios, reseñas y casos de éxito para generar confianza inmediata.",
    "Comunicas desde la autoridad y guías al cliente hacia la compra.",
  ],
};

const CHAPTER_SYSTEM = [
  {
    chapter: "Capítulo 01",
    icon: Zap,
    title: "Los 6 Potentes Disparadores de Ventas",
    description:
      "Herramientas concretas para persuadir con eficacia: cómo captar la atención desde el primer contacto, despertar interés genuino y guiar al cliente hacia la decisión de compra.",
  },
  {
    chapter: "Capítulo 02",
    icon: RefreshCw,
    title: "El Poder de la Psicología Inversa",
    description:
      "Cómo presentar tus productos o servicios de manera atractiva para provocar una respuesta positiva en la mente del cliente, evitando la fricción de la venta agresiva.",
  },
  {
    chapter: "Capítulo 03",
    icon: Users,
    title: "El Mundo de la Prueba Social",
    description:
      "Cómo estructurar y utilizar testimonios, reseñas y casos de éxito para construir confianza y credibilidad real en tu marca frente a nuevos compradores.",
  },
  {
    chapter: "Capítulo 04",
    icon: Award,
    title: "Conviértete en Autoridad en tu Negocio",
    description:
      "Cómo construir tu reputación como experto en tu industria y aprovechar esa autoridad para influir en las decisiones de compra sin tener que perseguir clientes.",
  },
  {
    chapter: "Capítulo 05",
    icon: Play,
    title: "Estrategias en Acción",
    description:
      "Consejos prácticos y ejemplos reales para llevar lo aprendido a tus conversaciones, presentaciones y procesos de venta de forma inmediata.",
  },
];

const CONCRETE_CAPABILITIES = [
  "Captar la atención y despertar interés real en tu oferta.",
  "Persuadir sin sonar insistente ni depender de presión artificial.",
  "Usar la psicología inversa a favor de tu presentación comercial.",
  "Convertir testimonios y reseñas en credibilidad que cierra ventas.",
  "Posicionarte como una autoridad confiable en tu sector.",
  "Aplicar ejemplos prácticos directamente en tu negocio.",
];

const FAQS = [
  {
    q: "¿Qué formato tiene este libro y cómo lo recibo?",
    a: "Es un libro electrónico digital («Potentes Disparadores de Ventas: Persuade a tus Clientes para Comprar») en español. Tras completar tu compra, recibes acceso inmediato para leerlo desde cualquier dispositivo.",
  },
  {
    q: "¿Para quién está pensado?",
    a: "Para emprendedores, profesionales, vendedores y dueños de negocio que quieren mejorar su capacidad de influir, negociar y persuadir a sus clientes para impulsar sus ventas.",
  },
  {
    q: "¿Es teoría abstracta o incluye aplicación práctica?",
    a: "Además de explicar los fundamentos de persuasión, prueba social, psicología inversa y autoridad, el Capítulo 5 está dedicado a consejos prácticos y ejemplos reales para implementar de inmediato.",
  },
  {
    q: "¿Cómo funciona el pago y el acceso?",
    a: "El pago es único de $4,99 USD. Al hacer clic en cualquiera de los botones de compra irás directamente a la página de pago segura, donde verás el equivalente en tu moneda local y los medios de pago disponibles.",
  },
];

export default function PersuasionLandingClient() {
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
            <span className="font-display font-bold tracking-tight text-lg sm:text-xl text-white">
              victor<span className="text-amber-400">martinezpro</span>
            </span>
            <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-neutral-300">
              Negociación y Persuasión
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
            className="px-4 sm:px-5 py-2.5 min-h-[42px] rounded-full bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0"
          >
            <span>Obtener E-BOOK</span>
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
              Libro Digital · Negociación y Persuasión
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.3rem] font-bold tracking-tight text-white leading-[1.08]">
              Deja de perseguir clientes y aprende a{" "}
              <span className="text-amber-400">
                influir en sus decisiones de compra.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
              Con{" "}
              <strong className="text-white font-semibold">
                Potentes Disparadores de Ventas: Persuade a tus Clientes para Comprar
              </strong>
              , pasas de improvisar argumentos o competir por precio a comunicar valor con autoridad, psicología inversa y prueba social real.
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
                className="w-full sm:w-auto px-7 py-4 min-h-[52px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2.5"
              >
                <span>Obtener Mi E-BOOK ($4,99 USD)</span>
                <ArrowRight className="w-4 h-4" />
              </CtaButton>

              <a
                href="#sistema"
                className="w-full sm:w-auto px-6 py-4 min-h-[52px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Ver qué aprenderás</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-400 pt-1">
              <span className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                E-BOOK en español
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                Pago único de $4,99 USD
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Acceso inmediato tras la compra
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[340px] sm:max-w-[400px]">
              <div className="absolute -inset-4 bg-gradient-to-tr from-red-600/20 via-amber-500/15 to-transparent rounded-3xl blur-2xl pointer-events-none" />
              <img
                src="/nego-persuasion-3d.jpg"
                alt="Negociación y Persuasión: Cómo Influenciar y Convencer para Alcanzar el Éxito"
                className="relative z-10 w-full h-auto rounded-2xl border border-white/15 shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. IDENTIFICACIÓN DEL PROBLEMA (CLARO) */}
      <section className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-3xl mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
              Por qué se frenan tus ventas
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
              Tener un buen producto no basta si no sabes cómo decide el comprador.
            </h2>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
              Cuando una conversación comercial no avanza, casi siempre se repite uno de estos escenarios:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PAIN_SITUATIONS.map((item, idx) => (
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

      {/* 3. COSTE DE NO ACTUAR (OSCURO + ROJO) */}
      <section className="bg-[#0B0B0E] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                <AlertTriangle className="w-4 h-4" />
                El coste de improvisar al vender
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Lo que pierdes cada vez que no logras persuadir
              </h2>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                Cada oportunidad comercial que se diluye por falta de estructura, prueba social o autoridad impacta directamente en el crecimiento de tu negocio.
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

      {/* 4. TRANSFORMACIÓN ANTES / DESPUÉS (CLARO) */}
      <section className="bg-[#E2E5E9] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
              El cambio de enfoque
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              De intentar convencer con esfuerzo a persuadir con método
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#EDEEF0] border border-red-200 space-y-4">
              <div className="flex items-center gap-2 text-red-600 font-bold text-xs uppercase tracking-widest">
                <XCircle className="w-4 h-4" />
                Antes: Venta sin estrategia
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
                Después: Influencia estratégica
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

      {/* 5. SISTEMA Y CONTENIDO REAL DEL LIBRO (OSCURO) */}
      <section id="sistema" className="bg-[#070709] text-white py-16 sm:py-24 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              Qué hay dentro del sistema
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Los 5 pilares de «Potentes Disparadores de Ventas»
            </h2>
            <p className="text-neutral-300 text-sm sm:text-base">
              Un recorrido claro desde la psicología de compra hasta la implementación práctica en tu negocio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CHAPTER_SYSTEM.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className={`p-6 sm:p-7 rounded-2xl bg-[#111116] border border-white/10 space-y-4 ${
                    idx === 4 ? "md:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                      {item.chapter}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. BENEFICIOS CONCRETOS (CLARO) */}
      <section className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-20 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
              Resultados prácticos
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Qué podrás aplicar en tus próximas conversaciones de venta
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CONCRETE_CAPABILITIES.map((cap, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl bg-[#F1F3F5] border border-neutral-300 shadow-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-sm sm:text-base text-neutral-800">{cap}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PRESENTACIÓN DEL AUTOR / MARCA (OSCURO) */}
      <section className="bg-[#0B0B0E] text-white py-16 sm:py-20 px-4 sm:px-6 border-b border-white/10">
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#111116] p-7 sm:p-12 border border-white/10 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex flex-col items-center">
              <img
                src="/victor-martinez.png"
                alt="Víctor Martínez - Comunicación de Autoridad"
                className="w-40 h-40 sm:w-44 sm:h-44 rounded-2xl object-cover object-[center_20%] border-2 border-amber-400"
                loading="lazy"
              />
              <p className="mt-3 font-display font-bold text-base text-white">Víctor Martínez</p>
              <p className="text-xs text-amber-400 font-medium">@victormartinezpro</p>
            </div>

            <div className="md:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                Respaldo de marca
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                Comunicación orientada a influir con criterio y claridad.
              </h3>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Víctor Martínez es docente uruguayo de Educación Secundaria y Educación Técnico Profesional, con más de 20 años de experiencia en Lengua y Comunicación.
              </p>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                A través de <strong className="text-white">@victormartinezpro</strong>, reúne recursos prácticos para hablar, negociar y persuadir con mayor autoridad en entornos profesionales y comerciales.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. OFERTA Y LLAMADA A LA ACCIÓN (CLARO + TARJETA NEGRA) */}
      <section id="comprar" className="bg-[#E2E5E9] text-[#0A0A0D] py-16 sm:py-24 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-3xl mx-auto rounded-3xl bg-[#070709] text-white border border-amber-500/40 p-7 sm:p-12 text-center shadow-2xl">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest mb-5">
            Edición Digital en Español
          </span>

          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight mb-3">
            Negociación y Persuasión
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base max-w-xl mx-auto mb-8">
            Incluye el libro electrónico completo «Potentes Disparadores de Ventas: Persuade a tus Clientes para Comprar».
          </p>

          <div className="max-w-md mx-auto text-left space-y-3 mb-8 bg-white/[0.04] border border-white/10 p-5 sm:p-6 rounded-2xl">
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Capítulo 1: Los 6 Potentes Disparadores de Ventas.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Capítulo 2: Técnica de Psicología Inversa aplicada a ventas.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Capítulo 3: Estrategia de Prueba Social y credibilidad.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Capítulo 4: Cómo construir Autoridad en tu industria.</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-neutral-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Capítulo 5: Consejos prácticos y ejemplos reales de aplicación.</span>
            </div>
          </div>

          <div className="mb-7">
            <p className="text-xs uppercase tracking-widest text-neutral-400 font-semibold mb-1">
              Pago único · Sin suscripciones
            </p>
            <div className="flex items-baseline justify-center gap-2">
              <span className="font-display text-5xl sm:text-6xl font-bold text-amber-400">
                $4,99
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
            className="w-full max-w-md mx-auto py-4 px-8 min-h-[54px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm sm:text-base uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] flex items-center justify-center gap-2.5"
          >
            <span>Obtener Mi E-BOOK ($4,99 USD)</span>
            <ArrowRight className="w-4 h-4" />
          </CtaButton>

          <p className="mt-5 text-xs text-neutral-400 flex flex-wrap items-center justify-center gap-4">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              Pago 100% seguro
            </span>
            <span className="flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
              Acceso digital inmediato
            </span>
          </p>
        </div>
      </section>

      {/* 9. PREGUNTAS FRECUENTES (CLARO) */}
      <section className="bg-[#E5E7EB] text-[#0A0A0D] py-16 sm:py-20 px-4 sm:px-6 border-b border-neutral-200">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Preguntas frecuentes
            </h2>
            <p className="text-sm text-neutral-600">
              Detalles claros sobre el libro y el acceso.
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

      {/* 10. CTA FINAL + FOOTER (OSCURO) */}
      <section className="bg-[#070709] text-white py-16 px-4 sm:px-6 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
            Transforma la forma en que presentas, negocias y persuades a tus clientes.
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
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 min-h-[52px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm uppercase tracking-wider transition-all"
          >
            <span>Obtener Mi E-BOOK ($4,99 USD)</span>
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
                Negociación y Persuasión
              </p>
              <p className="text-[11px] sm:text-xs text-amber-400 font-semibold truncate">
                E-BOOK Digital · Pago único $4,99 USD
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
              className="px-5 py-3 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs sm:text-sm uppercase tracking-wider shrink-0 flex items-center gap-1.5"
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
