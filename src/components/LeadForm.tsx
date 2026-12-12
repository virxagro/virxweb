"use client";

import type { FormEvent } from "react";
import { inquiryMessage, whatsappLink, whatsappNumber } from "@/lib/contact";
import WhatsAppIcon from "./WhatsAppButton";

export default function LeadForm() {
  function openChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    const message = inquiryMessage(
      (fields.namedItem("contact-name") as HTMLInputElement).value,
      (fields.namedItem("contact-zone") as HTMLInputElement).value,
      (fields.namedItem("text") as HTMLTextAreaElement).value,
    );
    window.location.assign(whatsappLink(message));
  }

  return (
    <form className="inquiry" onSubmit={openChat} aria-label="Consulta por WhatsApp"
      action={"https://wa.me/" + whatsappNumber} method="get">
      <label>Nombre
        <input id="contact-name" autoComplete="name" required pattern=".*\S.*" maxLength={80} placeholder="Tu nombre" />
      </label>
      <label>Localidad y provincia
        <input id="contact-zone" autoComplete="address-level2" required pattern=".*\S.*" maxLength={120} placeholder="Ej. Tandil, Buenos Aires" />
      </label>
      <label>Mensaje (opcional)
        <textarea name="text" rows={3} maxLength={500} placeholder="¿Qué te gustaría saber?" />
      </label>
      <button type="submit" className="button primary">
        <WhatsAppIcon /> Continuar en WhatsApp
      </button>
      <p className="form-hint">Se abre el chat con tu consulta lista. Tocá <strong>Enviar</strong> en WhatsApp para que nos llegue.</p>
    </form>
  );
}
