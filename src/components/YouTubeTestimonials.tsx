import React from "react";

interface Testimonial {
  author: string;
  quote: string;
}

const REAL_TESTIMONIALS: Testimonial[] = [
  {
    author: "@gotasdepensamientos2340",
    quote:
      "La fórmula 'Yo – Pienso – Necesito' me parece oro para conversaciones difíciles con clientes, porque pones el límite sin sonar arrogante. Gracias por explicarlo tan práctico.",
  },
  {
    author: "@carmenvera495",
    quote:
      "¡Gracias maestro! La voz es importante ya que es una herramienta que algunos olvidamos, me gustó mucho.",
  },
  {
    author: "@GustavoMontes-qi3sm",
    quote:
      "Muchas gracias mi estimado por tomarse el tiempo para enseñarnos todas estas joyas.",
  },
  {
    author: "@eliseo4071",
    quote:
      "Amigo tu contenido me parece increíble, ¡ya me hacía falta un canal de este contenido!",
  },
  {
    author: "@ViveEnSuPresencia",
    quote:
      "¡Gracias! Excelente video, necesitaba mejorar mi tono de voz y la articulación.",
  },
  {
    author: "@danielmimisaqui2870",
    quote:
      "Hola saludos, excelente tu video, me gustó, sin duda aprendí algo contigo.",
  },
  {
    author: "@carlosaguirre7276",
    quote: "Muy valiosa información, gracias.",
  },
  {
    author: "@antoniaperez6043",
    quote: "Gracias por tu excelente video.",
  },
  {
    author: "@HermanGonzález-i1j",
    quote: "Gracias por el vídeo, aprendí mucho.",
  },
  {
    author: "@javiercastaneda-lh8lz",
    quote:
      "Gracias por los videos, me están ayudando mucho a comunicarme con los demás.",
  },
  {
    author: "@JimmyChantre",
    quote:
      "Conexión emocional, un concepto algo confuso de entender pero en este video despeja mucho ese camino de lo que se debe hacer. Muchas gracias.",
  },
  {
    author: "@douglasriveroyanez5048",
    quote: "Estos videos, indiscutiblemente son oro molido.",
  },
  {
    author: "@ArtaxFujur",
    quote: "Tu lenguaje es bastante simple y fácil de entender, buen video.",
  },
  {
    author: "@brendaumpierrez3460",
    quote:
      "Soy docente y aprendí a captar la atención de mis alumnos. Como discursante, aplico esta técnica. Da mucho resultado... Gracias por ayudar a otros.",
  },
  {
    author: "@lerandoz",
    quote: "Excelente este canal... Siempre miro los vídeos.",
  },
  {
    author: "@isaaccuartt4831",
    quote: "Gracias por los consejos, me sirven.",
  },
  {
    author: "@josehernandez-lt4tj",
    quote: "Excelente presentación, muchas gracias, Maestro.",
  },
  {
    author: "@luisatasini2588",
    quote: "Súper útil, gracias.",
  },
  {
    author: "@danieldelafuente1992",
    quote: "Dios lo bendiga por enseñarnos a usar la voz.",
  },
  {
    author: "@RafaelColon-x3d",
    quote: "Gracias por tus videos explicativos.",
  },
];

export type TestimonialsPreset = "sin-miedo" | "protocolo" | "persuasion";

const PRESET_TOP_AUTHORS: Record<TestimonialsPreset, string[]> = {
  "sin-miedo": [
    "@carmenvera495",
    "@ViveEnSuPresencia",
    "@danieldelafuente1992",
    "@brendaumpierrez3460",
    "@javiercastaneda-lh8lz",
    "@JimmyChantre",
  ],
  protocolo: [
    "@gotasdepensamientos2340",
    "@ArtaxFujur",
    "@douglasriveroyanez5048",
    "@josehernandez-lt4tj",
    "@carlosaguirre7276",
    "@eliseo4071",
  ],
  persuasion: [
    "@GustavoMontes-qi3sm",
    "@gotasdepensamientos2340",
    "@isaaccuartt4831",
    "@luisatasini2588",
    "@danielmimisaqui2870",
    "@antoniaperez6043",
  ],
};

function orderTestimonials(preset: TestimonialsPreset): Testimonial[] {
  const priority = PRESET_TOP_AUTHORS[preset];
  const prioritized = priority
    .map((author) => REAL_TESTIMONIALS.find((t) => t.author === author))
    .filter((t): t is Testimonial => Boolean(t));
  const rest = REAL_TESTIMONIALS.filter((t) => !priority.includes(t.author));
  return [...prioritized, ...rest];
}

interface YouTubeTestimonialsProps {
  accentColor?: "orange" | "amber";
  orderPreset?: TestimonialsPreset;
  className?: string;
}

/**
 * Grilla de 20 comentarios reales de la comunidad en YouTube (@victormartinezpro),
 * priorizando primero los más afines a cada landing.
 */
export default function YouTubeTestimonials({
  accentColor = "amber",
  orderPreset = "sin-miedo",
  className = "",
}: YouTubeTestimonialsProps) {
  const items = orderTestimonials(orderPreset);
  const isOrange = accentColor === "orange";
  const headingClass = isOrange ? "text-orange-500" : "text-amber-400";
  const authorClass = isOrange ? "text-orange-400" : "text-amber-400";
  const cardClass = isOrange
    ? "bg-neutral-900 border-neutral-800"
    : "bg-[#111116] border-white/10";

  return (
    <div className={className}>
      <h3
        className={`text-xs sm:text-sm font-black ${headingClass} tracking-widest uppercase mb-6 text-center`}
      >
        Comentarios reales de nuestra comunidad en YouTube (@victormartinezpro)
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((item) => (
          <blockquote
            key={`${item.author}-${item.quote.slice(0, 20)}`}
            className={`${cardClass} border rounded-2xl p-6 flex flex-col justify-between text-left`}
          >
            <p className="text-sm text-neutral-300 leading-relaxed mb-4">
              &ldquo;{item.quote}&rdquo;
            </p>
            <footer className={`text-xs ${authorClass} font-semibold`}>
              {item.author} · YouTube
            </footer>
          </blockquote>
        ))}
      </div>
    </div>
  );
}
