import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Aviso de Privacidad | victormartinezpro",
  description:
    "Cómo recopilamos, utilizamos y protegemos tus datos personales y grabaciones de voz en victormartinezpro.",
};

export default function PrivacidadPage() {
  return (
    <main className="min-h-screen bg-[#040608] text-slate-200 font-sans">
      <header className="border-b border-white/10 px-6 py-5 max-w-4xl mx-auto flex items-center justify-between">
        <Link href="/" className="font-black text-lg tracking-tight text-white">
          victor<span className="text-amber-400">martinezpro</span>
        </Link>
        <Link href="/" className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white">
          Volver al inicio
        </Link>
      </header>

      <article className="max-w-4xl mx-auto px-6 py-12 space-y-8 leading-relaxed text-sm sm:text-base">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Documento Legal</p>
          <h1 className="text-3xl sm:text-4xl font-black text-white">Aviso de Privacidad</h1>
          <p className="text-xs text-slate-400">Última actualización: {new Date().getFullYear()}</p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">1. Responsable del tratamiento</h2>
          <p className="text-slate-300">
            <strong>victormartinezpro</strong> (Víctor Martínez) es responsable del tratamiento de los datos personales
            que nos proporcionas al utilizar el sitio web, el analizador vocal y nuestros cursos digitales.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">2. Datos que recopilamos</h2>
          <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
            <li><strong>Datos de identificación y contacto:</strong> nombre y correo electrónico (mediante formulario o inicio de sesión con Google).</li>
            <li><strong>Datos de audio y métricas acústicas:</strong> las grabaciones de voz enviadas se procesan para calcular métricas técnicas (ritmo, pausas, entonación y estabilidad energética) y almacenar el resultado de tu evaluación.</li>
            <li><strong>Datos de pago y suscripción:</strong> gestionados por nuestros procesadores de pago autorizados. No almacenamos los números completos de tu tarjeta.</li>
            <li><strong>Datos técnicos y cookies:</strong> cookies esenciales de sesión y métricas agregadas de uso de la plataforma.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">3. Finalidad del tratamiento</h2>
          <p className="text-slate-300">
            Utilizamos tus datos exclusivamente para: (a) prestar el servicio de diagnóstico y entrenamiento vocal,
            (b) conservar tu historial de sesiones cuando tengas una cuenta activa, (c) gestionar suscripciones, compras
            y soporte, y (d) mejorar la estabilidad y calidad del servicio. No vendemos tus datos personales a terceros.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">4. Conservación y seguridad</h2>
          <p className="text-slate-300">
            Aplicamos medidas técnicas y organizativas razonables (conexiones cifradas HTTPS, cookies firmadas y
            control de acceso por usuario) para proteger tu información frente a accesos no autorizados.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">5. Tus derechos</h2>
          <p className="text-slate-300">
            Puedes solicitar el acceso, rectificación o eliminación de tu cuenta y tus datos escribiendo a{" "}
            <a href="mailto:contacto@victormartinezpro.com" className="text-amber-400 underline hover:text-amber-300">
              contacto@victormartinezpro.com
            </a>.
          </p>
        </section>
      </article>

      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/terminos" className="hover:text-white transition-colors">Términos de Servicio</Link>
          <Link href="/privacidad" className="hover:text-white transition-colors">Aviso de Privacidad</Link>
          <Link href="/reembolsos" className="hover:text-white transition-colors">Política de Reembolsos</Link>
        </div>
        <p>© {new Date().getFullYear()} Víctor Martínez · victormartinezpro</p>
      </footer>
    </main>
  );
}
