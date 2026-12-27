import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Aviso de Privacidad | victormartinezpro",
  description:
    "Cómo recopilamos, utilizamos y protegemos tus datos personales en victormartinezpro.",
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
            que nos proporcionas al utilizar el sitio web y adquirir nuestros libros digitales y cursos online.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">2. Datos que recopilamos y herramientas de terceros</h2>
          <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
            <li><strong>Datos de identificación y contacto:</strong> nombre y correo electrónico proporcionados mediante formularios de contacto, suscripción o compra.</li>
            <li><strong>Datos de compra y entrega (Hotmart):</strong> las compras y el acceso a los productos digitales se procesan a través de <strong>Hotmart</strong>. Recibimos confirmación de tu compra (correo, nombre, producto adquirido e identificador de transacción) para gestionar tu acceso y soporte. No almacenamos los números completos de tu tarjeta.</li>
            <li><strong>Analítica y medición:</strong> utilizamos Google Analytics 4 (GA4) y Google Tag Manager para medir visitas agregadas, rendimiento de páginas y conversiones, sin enviar datos personales identificables (como correo o contraseña) en las URLs de analítica.</li>
            <li><strong>Datos técnicos y cookies:</strong> cookies esenciales de funcionamiento y, previo consentimiento, cookies de analítica y publicidad de terceros.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">3. Publicidad y cookies de terceros (Google AdSense)</h2>
          <p className="text-slate-300">
            En <strong>victormartinezpro.com</strong> podemos mostrar anuncios gestionados por proveedores externos, incluido Google:
          </p>
          <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
            <li>
              Los proveedores externos, incluido Google, utilizan cookies, balizas web y direcciones IP para mostrar anuncios relevantes según las visitas anteriores del usuario a este sitio web o a otros sitios web.
            </li>
            <li>
              El uso de cookies de publicidad permite a Google y a sus socios mostrar anuncios basados en las visitas realizadas por los usuarios a este sitio o a otros sitios en Internet.
            </li>
            <li>
              Puedes inhabilitar la publicidad personalizada en cualquier momento desde{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 underline hover:text-amber-300"
              >
                Preferencias de anuncios de Google
              </a>{" "}
              o gestionar la exclusión de otros proveedores externos en{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 underline hover:text-amber-300"
              >
                www.aboutads.info
              </a>.
            </li>
            <li>
              Para más información sobre el tratamiento de datos por parte de Google en sitios asociados, consulta:{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 underline hover:text-amber-300"
              >
                Cómo usa Google los datos cuando se utilizan los sitios o aplicaciones de sus partners
              </a>.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">4. Finalidad del tratamiento</h2>
          <p className="text-slate-300">
            Utilizamos tus datos exclusivamente para: (a) gestionar compras, entrega de libros digitales y soporte,
            y (b) mejorar la estabilidad, analítica y experiencia editorial del sitio. No vendemos tus datos personales a terceros.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">5. Conservación, transferencias internacionales y normativa aplicable</h2>
          <p className="text-slate-300">
            Aplicamos medidas técnicas y organizativas razonables (conexiones cifradas HTTPS, cabeceras de seguridad y
            control de acceso) para proteger tu información frente a accesos no autorizados. Algunos proveedores necesarios
            para operar el servicio (como Vercel para alojamiento, Hotmart para pagos/entrega y Google para analítica)
            pueden procesar datos en servidores ubicados fuera de tu país de residencia bajo sus respectivas garantías de
            seguridad. Conservamos los datos únicamente durante el tiempo necesario para prestar el servicio o cumplir
            obligaciones legales, conforme a la Ley N.º 18.331 de Protección de Datos Personales y su Decreto Reglamentario
            N.º 414/009 (Uruguay) y, cuando corresponda, a la normativa de protección de datos aplicable en tu jurisdicción
            (como la LFPDPPP en México o el RGPD en el Espacio Económico Europeo y Reino Unido).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-white">6. Tus derechos</h2>
          <p className="text-slate-300">
            Puedes ejercer tus derechos de acceso, rectificación, actualización, inclusión o supresión de tus datos
            personales, así como revocar tu consentimiento, escribiendo a{" "}
            <a href="mailto:contacto@victormartinezpro.com" className="text-amber-400 underline hover:text-amber-300">
              contacto@victormartinezpro.com
            </a>.
          </p>
        </section>
      </article>

      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <Link href="/contacto" className="hover:text-white transition-colors">Contacto</Link>
          <Link href="/terminos" className="hover:text-white transition-colors">Términos de Servicio</Link>
          <Link href="/privacidad" className="hover:text-white transition-colors">Aviso de Privacidad</Link>
          <Link href="/reembolsos" className="hover:text-white transition-colors">Política de Reembolsos</Link>
        </div>
        <p>© {new Date().getFullYear()} Víctor Martínez · victormartinezpro</p>
      </footer>
    </main>
  );
}
