import Link from "next/link";
import { email } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/privacidad",
  title: "Privacidad y cookies | VIRX",
  description: "Cómo VIRX usa la medición de visitas y cómo podés administrar tus preferencias de privacidad.",
  keywords: [],
});

export default function PrivacyPage() {
  return (
    <article className="wrap block-space">
      <div className="mx-auto max-w-2xl space-y-5 text-slate-200">
        <h1 className="text-4xl font-bold text-white">Privacidad y cookies</h1>
        <p>Este aviso describe el tratamiento de datos en el sitio público de VIRX.</p>
        <h2 className="pt-4 text-xl font-bold text-white">Consultas comerciales</h2>
        <p>Si nos escribís por correo o WhatsApp, usamos el mensaje y los datos que nos compartís para responder tu consulta. Al seguir un enlace a WhatsApp se aplica también la política de privacidad de ese servicio.</p>
        <h2 className="pt-4 text-xl font-bold text-white">Preferencias y medición</h2>
        <p>Guardamos tu elección de cookies en el almacenamiento del navegador. Si permitís analítica, usamos Google Tag Manager y Google Analytics 4 para entender cuántas visitas reciben las páginas y qué enlaces y funciones se usan. Google puede procesar información del navegador, de la visita y cookies de medición.</p>
        <p>Si permitís marketing, usamos Meta Pixel para medir visitas, visualizaciones del producto, lecturas del blog y clics de contacto por WhatsApp. Meta puede procesar información del dispositivo, de la visita y cookies de medición. Los mensajes que nos envíes, tu correo y tu número de teléfono quedan fuera de los eventos del sitio.</p>
        <p>Podés cambiar la elección para este navegador desde <strong>Preferencias de cookies</strong> al pie de la página. También podés borrar las cookies y los datos del sitio desde tu navegador.</p>
        <p><a className="underline" href="https://policies.google.com/technologies/partner-sites?hl=es">Cómo usa Google los datos de los sitios que utilizan sus servicios</a></p>
        <p><a className="underline" href="https://www.facebook.com/privacy/policy/">Política de privacidad de Meta</a></p>
        <h2 className="pt-4 text-xl font-bold text-white">Contacto</h2>
        <p>Para consultas sobre privacidad o para solicitar acceso, rectificación o eliminación de tus datos, escribinos a <a className="underline" href={`mailto:${email}`}>{email}</a>.</p>
        <Link className="inline-block underline" href="/">Volver al inicio</Link>
      </div>
    </article>
  );
}
