export const whatsappNumber = "5492262591674";

export function whatsappLink(text = "¡Hola! Me interesa el pluviómetro VIRX. ¿Me pasan información sobre el precio y la disponibilidad?") {
  return "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(text);
}

export function inquiryMessage(name: string, location: string, message: string) {
  const sentence = (value: string) => /[.!?…]$/.test(value) ? value : value + ".";
  return [
    sentence("¡Hola! Soy " + name.trim()),
    sentence("Quiero consultar el precio y la cobertura de VIRX para " + location.trim()),
    message.trim(),
  ].filter(Boolean).join("\n");
}

export function validPhone(value: string) {
  const number = value.trim().replace(/[\s().\u200e\u200f\u2010-\u2015\u2212-]/g, "");
  return /^\+?\d{8,15}$/.test(number);
}
