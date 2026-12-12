"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { inquiryMessage, validPhone, whatsappLink, whatsappNumber } from "@/lib/contact";
import WhatsAppIcon from "./WhatsAppButton";

// Web3Forms publica esta clave en el formulario. Sin ella, el contacto va directo al chat.
const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
const endpoint = "https://api.web3forms.com/submit";

function openChat(form: HTMLFormElement) {
  const fields = form.elements;
  const message = inquiryMessage(
    (fields.namedItem("contact-name") as HTMLInputElement).value,
    (fields.namedItem("contact-zone") as HTMLInputElement).value,
    (fields.namedItem("contact-message") as HTMLTextAreaElement).value,
  );
  window.location.assign(whatsappLink(message));
}

export default function LeadForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const sending = status === "sending";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    if (!accessKey) return openChat(form);

    const phone = form.elements.namedItem("WhatsApp") as HTMLInputElement;
    if (!validPhone(phone.value)) {
      phone.setCustomValidity("Ingresá entre 8 y 15 dígitos, con el código de área.");
      phone.reportValidity();
      return;
    }
    const data = new FormData(form);
    if (data.has("botcheck")) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    setStatus("sending");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
        signal: controller.signal,
      });
      const result = await response.json();
      setStatus(response.ok && result?.success === true ? "success" : "error");
    } catch {
      setStatus("error");
    } finally {
      window.clearTimeout(timer);
    }
  }

  if (status === "success") {
    return (
      <div className="inquiry" role="status">
        <CircleCheck aria-hidden="true" size={36} />
        <h3>¡Gracias por tu consulta!</h3>
        <p>Te vamos a contactar por WhatsApp.</p>
      </div>
    );
  }

  return (
    <form className="inquiry" onSubmit={submit} aria-label="Consulta sobre VIRX"
      action={accessKey ? endpoint : "https://wa.me/" + whatsappNumber} method={accessKey ? "post" : "get"}>
      {accessKey && (
        <>
          <input type="hidden" name="access_key" value={accessKey} />
          <input type="hidden" name="subject" value="Nueva consulta desde la web de VIRX" />
          <input type="hidden" name="from_name" value="VIRX Web" />
          <input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off" />
        </>
      )}
      <fieldset disabled={sending}>
        <div className={accessKey ? "form-row" : undefined}>
          <label>Nombre
            <input id="contact-name" name={accessKey ? "Nombre" : undefined} autoComplete="name"
              required pattern=".*\S.*" maxLength={80} placeholder="Tu nombre" />
          </label>
          {accessKey && (
            <label>WhatsApp
              <input name="WhatsApp" type="tel" required autoComplete="tel" maxLength={40}
                onInput={event => event.currentTarget.setCustomValidity("")} placeholder="+54 9 2262 123456" />
            </label>
          )}
        </div>
        <label>Localidad y provincia
          <input id="contact-zone" name={accessKey ? "Zona" : undefined} autoComplete="address-level2"
            required pattern=".*\S.*" maxLength={120} placeholder="Ej. Tandil, Buenos Aires" />
        </label>
        <label>Mensaje (opcional)
          <textarea id="contact-message" name={accessKey ? "Mensaje" : "text"} rows={3} maxLength={500} placeholder="¿Qué te gustaría saber?" />
        </label>
      </fieldset>
      {status === "error" && (
        <>
          <p role="alert">No pudimos confirmar el envío. Podés reintentar o continuar con tu consulta en WhatsApp.</p>
          <button type="button" className="button outline" onClick={event => openChat(event.currentTarget.form!)}>
            <WhatsAppIcon /> Continuar en WhatsApp
          </button>
        </>
      )}
      <button type="submit" className="button primary" disabled={sending}>
        {accessKey ? (
          <>{sending ? "Enviando…" : status === "error" ? "Reintentar envío" : "Enviar consulta"} <ArrowUpRight size={19} /></>
        ) : (
          <><WhatsAppIcon /> Continuar en WhatsApp</>
        )}
      </button>
      {!accessKey && <p className="form-hint">Se abre el chat con tu consulta lista. Tocá <strong>Enviar</strong> en WhatsApp para que nos llegue.</p>}
    </form>
  );
}
