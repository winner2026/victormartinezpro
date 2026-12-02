import type { Metadata } from "next";
import PersuasionLandingClient from "./PersuasionLandingClient";

export const metadata: Metadata = {
  title: "Negociación y Persuasión | Víctor Martínez Pro",
  description:
    "Potentes Disparadores de Ventas: Persuade a tus Clientes para Comprar. Aprende los 6 disparadores, psicología inversa, prueba social y autoridad.",
};

export default function NegociacionPersuasionPage() {
  return <PersuasionLandingClient />;
}
