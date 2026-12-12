import { roles, subject, validPhone } from "@/lib/contact";
import { email, siteUrl } from "@/lib/site";

export const maxDuration = 60;

function failure(status: number) {
  return Response.json({ success: false }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") || new URL(request.url).host;
  if (origin && origin !== siteUrl && origin !== "https://" + host && origin !== "http://" + host) {
    return failure(403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) return failure(415);
  if (Number(request.headers.get("content-length")) > 32768) return failure(413);

  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object" || Array.isArray(input) || input._honey) return failure(400);
  const field = (name: string) => typeof input[name] === "string" ? input[name].trim() : "";
  const fields = {
    Nombre: field("Nombre"),
    WhatsApp: field("WhatsApp"),
    email: field("email"),
    Localidad: field("Localidad"),
    Provincia: field("Provincia"),
    Tiene_Campo: field("Tiene_Campo"),
    Hectareas: field("Hectareas"),
    Mensaje: field("Mensaje"),
  };

  if (!fields.Nombre || !fields.Localidad || !fields.Provincia || !validPhone(fields.WhatsApp)
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)
    || (fields.Tiene_Campo && !roles.includes(fields.Tiene_Campo))
    || Object.entries(fields).some(([key, value]) => key === "Mensaje"
      ? value.length > 2000 : value.length > 254 || /[\r\n]/.test(value))) {
    return failure(400);
  }

  // Solo se reenvían los campos previstos. El visitante no puede elegir destinatarios.
  try {
    const response = await fetch("https://formsubmit.co/ajax/" + email, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: siteUrl,
        Referer: siteUrl + "/",
      },
      body: JSON.stringify({ ...fields, _subject: subject, _captcha: "false" }),
      signal: AbortSignal.timeout(45000),
      redirect: "error",
    });
    const receipt = await response.json().catch(() => null);
    if (!response.ok || !(receipt?.success === true || receipt?.success === "true")) {
      console.error("FormSubmit no confirmó la consulta", { status: response.status, json: !!receipt });
      return failure(502);
    }
    return Response.json({ success: true });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    console.error("Error de conexión con FormSubmit", { timeout });
    return failure(timeout ? 504 : 502);
  }
}
