"use client";

import { useState } from "react";
import { Battery, CalendarDays, CloudRain, Droplets, Radio, Signal, TrendingUp } from "lucide-react";
import styles from "./AppPreview.module.css";

const views = [
  { name: "Historial", text: "Elegí un período para ver el acumulado, el promedio diario y el día que más llovió." },
  { name: "Gráficos", text: "Compará la lluvia por día, mes o año. Tocá una barra para ver el registro de ese día." },
  { name: "Equipo", text: "Revisá la carga de la batería, la señal y cuándo llegó el último reporte de tu equipo." },
];

const stats = [
  { label: "Acumulado", value: "11,6", unit: "mm", icon: CloudRain, color: "#35e1b4" },
  { label: "Promedio", value: "1,7", unit: "mm/día", icon: CalendarDays, color: "#f1f7ff" },
  { label: "Máximo diario", value: "6,7", unit: "mm", icon: TrendingUp, color: "#ffc965" },
  { label: "Días con lluvia", value: "3", unit: "de 7", icon: Droplets, color: "var(--cyan)" },
];

const week = [
  ["Lunes", 0], ["Martes", 6.7], ["Miércoles", 0], ["Jueves", 1.1],
  ["Viernes", 0], ["Sábado", 3.8], ["Domingo", 0],
] as const;

function reading(index: number) {
  const [day, mm] = week[index];
  return day + " · " + mm.toFixed(1).replace(".", ",") + " mm";
}

function RainChart() {
  const [selected, setSelected] = useState(1);
  return (
    <div className={styles.chart}>
      <strong aria-live="polite">{reading(selected)}</strong>
      <div className={styles.bars} role="group" aria-label="Lluvia de los últimos siete días">
        {week.map(([day, mm], i) => (
          <button key={day} type="button" aria-label={reading(i)} aria-pressed={selected === i}
            onClick={() => setSelected(i)}>
            <span style={{ height: (mm / 10) * 100 + "%" }} />
            {day.slice(0, 3)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Equipment() {
  return (
    <div className={styles.equipment}>
      <div><strong>La Norma</strong><span><Radio /> En línea</span></div>
      <div className={styles.levels}>
        <div><span><Battery /> Batería</span><strong>99 %</strong><meter aria-label="Batería" value={99} max={100} /></div>
        <div><span><Signal /> Señal 4G</span><strong>58 %</strong><meter aria-label="Señal" value={58} max={100} /></div>
      </div>
      <span>Último reporte hace 7 horas</span>
    </div>
  );
}

export default function AppPreview() {
  const [view, setView] = useState(0);
  return (
    <div className="app-preview">
      <div className="view-switch" role="group" aria-label="Vistas de la aplicación">
        {views.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={view === i} aria-controls="app-view"
            onClick={() => setView(i)}>{name}</button>
        ))}
      </div>
      <div id="app-view" className={styles.preview}>
        {/* Las tres vistas comparten la misma celda para reservar la altura de la más alta. */}
        <div className={styles.stack} aria-live="polite">
          {views.map(({ name, text }, i) => <p key={name} aria-hidden={view !== i}>{text}</p>)}
        </div>
        <div className={`app-screen ${styles.stack}`}>
          <div className={styles.stats} aria-hidden={view !== 0}>
            {stats.map(({ label, value, unit, icon: Icon, color }) => (
              <div key={label}>
                <span>{label}<Icon style={{ color }} /></span>
                <strong style={{ color }}>{value} <small>{unit}</small></strong>
              </div>
            ))}
          </div>
          <div aria-hidden={view !== 1} inert={view !== 1}><RainChart /></div>
          <div aria-hidden={view !== 2}><Equipment /></div>
        </div>
      </div>
      <small>Vistas ilustrativas de la app VIRX con datos de ejemplo.</small>
    </div>
  );
}
