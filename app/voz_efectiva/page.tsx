import { permanentRedirect } from "next/navigation";

/**
 * Redirección permanente HTTP 308 desde la ruta heredada /voz_efectiva hacia la URL canónica /.
 */
export default function VozEfectivaRedirectPage() {
  permanentRedirect("/");
}
