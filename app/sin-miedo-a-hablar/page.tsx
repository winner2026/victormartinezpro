import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ProductViewTracker from '@/components/ProductViewTracker';
import CtaButton from '@/components/CtaButton';
import StickyMobileCta from '@/components/StickyMobileCta';
import YouTubeTestimonials from '@/components/YouTubeTestimonials';
import { ArrowRight, Lock, ShieldCheck, Smartphone, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Sin Miedo a Hablar - Domina el miedo escénico | Víctor Martínez Pro',
  description:
    'Deja de trabarte al hablar frente a otros. Aprende a controlar los nervios, proyectar una voz firme y comunicar con autoridad desde el primer minuto.',
  alternates: {
    canonical: 'https://victormartinezpro.com/sin-miedo-a-hablar',
  },
};

export default function SinMiedoSalesPage() {
  const checkoutUrl = 'https://pay.hotmart.com/F99862019P?off=dlcepqmr&hotfeature=51';
  const productId = 'sin-miedo-a-hablar';
  const productName = 'Sin Miedo a Hablar';
  const productPrice = 29;
  const productCategory = 'Curso Online';

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-300 font-sans selection:bg-orange-600/30">
      <ProductViewTracker
        itemId={productId}
        itemName={productName}
        price={productPrice}
        category={productCategory}
      />
      
      {/* HEADER / NAVBAR */}
      <header className="sticky top-0 z-40 w-full bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="font-bold tracking-tight text-lg text-white hover:text-orange-500 transition-colors">
            VÍCTOR <span className="text-orange-500">MARTÍNEZ</span>
          </Link>
          <CtaButton
            href={checkoutUrl}
            location="navbar"
            productId={productId}
            productName={productName}
            price={productPrice}
            category={productCategory}
            className="px-4 sm:px-5 py-2.5 min-h-[42px] rounded-full bg-orange-600 hover:bg-orange-500 text-white font-black text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0"
          >
            <span>Acceder ($29 USD)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </CtaButton>
        </div>
      </header>

      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-20 px-4 sm:px-6 overflow-x-clip border-b border-neutral-900">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-600/15 border border-orange-500/30 text-orange-400 text-xs font-semibold uppercase tracking-widest mb-6">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            Curso Práctico Online · Acceso Inmediato
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 text-white leading-[1.08]">
            Deja de trabarte al hablar en público y proyecta <span className="text-orange-500">autoridad desde la primera palabra</span>
          </h1>
          
          <p className="text-base sm:text-xl text-neutral-300 mb-7 max-w-2xl mx-auto leading-relaxed">
            Un método práctico para desactivar los nervios antes de hablar, controlar tu respiración y sostener una voz firme en reuniones, presentaciones o frente a cámara — <strong className="text-white">sin fingir ni memorizar libretos.</strong>
          </p>

          {/* Puntos clave rápidos en móvil */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-3xl mx-auto mb-8 text-xs text-neutral-200 text-left">
            <div className="flex items-center gap-2 bg-neutral-900/90 border border-neutral-800 rounded-xl px-3.5 py-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Controla el temblor y la mente en blanco</span>
            </div>
            <div className="flex items-center gap-2 bg-neutral-900/90 border border-neutral-800 rounded-xl px-3.5 py-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Voz clara, pausada y con presencia real</span>
            </div>
            <div className="flex items-center gap-2 bg-neutral-900/90 border border-neutral-800 rounded-xl px-3.5 py-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Acceso inmediato + Certificado digital</span>
            </div>
          </div>

          <div className="mb-8">
            <CtaButton
              href={checkoutUrl}
              location="hero"
              productId={productId}
              productName={productName}
              price={productPrice}
              category={productCategory}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-orange-600 hover:bg-orange-500 text-white font-black py-4 px-10 rounded-full text-lg sm:text-xl transition-all hover:scale-105 shadow-[0_0_30px_-5px_rgba(234,88,12,0.5)]"
            >
              <span>QUIERO HABLAR SIN MIEDO — $29 USD</span>
              <ArrowRight className="w-5 h-5" />
            </CtaButton>
          </div>
          
          {/* VSL (Video Sales Letter) */}
          <div className="w-full max-w-4xl mx-auto mb-3 rounded-2xl overflow-hidden shadow-2xl border border-neutral-800 bg-black">
            <div className="relative pb-[56.25%] h-0">
              <iframe 
                src="https://www.youtube.com/embed/FQxA4yntAEY?si=XZlIadv_fLx5l-Lb" 
                title="Video de presentación" 
                className="absolute top-0 left-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowFullScreen
              ></iframe>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-neutral-400 italic mb-8 max-w-2xl mx-auto">
            ▲ Mira el video de presentación: descubre por qué tu mente se queda en blanco bajo presión y cómo funciona el método para hablar con firmeza.
          </p>

          <CtaButton
            href={checkoutUrl}
            location="hero"
            productId={productId}
            productName={productName}
            price={productPrice}
            category={productCategory}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-orange-600 hover:bg-orange-500 text-white font-black py-4 px-10 rounded-full text-lg sm:text-xl transition-all hover:scale-105 shadow-[0_0_30px_-5px_rgba(234,88,12,0.5)]"
          >
            <span>INSCRIBIRME AHORA ($29 USD)</span>
            <ArrowRight className="w-5 h-5" />
          </CtaButton>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-400 mt-4">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-orange-500" />
              Pago único de $29 USD
            </span>
            <span className="flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-orange-500" />
              Acceso inmediato
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-orange-500" />
              Garantía de 7 días
            </span>
          </div>
        </div>
      </section>

      {/* 2. IDENTIFICACIÓN DEL PROBLEMA + PROPUESTA */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-neutral-900 border-b border-neutral-800">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xs sm:text-sm font-black text-orange-500 tracking-widest uppercase mb-3">
            ¿Te pasa esto cuando te toca hablar?
          </h2>
          <h3 className="text-2xl sm:text-4xl font-extrabold text-white mb-8 leading-tight">
            Sabes lo que quieres decir, pero los nervios te quitan fuerza justo cuando más importa
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-12 text-sm sm:text-base">
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
              <p className="font-bold text-white mb-1.5">Te quedas en blanco o hablas rápido</p>
              <p className="text-neutral-400">Empiezas bien, pero apenas sientes las miradas encima aceleras el ritmo y pierdes claridad.</p>
            </div>
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
              <p className="font-bold text-white mb-1.5">La voz te tiembla o suena insegura</p>
              <p className="text-neutral-400">Sientes tensión en el pecho y la garganta, y tu tono no refleja la seguridad que realmente tienes.</p>
            </div>
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
              <p className="font-bold text-white mb-1.5">Evitas opinar en reuniones clave</p>
              <p className="text-neutral-400">Otros con menos preparación lideran la conversación solo porque se atreven a hablar con firmeza.</p>
            </div>
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
              <p className="font-bold text-white mb-1.5">Te da rechazo grabarte o exponer</p>
              <p className="text-neutral-400">Postergas oportunidades laborales, ventas o proyectos por incomodidad al escuchar tu propia voz.</p>
            </div>
          </div>

          <h2 className="text-sm font-black text-orange-500 tracking-widest uppercase mb-4 border-b border-orange-600/30 pb-2">
            Qué vas a trabajar paso a paso dentro del curso
          </h2>
          
          <div className="space-y-4 text-base sm:text-lg text-neutral-300 leading-relaxed text-left">
            <p>
              No necesitas &ldquo;tener personalidad extrovertida&rdquo; ni actuar como otra persona. El curso está organizado en <strong className="text-white">4 etapas prácticas</strong> para que avances en orden desde el primer día:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
                <span className="text-xs font-black text-orange-500 uppercase tracking-widest">Etapa 1</span>
                <h4 className="font-bold text-white mt-1 mb-1.5">Origen y desbloqueo del miedo</h4>
                <p className="text-sm text-neutral-400">Identificas qué dispara exactamente tu bloqueo antes de hablar y cómo desactivarlo desde su raíz.</p>
              </div>
              <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
                <span className="text-xs font-black text-orange-500 uppercase tracking-widest">Etapa 2</span>
                <h4 className="font-bold text-white mt-1 mb-1.5">Respiración como ancla física</h4>
                <p className="text-sm text-neutral-400">Técnicas para regular tu ritmo, eliminar la sensación de falta de aire y sostener la calma bajo presión.</p>
              </div>
              <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
                <span className="text-xs font-black text-orange-500 uppercase tracking-widest">Etapa 3</span>
                <h4 className="font-bold text-white mt-1 mb-1.5">Proyección vocal firme</h4>
                <p className="text-sm text-neutral-400">Cómo proyectar una voz clara, pausada y con peso propio — sin impostaciones ni máscaras.</p>
              </div>
              <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5">
                <span className="text-xs font-black text-orange-500 uppercase tracking-widest">Etapa 4</span>
                <h4 className="font-bold text-white mt-1 mb-1.5">Hablar con identidad y presencia</h4>
                <p className="text-sm text-neutral-400">Integras todo para expresarte con verdad y autoridad en reuniones, exposiciones o frente a cámara.</p>
              </div>
            </div>
            <p className="text-white font-medium border-l-4 border-orange-600 pl-5 my-8 py-2 bg-neutral-950/60 rounded-r-xl">
              Al finalizar, no solo vas a hablar mejor: vas a entrar a cualquier sala, reunión o cámara sabiendo que tu palabra tiene presencia, peso y verdad.
            </p>
          </div>

          <div className="mt-10 bg-neutral-950 border border-neutral-800 rounded-2xl p-6 text-left">
            <h3 className="text-sm font-black text-orange-500 uppercase tracking-widest mb-2">
              ¿Por qué cuesta solo $29 USD?
            </h3>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Una sola sesión privada de oratoria o coaching vocal suele costar entre $50 y $150 USD. Al empaquetar más de 20 años de experiencia docente en un curso online grabado, puedes acceder a todo el método completo por un <strong className="text-white">pago único de $29 USD</strong> y repasar las clases cada vez que tengas una presentación importante.
            </p>
          </div>

          <div className="mt-12 text-center">
            <p className="text-orange-400 font-bold tracking-widest uppercase mb-4 text-xs sm:text-sm">
              Pago único de $29 USD &bull; Acceso inmediato &bull; Garantía de 7 días
            </p>
            <CtaButton
              href={checkoutUrl}
              location="mid_page"
              productId={productId}
              productName={productName}
              price={productPrice}
              category={productCategory}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 text-white font-black py-4 px-10 rounded-full text-lg transition-transform hover:scale-105"
            >
              <span>EMPEZAR EL MÉTODO HOY — $29 USD</span>
              <ArrowRight className="w-5 h-5" />
            </CtaButton>
          </div>
        </div>
      </section>

      {/* 3. SOBRE EL CREADOR */}
      <section className="py-20 px-6 bg-neutral-950">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-sm font-black text-orange-600 tracking-widest uppercase mb-8 border-b border-orange-600/30 pb-2">
            Conoce mejor a quien ha creado el contenido
          </h2>
          
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 md:p-12">
            <div className="flex items-center gap-6 mb-8">
              <Image
                src="/victor-martinez.png"
                alt="El profesor Víctor Martínez"
                width={1672}
                height={942}
                className="w-24 h-24 rounded-full object-cover object-[center_25%] border-2 border-orange-600 shrink-0 shadow-[0_0_15px_rgba(234,88,12,0.3)]"
              />
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">Víctor Martínez</h3>
                <p className="text-orange-500 font-medium">@victormartinezpro</p>
              </div>
            </div>
            
            <div className="space-y-4 text-neutral-400">
              <p>
                Víctor Martínez es docente uruguayo de Educación Secundaria y Educación Técnico Profesional, con más de 20 años de experiencia en Lengua y Comunicación.
              </p>
              <p>
                Su experiencia en el aula guía un enfoque práctico para trabajar la claridad, la confianza y la expresión oral.
              </p>
            </div>
          </div>

          {/* TESTIMONIOS REALES DE YOUTUBE */}
          <YouTubeTestimonials accentColor="orange" orderPreset="sin-miedo" className="mt-14" />
        </div>
      </section>

      {/* 4. GARANTÍA */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-orange-600 text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-sm font-black text-orange-950 tracking-widest uppercase mb-8 border-b border-orange-700 pb-2">
            Cero riesgo para ti
          </h2>
          
          <div className="text-6xl sm:text-7xl mb-5">🛡️</div>
          <h3 className="text-3xl sm:text-4xl font-extrabold mb-4">Pruébalo 7 días sin riesgo</h3>
          <p className="text-lg sm:text-xl opacity-95 max-w-xl mx-auto leading-relaxed">
            Entra, mira las clases y practica los ejercicios. Si dentro de los primeros 7 días sientes que no es para ti, solicitas tu reembolso directo en Hotmart y recuperas el 100% de tu dinero, sin explicaciones.
          </p>
        </div>
      </section>

      {/* 5. PRECIO Y CIERRE */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 bg-neutral-950 text-center">
        <div className="max-w-2xl mx-auto bg-neutral-900 border border-orange-500/30 rounded-3xl p-8 sm:p-12 shadow-[0_0_50px_rgba(234,88,12,0.12)]">
          <div className="inline-block px-4 py-1.5 rounded-full bg-orange-600/15 border border-orange-500/30 text-orange-400 font-black tracking-widest uppercase text-xs mb-5">
            ACCESO COMPLETO · PAGO ÚNICO
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-6">
            Empieza hoy a hablar con seguridad
          </h2>

          <ul className="text-left max-w-md mx-auto space-y-3 text-sm sm:text-base text-neutral-200 mb-8">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Curso completo <strong>Sin Miedo a Hablar</strong> en video</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Ejercicios prácticos de respiración y proyección vocal</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Acceso inmediato desde celular, tablet o computadora</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Certificado digital de finalización incluido</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Garantía total de 7 días respaldada por Hotmart</span>
            </li>
          </ul>
          
          <div className="mb-8">
            <p className="text-6xl sm:text-7xl font-black text-white">$29 USD</p>
            <p className="text-xs sm:text-sm text-neutral-400 mt-2 font-semibold">
              Pago único &bull; Sin mensualidades &bull; Acceso inmediato
            </p>
          </div>
          
          <CtaButton
            href={checkoutUrl}
            location="pricing"
            productId={productId}
            productName={productName}
            price={productPrice}
            category={productCategory}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 text-white font-black py-5 px-10 rounded-full text-lg sm:text-xl transition-transform hover:scale-105 shadow-[0_10px_40px_rgba(234,88,12,0.4)] mb-6"
          >
            <span>ACCEDER AL CURSO AHORA ($29 USD)</span>
            <ArrowRight className="w-5 h-5" />
          </CtaButton>
          
          <p className="text-xs sm:text-sm text-neutral-400 font-semibold flex items-center justify-center gap-2">
            <Lock className="w-4 h-4 text-orange-500" />
            Pago seguro procesado por Hotmart
          </p>
        </div>
      </section>

      {/* 6. PREGUNTAS FRECUENTES */}
      <section className="py-24 px-6 bg-neutral-900 border-t border-neutral-800">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-12 text-center">Preguntas Frecuentes</h2>
          
          <div className="space-y-6">
            {/* Q1 */}
            <details className="group bg-neutral-950 border border-neutral-800 rounded-2xl cursor-pointer">
              <summary className="font-bold text-lg text-white p-6 list-none flex justify-between items-center">
                ¿Para quién es este producto?
                <span className="text-orange-500 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="px-6 pb-6 text-neutral-400">
                Para cualquier profesional, emprendedor o persona que sienta que el miedo escénico lo paraliza o le impide comunicar sus ideas con la fuerza y claridad que merece.
              </div>
            </details>

            {/* Q2 */}
            <details className="group bg-neutral-950 border border-neutral-800 rounded-2xl cursor-pointer">
              <summary className="font-bold text-lg text-white p-6 list-none flex justify-between items-center">
                ¿Cómo funciona el 'Plazo de Garantía'?
                <span className="text-orange-500 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="px-6 pb-6 text-neutral-400">
                Tienes 7 días a partir de la confirmación de tu pago para evaluar el curso. Si dentro de ese plazo consideras que no es para ti, puedes solicitar el reembolso total a través de Hotmart y te devolveremos tu dinero sin hacer preguntas.
              </div>
            </details>

            {/* Q3 */}
            <details className="group bg-neutral-950 border border-neutral-800 rounded-2xl cursor-pointer">
              <summary className="font-bold text-lg text-white p-6 list-none flex justify-between items-center">
                ¿Qué es y cómo funciona el Certificado de Conclusión digital?
                <span className="text-orange-500 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="px-6 pb-6 text-neutral-400">
                Al completar todas las lecciones del curso, la plataforma generará automáticamente un certificado a tu nombre que valida tu participación y aprendizaje con Víctor Martínez Pro.
              </div>
            </details>

            {/* Q4 */}
            <details className="group bg-neutral-950 border border-neutral-800 rounded-2xl cursor-pointer">
              <summary className="font-bold text-lg text-white p-6 list-none flex justify-between items-center">
                ¿Cómo acceder al producto?
                <span className="text-orange-500 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="px-6 pb-6 text-neutral-400">
                Inmediatamente después de confirmar tu pago, recibirás un correo electrónico de Hotmart con tus datos de acceso (usuario y contraseña) y el enlace directo para entrar a la plataforma de alumnos y ver los videos.
              </div>
            </details>

            {/* Q5 */}
            <details className="group bg-neutral-950 border border-neutral-800 rounded-2xl cursor-pointer">
              <summary className="font-bold text-lg text-white p-6 list-none flex justify-between items-center">
                ¿Cómo hago para comprar?
                <span className="text-orange-500 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="px-6 pb-6 text-neutral-400">
                Al hacer clic en "COMPRAR AHORA" irás al checkout de Hotmart. Allí podrás revisar el precio final, los medios de pago, las condiciones de acceso y la garantía antes de confirmar la compra.
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 pb-24 bg-neutral-950 text-center border-t border-neutral-900">
        <p className="text-neutral-500 text-sm font-medium">
          Copyright &copy; {new Date().getFullYear()}<br/>
          Todos los derechos reservados.
        </p>
      </footer>

      <StickyMobileCta
        checkoutUrl={checkoutUrl}
        productId={productId}
        productName={productName}
        price={productPrice}
        category={productCategory}
        subtitle="Curso Online · Pago único $29 USD"
        ctaLabel="Acceder"
        scrollThreshold={240}
        accentColor="orange"
      />

    </div>
  );
}
