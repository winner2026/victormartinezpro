import type { Metadata } from "next";
import SinMiedoLandingClient from "./SinMiedoLandingClient";

export const metadata: Metadata = {
  title: "Sin Miedo a Hablar | Curso Online - Víctor Martínez Pro",
  description:
    "Deja de callarte por miedo a hablar. Aprende a desactivar los bloqueos, controlar los nervios con la respiración y proyectar una voz firme y clara.",
};

export default function SinMiedoSalesPage() {
  return <SinMiedoLandingClient />;
}
