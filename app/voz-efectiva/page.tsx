import { WaitlistLandingView } from "@/components/waitlist/WaitlistLandingView";

export const metadata = {
  title: "VOZ EFECTIVA — Acceso Anticipado | Víctor Martínez",
  description:
    "Analiza tu voz con datos objetivos y entrena claridad, ritmo y presencia. Próximo lanzamiento Starter — USD 12/mes.",
};

export default function VozEfectivaLandingPage() {
  return <WaitlistLandingView defaultSource="web" />;
}
