"use client";

import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

const example = { distance: "40", trips: "2", consumption: "10", price: "1500" };
const fields = [
  { id: "distance", label: "Distancia de ida", unit: "km" },
  { id: "trips", label: "Viajes que evitás al mes", unit: "viajes" },
  { id: "consumption", label: "Consumo medio", unit: "L/100 km" },
  { id: "price", label: "Precio del gasoil", unit: "ARS/L" },
] as const;

const number = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

function readValue(raw: string) {
  // Acepta tanto 1.500,50 como 1500.50.
  const value = raw.trim();
  const localized = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(value);
  const normalized = (localized ? value.replaceAll(".", "") : value).replace(",", ".");
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : NaN;
}

export default function FuelSavings() {
  const [values, setValues] = useState(example);
  const edited = useRef(false);
  const invalid = fields.filter(({ id }) => {
    const n = readValue(values[id]);
    return !Number.isFinite(n) || (id === "trips" ? !Number.isInteger(n) : n <= 0);
  });
  const trips = readValue(values.trips) * 12;
  const km = 2 * readValue(values.distance) * trips;
  const liters = km * readValue(values.consumption) / 100;
  const pesos = liters * readValue(values.price);

  return (
    <div className="calculator" role="group" aria-labelledby="fuel-heading">
      <div className="calc-heading">
        <h3 id="fuel-heading">Calculá tu ahorro</h3>
        <button type="button" onClick={() => { edited.current = false; setValues(example); }}>
          <RotateCcw size={15} aria-hidden="true" /> Restablecer
        </button>
      </div>
      <p>Reemplazá los valores de ejemplo por los tuyos.</p>
      <div className="calc-fields">
        {fields.map(({ id, label, unit }) => (
          <label key={id}>
            {label}
            <span>
              <input
                name={id}
                autoComplete="off"
                inputMode={id === "trips" ? "numeric" : "decimal"}
                maxLength={10}
                value={values[id]}
                aria-invalid={invalid.some(field => field.id === id)}
                onBlur={() => {
                  if (!edited.current || invalid.length) return;
                  edited.current = false;
                  document.dispatchEvent(new Event("virx:calculator-complete"));
                }}
                onChange={event => {
                  edited.current = true;
                  setValues({ ...values, [id]: event.target.value });
                  if (event.target.value !== values[id] && Number.isFinite(readValue(event.target.value))) {
                    document.dispatchEvent(new Event("virx:calculator-use"));
                  }
                }}
              />
              {unit}
            </span>
          </label>
        ))}
      </div>
      <output aria-live="polite" aria-atomic="true">
        {invalid.length ? (
          <span className="calc-error">
            {invalid[0].id === "trips"
              ? "Ingresá una cantidad entera de viajes, desde cero."
              : "Completá el campo marcado con un valor mayor que cero."}
          </span>
        ) : (
          <>
            <span>Ahorro anual estimado en gasoil</span>
            <strong>ARS {number.format(pesos)}</strong>
            <span>{number.format(trips)} viajes · {number.format(km)} km · {number.format(liters)} L</span>
          </>
        )}
      </output>
      <small>El cálculo incluye solo el combustible de los viajes de ida y vuelta que evitás. No descuenta el costo del equipo ni del servicio.</small>
    </div>
  );
}
