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
