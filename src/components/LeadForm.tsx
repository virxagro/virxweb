"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { email, whatsapp } from "@/lib/site";
import { roles, subject, validPhone } from "@/lib/contact";

export default function LeadForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "waiting" | "success" | "error">("idle");
  const contact = useRef<HTMLFormElement>(null);
  const sending = status === "submitting" || status === "waiting";

  function openWhatsApp() {
    if (!contact.current) return;
    const lines = ["Hola, quiero consultar por VIRX."];
    for (const [name, value] of new FormData(contact.current)) {
      if (!name.startsWith("_") && value) lines.push(name.replace("_", " ") + ": " + value);
    }
    const url = new URL(whatsapp);
    url.searchParams.set("text", lines.join("\n"));
    window.open(url.href, "_blank", "noopener,noreferrer");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const phone = form.elements.namedItem("WhatsApp") as HTMLInputElement;
    if (!validPhone(phone.value)) {
      phone.setCustomValidity("Ingresá entre 8 y 15 dígitos, con el código de área.");
      phone.reportValidity();
      return;
    }
    const fields = new FormData(form);
    const controller = new AbortController();
    const waiting = window.setTimeout(() => setStatus("waiting"), 10000);
    const timeout = window.setTimeout(() => controller.abort(), 90000);
    setStatus("submitting");
    try {
      const response = await fetch("https://formsubmit.co/ajax/" + email, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fields,
        signal: controller.signal,
      });
      const result = await response.json();
      const confirmed = response.ok && (result.success === true || result.success === "true");
      setStatus(confirmed ? "success" : "error");
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(waiting);
      clearTimeout(timeout);
    }
  }

  if (status === "success") {
    return (
      <div className="inquiry" role="status">
        <CircleCheck size={36} />
        <h3>¡Consulta recibida!</h3>
        <p>Nos vamos a comunicar con vos para brindarte más información sobre VIRX.</p>
      </div>
    );
  }

  return (
    <form ref={contact} onSubmit={handleSubmit} action={"https://formsubmit.co/" + email} method="post" className="inquiry">
      <input type="hidden" name="_captcha" value="false" />
      <input type="hidden" name="_subject" value={subject} />
      <input hidden name="_honey" autoComplete="off" />
      <fieldset disabled={sending} aria-label="Datos de la consulta">
        <div className="form-row">
          <label>Nombre completo
            <input name="Nombre" required maxLength={120} autoComplete="name" pattern=".*\S.*" placeholder="Juan Pérez" />
          </label>
          <label>WhatsApp
            <input name="WhatsApp" type="tel" required autoComplete="tel" maxLength={40}
              onInput={event => event.currentTarget.setCustomValidity("")} placeholder="+54 9 2262 123456" />
          </label>
        </div>
        <label>Correo electrónico
          <input name="email" type="email" required maxLength={254} autoComplete="email"
            pattern=".+@.+\..+" title="Ingresá tu correo completo" placeholder="juan@ejemplo.com" />
        </label>
        <div className="form-row">
          <label>Localidad
            <input name="Localidad" required maxLength={120} autoComplete="address-level2" pattern=".*\S.*" placeholder="Tandil" />
          </label>
          <label>Provincia
            <input name="Provincia" required maxLength={120} autoComplete="address-level1" pattern=".*\S.*" placeholder="Buenos Aires" />
          </label>
        </div>
        <div className="form-row">
          <label>¿Tenés campo?
            <select name="Tiene_Campo" defaultValue="">
              <option value="">Elegí</option>
              {roles.map(role => <option key={role}>{role}</option>)}
            </select>
          </label>
          <label>Hectáreas (opcional)
            <input name="Hectareas" inputMode="decimal" maxLength={40} placeholder="Ej. 500" />
          </label>
        </div>
        <label>Mensaje (opcional)
          <textarea name="Mensaje" rows={3} maxLength={2000} placeholder="¿Qué te gustaría saber?" />
        </label>
      </fieldset>
      {status === "waiting" && <p role="status">El envío está tardando un poco. Esperá la confirmación sin cerrar esta página.</p>}
      {status === "error" && (
        <>
          <p role="alert">No pudimos confirmar el envío. Podés reintentar, continuar con tus datos en WhatsApp o escribir a <a href={"mailto:" + email}>{email}</a>.</p>
          <button type="button" className="button outline" onClick={openWhatsApp}>Continuar en WhatsApp</button>
        </>
      )}
      <button className="button primary" disabled={sending} type="submit">
        {sending ? "Enviando…" : status === "error" ? "Reintentar envío" : "Quiero conocer VIRX"} <ArrowUpRight size={19} />
      </button>
    </form>
  );
}
