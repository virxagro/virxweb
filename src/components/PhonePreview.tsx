import Image from "next/image";
import {
  AlertTriangle, BatteryCharging, Bell, BellRing, CalendarDays, ChevronDown, Clock3,
  Cpu, CreditCard, History, House, RefreshCw, Sun, Wifi,
} from "lucide-react";
import { panorama } from "@/lib/site";
import styles from "./PhonePreview.module.css";

const periods = [["Ayer", "3,8"], ["7 días", "11,6"], ["Este mes", "11,6"]];
const menu = [
  { icon: House, label: "Inicio" }, { icon: Cpu, label: "Equipos" },
  { icon: History, label: "Historial" }, { icon: AlertTriangle, label: "Alertas" },
  { icon: CreditCard, label: "Plan" },
];

export default function PhonePreview() {
  return (
    <div className="phone" role="img" aria-label="Ejemplo de inicio de la app VIRX. La Norma está en línea. Hoy no registró lluvia, ayer cayeron 3,8 mm y en siete días se acumularon 11,6 mm.">
      <div className={styles.frame} aria-hidden="true">
        <div className={styles.display}>
          <Image className={styles.field} src={panorama.url} alt="" width={panorama.width} height={panorama.height} unoptimized loading="lazy" />
          <div className={styles.top}>
            <Image src="/virx.png" alt="" width={110} height={38} />
            <Bell /><b>O</b>
          </div>
          <div className={styles.station}>
            <i /> La Norma <span><BatteryCharging />99%</span><ChevronDown />
          </div>
          <div className={styles.alerts}><span><BellRing /> Alertas activas</span><RefreshCw /></div>
          <div className={styles.today}>
            <div className={styles.gauge}>
              <div><Image src="/virx.png" alt="" width={110} height={38} /><Sun /></div>
              <div>{[10, 8, 6, 4, 2, 0].map(mark => <span key={mark}>– {mark}</span>)}</div>
            </div>
            <div className={styles.value}><b>Hoy</b><strong>0,0<small> mm</small></strong>Sin lluvia registrada hoy</div>
            <div className={styles.online}><Wifi /> Equipo en línea <Clock3 /> <span>Último reporte 03:19</span></div>
          </div>
          <div className={styles.periods}>
            {periods.map(([label, mm]) => (
              <div key={label}><span><CalendarDays />{label}</span><strong>{mm}<small> mm</small></strong></div>
            ))}
          </div>
          <div className={styles.row}>Estado del equipo <ChevronDown /></div>
          <div className={styles.row}>Más datos y últimas lluvias recibidas <ChevronDown /></div>
          <div className={styles.bottom}>
            {menu.map(({ icon: Icon, label }) => <div key={label}><Icon />{label}</div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
