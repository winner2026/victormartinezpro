import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos de Servicio | victormartinezpro",
  description:
    "Términos y condiciones de uso de la plataforma victormartinezpro y sus productos digitales.",
};

export default function TerminosPage() {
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
          <h1 className="text-3xl sm:text-4xl font-black text-white">Términos de Servicio</h1>
          <p className="text-xs text-slate-400">Última actualización: {new Date().getFullYear()}</p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">1. Aceptación de los términos</h2>
          <p className="text-slate-300">
            Al acceder, registrarte o adquirir cualquier suscripción, curso o producto digital en{" "}
            <strong>victormartinezpro</strong> (operado por Víctor Martínez), aceptas quedar vinculado por
            estos Términos de Servicio. Si no estás de acuerdo con alguna disposición, te pedimos no utilizar la plataforma.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">2. Descripción del servicio y planes</h2>
          <p className="text-slate-300">
            La plataforma ofrece herramientas de diagnóstico y entrenamiento vocal, así como formación digital en
            comunicación y oratoria estratégica.
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
            <li><strong>Plan FREE (USD 0):</strong> incluye hasta 3 análisis vocales gratuitos de evaluación inicial.</li>
            <li><strong>Plan STARTER (USD 12/mes):</strong> suscripción mensual recurrente con hasta 30 análisis vocales mensuales, historial permanente, comparación de evolución y acceso multidispositivo.</li>
            <li><strong>Productos digitales y cursos:</strong> acceso a contenidos formativos según las condiciones indicadas en cada página de oferta.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">3. Cuentas y uso aceptable</h2>
          <p className="text-slate-300">
            Eres responsable de mantener la confidencialidad de tu cuenta y de la veracidad de los datos proporcionados.
            No está permitido el uso automatizado, reventa de accesos, elusión de límites de consumo ni la carga de
            contenido ilícito.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">4. Facturación, renovación, cancelación y pagos fallidos</h2>
          <p className="text-slate-300">
            Las suscripciones mensuales (USD 12/mes) se renuevan automáticamente al finalizar cada período mensual de
            facturación, salvo que canceles antes de la fecha de renovación desde el enlace de gestión de tu recibo de
            pago o escribiendo a contacto@victormartinezpro.com. Al cancelar, conservas el acceso STARTER hasta el
            término del período ya abonado. Si un cobro de renovación falla y no se regulariza tras los reintentos
            automáticos del procesador de pagos, el acceso STARTER se suspenderá hasta actualizar el método de pago.
            Puedes consultar las condiciones de devolución en nuestra{" "}
            <Link href="/reembolsos" className="text-amber-400 underline hover:text-amber-300">
              Política de Reembolsos
            </Link>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">5. Procesamiento de pagos y Merchant of Record</h2>
          <p className="text-slate-300">
            Las compras y suscripciones de VOZ EFECTIVA procesadas a través de Paddle son gestionadas por{" "}
            <strong className="text-white">Paddle.com</strong> en calidad de Merchant of Record (comerciante registrado) y
            revendedor autorizado de los productos digitales ofrecidos.
          </p>
          <p className="text-slate-300">
            Paddle gestiona el procesamiento de pagos, la facturación, los impuestos aplicables a las transacciones, las
            consultas relacionadas con los cobros y las solicitudes de devolución, de acuerdo con sus condiciones y
            políticas aplicables.
          </p>
          <p className="text-slate-300">
            Para consultas relacionadas con pagos, comprobantes, cancelaciones o solicitudes de reembolso de compras
            procesadas por Paddle, los usuarios pueden acceder a su portal de atención al comprador en{" "}
            <a
              href="https://paddle.net"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline hover:text-amber-300"
            >
              https://paddle.net
            </a>
            .
          </p>
          <p className="text-slate-300">
            Víctor Martínez Pro es responsable del funcionamiento, disponibilidad, contenido, soporte técnico y
            prestación del servicio VOZ EFECTIVA.
          </p>
          <p className="text-slate-300">
            La cancelación de una suscripción impide futuras renovaciones y, salvo que corresponda una terminación
            anticipada conforme a las condiciones aplicables, el acceso STARTER se mantiene hasta finalizar el período
            abonado.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">6. Propiedad intelectual</h2>
          <p className="text-slate-300">
            Todos los textos, metodologías, cursos, manuales, software y marcas de victormartinezpro son propiedad
            exclusiva de su titular y están protegidos por la legislación de propiedad intelectual.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">7. Limitación de responsabilidad</h2>
          <p className="text-slate-300">
            Las métricas acústicas y recomendaciones tienen fines educativos y de entrenamiento comunicativo. No
            constituyen asesoramiento médico, fonoaudiológico clínico ni garantía de resultados comerciales específicos.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">8. Contacto</h2>
          <p className="text-slate-300">
            Para consultas sobre estos términos puedes escribirnos a{" "}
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
