"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { email, whatsapp } from "@/lib/site";
import { roles, subject, validPhone } from "@/lib/contact";

export default function LeadForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "invalid" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    const form = event.currentTarget;
    const phone = form.elements.namedItem("WhatsApp") as HTMLInputElement;
    if (!validPhone(phone.value)) {
      phone.setCustomValidity("Ingresá entre 8 y 15 dígitos, con el código de área.");
      phone.reportValidity();
      return;
    }
    const fields = Object.fromEntries(new FormData(form));
    setStatus("submitting");
    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const result = await response.json();
      if (response.status === 400) setStatus("invalid");
      else setStatus(response.ok && result.success === true ? "success" : "error");
    } catch {
      setStatus("error");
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

  const sending = status === "submitting";
  return (
    <form onSubmit={handleSubmit} action={"https://formsubmit.co/" + email} method="post" className="inquiry">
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
      {status === "invalid" && <p role="alert">Revisá el correo y el número de WhatsApp antes de volver a enviar.</p>}
      {status === "error" && (
        <p role="alert">No pudimos confirmar el envío. Tus datos siguen en el formulario. Podés reintentar o escribirnos por <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a> o a <a href={"mailto:" + email}>{email}</a>.</p>
      )}
      <button className="button primary" disabled={sending} type="submit">
        {sending ? "Enviando…" : "Quiero conocer VIRX"} <ArrowUpRight size={19} />
      </button>
    </form>
  );
}
