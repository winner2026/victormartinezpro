import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de Reembolsos | victormartinezpro",
  description:
    "Condiciones de garantía, cancelación y reembolso para suscripciones y productos digitales en victormartinezpro.",
};

export default function ReembolsosPage() {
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
          <h1 className="text-3xl sm:text-4xl font-black text-white">Política de Reembolsos</h1>
          <p className="text-xs text-slate-400">Última actualización: {new Date().getFullYear()}</p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">1. Garantía de satisfacción de 7 días</h2>
          <p className="text-slate-300">
            Todas las compras de cursos digitales, manuales y primeras suscripciones al plan{" "}
            <strong>STARTER</strong> cuentan con una <strong>garantía de reembolso de 7 días calendario</strong> a partir
            de la fecha de compra. Si sientes que el producto no se adapta a lo que necesitas, puedes solicitar la
            devolución íntegra sin preguntas.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">2. Renovaciones de suscripción mensual</h2>
          <p className="text-slate-300">
            Puedes cancelar tu suscripción mensual en cualquier momento antes de la fecha de renovación para evitar
            cargos futuros; conservarás el acceso hasta el final del período ya abonado. Salvo que la normativa local o el
            procesador de pagos disponga lo contrario, las renovaciones periódicas ya iniciadas fuera del período inicial
            de 7 días no son reembolsables de forma parcial, salvo error técnico o cobro duplicado.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">3. Cómo solicitar un reembolso</h2>
          <p className="text-slate-300">
            Para solicitar un reembolso dentro del plazo aplicable, escribe a{" "}
            <a href="mailto:contacto@victormartinezpro.com" className="text-amber-400 underline hover:text-amber-300">
              contacto@victormartinezpro.com
            </a>{" "}
            indicando el correo electrónico utilizado en la compra y el identificador de la transacción (o realiza la
            solicitud directamente desde el recibo de tu procesador de pagos). Procesaremos la devolución al mismo
            método de pago utilizado originalmente.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">4. Procesamiento de pagos y gestión de devoluciones</h2>
          <p className="text-slate-300">
            Las compras y suscripciones procesadas mediante Paddle son gestionadas por{" "}
            <strong className="text-white">Paddle.com</strong> en calidad de Merchant of Record (comerciante registrado).
          </p>
          <p className="text-slate-300">
            Para estas transacciones, Paddle interviene en el procesamiento de pagos, facturación y gestión de solicitudes
            de devolución, conforme a sus condiciones y políticas aplicables.
          </p>
          <p className="text-slate-300">
            Los clientes pueden solicitar asistencia relacionada con pagos, comprobantes y devoluciones a través del
            portal de atención al comprador de Paddle (
            <a
              href="https://paddle.net"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline hover:text-amber-300"
            >
              https://paddle.net
            </a>
            ) o escribiendo a{" "}
            <a href="mailto:contacto@victormartinezpro.com" className="text-amber-400 underline hover:text-amber-300">
              contacto@victormartinezpro.com
            </a>
            .
          </p>
          <p className="text-slate-300">
            Cuando se apruebe una devolución, el importe correspondiente se procesará mediante el método de pago
            original, sujeto a los procedimientos del procesador.
          </p>
          <p className="text-slate-300">
            Las disposiciones de esta política no limitan los derechos de devolución o desistimiento que correspondan
            obligatoriamente al consumidor conforme a la legislación aplicable.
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
