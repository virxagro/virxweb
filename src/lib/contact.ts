export const subject = "¡Nuevo lead desde la web de VIRX!";

export const roles = ["Sí, soy productor/dueño", "No, asesoro o presto servicios", "Otro"];

export function phoneDigits(value: string) {
  return value.trim().replace(/[\s().\u200e\u200f\u2010-\u2015\u2212-]/g, "");
}

export function validPhone(value: string) {
  return /^\+?\d{8,15}$/.test(phoneDigits(value));
}
