import type { Metadata } from "next";
import ProtocoloLandingClient from "./ProtocoloLandingClient";

export const metadata: Metadata = {
  title: "Protocolo de Respuestas Inteligentes | Víctor Martínez Pro",
  description:
    "Deja de quedarte sin palabras ante preguntas difíciles, críticas o provocaciones. Aprende a responder con serenidad, criterio y autoridad.",
  alternates: {
    canonical:
      "https://victormartinezpro.com/protocolo-de-respuestas-inteligentes",
  },
};

export default function ProtocoloRespuestasPage() {
  return <ProtocoloLandingClient />;
}
