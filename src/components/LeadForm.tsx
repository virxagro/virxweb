"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { email } from "@/lib/site";

export default function LeadForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    setStatus("submitting");
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      setStatus(response.ok && String(result.success) === "true" ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="inquiry" role="status">
        <CircleCheck size={36} />
        <h3>¡Gracias por tu consulta!</h3>
        <p>Te vamos a contactar por WhatsApp.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} action={`https://formsubmit.co/${email}`} method="post" className="inquiry">
      <input type="hidden" name="_captcha" value="false" />
      <input type="hidden" name="_subject" value="Consulta desde la web de VIRX" />
      <input hidden name="_honey" autoComplete="off" />
      <div className="form-row">
        <label>Nombre
          <input name="Nombre" required autoComplete="name" pattern=".*\S.*" placeholder="Tu nombre" />
        </label>
        <label>WhatsApp
          <input name="WhatsApp" type="tel" required autoComplete="tel" pattern="(?=(?:\D*\d){8,15}\D*$)[0-9+\(\) \-]+" title="Ingresá entre 8 y 15 dígitos con código de área" placeholder="+54 9 …" />
        </label>
      </div>
      <label>Localidad y provincia
        <input name="Zona" required pattern=".*\S.*" placeholder="Ej. Tandil, Buenos Aires" />
      </label>
      <label>Mensaje (opcional)
        <textarea name="Mensaje" rows={3} placeholder="¿Qué te gustaría saber?" />
      </label>
      {status === "error" && (
        <p role="alert">No pudimos confirmar el envío. Volvé a intentar o escribinos a <a href={`mailto:${email}`}>{email}</a>.</p>
      )}
      <button className="button primary" disabled={status === "submitting"} type="submit">
        {status === "submitting" ? "Enviando…" : "Enviar consulta"} <ArrowUpRight size={19} />
      </button>
    </form>
  );
}
