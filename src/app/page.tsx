import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import StructuredData from "@/components/StructuredData";
import Image from "next/image";
import {
  ArrowDown, ArrowRight, ArrowUpRight, ChartColumn, Check, Clock, CloudRain, Fuel, Mail, Plus, RadioTower, Sun,
} from "lucide-react";
import PhonePreview from "@/components/PhonePreview";
import AppPreview from "@/components/AppPreview";
import FuelSavings from "@/components/FuelSavings";
import WhatsAppIcon from "@/components/WhatsAppButton";
import { email, panorama, productPhoto, siteUrl, whatsapp } from "@/lib/site";
import { getPosts, getSeo } from "@/lib/editorial";

const title = "VIRX | Pluviómetro inteligente para el campo argentino";
const description = "Medí la lluvia en tu lote con el pluviómetro solar VIRX. Consultá los milímetros, el historial y el estado del equipo desde tu celular.";

export const revalidate = 60;

export async function generateMetadata() {
  const seo = await getSeo("home");
  return pageMetadata({
    path: "/",
    title: seo?.title || title,
    description: seo?.description || description,
    image: { ...panorama, alt: seo?.heroAlt || panorama.alt },
    keywords: ["pluviómetro inteligente", "pluviómetro digital", "pluviómetro automático para el campo", "medición de lluvia", "agrotech Argentina"],
  });
}

const organization = {
  "@type": "Organization",
  "@id": siteUrl + "/#organizacion",
  name: "VIRX",
  url: siteUrl + "/",
  logo: siteUrl + "/virx.png",
  email,
};

const siteData = {
  "@graph": [
    organization,
    {
      "@type": "WebSite",
      "@id": siteUrl + "/#sitio",
      name: "VIRX",
      url: siteUrl + "/",
      inLanguage: "es-AR",
      publisher: { "@id": organization["@id"] },
    },
    {
      "@type": "Product",
      "@id": siteUrl + "/#pluviometro-virx",
      name: "Pluviómetro inteligente VIRX",
      description,
      image: siteUrl + productPhoto.src,
      brand: { "@type": "Brand", name: "VIRX" },
      manufacturer: { "@id": organization["@id"] },
      url: siteUrl + "/#producto",
    },
    {
      "@type": "WebPage",
      name: title,
      description,
      url: siteUrl + "/",
      inLanguage: "es-AR",
      isPartOf: { "@id": siteUrl + "/#sitio" },
      image: siteUrl + panorama.url,
    },
  ],
};

const features = [
  { icon: CloudRain, title: "Medición automática", detail: "Sensor de balancín" },
  { icon: Sun, title: "Energía solar", detail: "Panel y batería" },
  { icon: RadioTower, title: "Red celular", detail: "Sin necesidad de Wi-Fi" },
  { icon: ChartColumn, title: "Historial de lluvia", detail: "Por día, mes y año" },
];

const steps = [
  ["Instalá el equipo", "Elegí el punto del lote que querés monitorear, verificá la cobertura celular y nivelá el pluviómetro."],
  ["VIRX mide y transmite", "El embudo recoge la lluvia y el sensor de balancín mide cuántos milímetros cayeron. VIRX envía los registros por la red celular."],
  ["Consultá desde tu celular", "Abrí la app para ver cuánto llovió, cuándo llegó el último reporte y qué acumulado llevás en el mes."],
];

const questions = [
  ["¿Qué es un pluviómetro inteligente?", <>Es un equipo que mide la lluvia y te envía los registros a distancia. Con VIRX podés consultarlos en la app sin tener que ir a leer la escala ni pedirle a alguien que lo haga por vos. <Link href="/blog/que-es-un-pluviometro">Conocé cómo funciona un pluviómetro.</Link></>],
  ["¿Qué mide el pluviómetro VIRX?", "Mide la lluvia que cae justo donde instalás el equipo. Si llueve distinto en dos lotes, cada pluviómetro registra lo que pasó en su propio punto de medición."],
  ["¿Qué significa un registro de 10 mm?", <>Equivale a 10 litros de agua por metro cuadrado. En el blog te mostramos <Link href="/blog/cuanto-es-1-mm-de-lluvia">cómo interpretar los milímetros de lluvia</Link> con otros ejemplos.</>],
  ["¿Necesito Wi-Fi o electricidad en el campo?", "VIRX se alimenta con un panel solar y una batería. Para enviar los registros necesita cobertura de red celular en el punto de instalación."],
  ["¿Cada cuánto se actualizan los datos?", "La actualización depende del intervalo de reporte del equipo y de la cobertura celular. En la app podés ver la hora del último reporte recibido."],
  ["¿Qué precisión tiene el pluviómetro?", "La precisión sigue en validación a campo. La calibración, la nivelación y las condiciones de captación influyen en la medición."],
  ["¿Qué cambia respecto de un pluviómetro manual?", <>Con uno manual tenés que leer la escala, vaciar el recipiente y anotar el dato. VIRX registra la lluvia y la plataforma guarda los reportes recibidos. <Link href="/blog/pluviometro-manual-vs-inteligente">Compará los dos tipos de pluviómetro.</Link></>],
  ["¿Cuántos viajes al campo puedo evitar?", <>Si viajás dos veces por mes solo para leer el pluviómetro, podrías evitar 24 viajes al año. <a href="#ahorro">Calculá cuánto gastarías en gasoil</a> según tu recorrido y el consumo de tu vehículo.</>],
  ["¿Qué pasa después del primer año?", "El equipo es tuyo. La renovación cubre el servicio de datos y el acceso a la plataforma. Consultanos por el valor vigente."],
  ["¿Puedo distribuir VIRX en mi zona?", "Sí, recibimos consultas de distribuidores, cooperativas y empresas. Contanos desde dónde nos escribís y qué zona atendés."],
] as const;

export default async function Home() {
  const [seo, posts] = await Promise.all([getSeo("home"), getPosts()]);
  const experiences = posts.filter(post => post.fieldExperience).slice(0, 3);
  const graph = siteData["@graph"].map(item => item["@type"] === "WebPage"
    ? { ...item, name: seo?.title || title, description: seo?.description || description }
    : item);
  return (
    <div className="landing">
      <StructuredData data={{ "@graph": graph }} />
      <section className="hero" id="producto" aria-labelledby="headline">
        <picture className="hero-photo">
          <source media="(min-width: 761px)" srcSet={panorama.url} width={panorama.width} height={panorama.height} />
          <Image
            src={productPhoto.src}
            alt={seo?.heroAlt || productPhoto.alt}
            width={productPhoto.width}
            height={productPhoto.height}
            fetchPriority="high"
            loading="eager"
            sizes="100vw"
          />
        </picture>
        <div className="wrap">
          <div className="hero-copy">
            <p className="eyebrow">Pluviómetro inteligente VIRX</p>
            <h1 id="headline">La lluvia de<br /> tu campo,<br /> <span>en tu celular.</span></h1>
            <p className="intro">El pluviómetro inteligente para el campo argentino. Consultá la lluvia de tu lote desde el celular con un equipo solar y conexión celular, sin Wi-Fi.</p>
            <div className="hero-actions">
              <a className="button primary" href="#contacto" data-contact-channel="section" data-contact-placement="hero">Consultar precio <ArrowRight size={19} /></a>
              <a className="button outline" href="#como-funciona">Cómo funciona <ArrowDown size={18} /></a>
            </div>
          </div>
        </div>
      </section>
      <div className="feature-band">
        <ul className="wrap features">
          {features.map(({ icon: Icon, title, detail }) => (
            <li key={title}>
              <Icon strokeWidth={1.55} aria-hidden="true" />
              <div><strong>{title}</strong><span>{detail}</span></div>
            </li>
          ))}
        </ul>
      </div>

      <section id="como-funciona" className="wrap block-space split">
        <div className="device">
          <Image src={productPhoto.src} fill sizes="(max-width: 760px) 100vw, 55vw" alt={seo?.productAlt || "Detalle del nivel y el panel solar del VIRX"} />
        </div>
        <div>
          <p className="eyebrow">Cómo funciona</p>
          <h2>Del lote a tu celular <span>en tres pasos.</span></h2>
          <ol className="steps">
            {steps.map(([label, detail]) => (
              <li key={label}><h3>{label}</h3><p>{detail}</p></li>
            ))}
          </ol>
          <details className="components">
            <summary>Ver componentes del sistema <Plus size={19} aria-hidden="true" /></summary>
            <ul>
              <li>Embudo de captación y sensor de balancín.</li>
              <li>Unidad electrónica que procesa los registros y los transmite por la red celular.</li>
              <li>Panel solar y batería para alimentar el equipo.</li>
              <li>Soporte y nivel de burbuja para la instalación.</li>
              <li>App VIRX para consultar los reportes y el historial.</li>
            </ul>
          </details>
        </div>
      </section>

      <section id="app" className="app-section">
        <div className="wrap block-space split">
          <div>
            <p className="eyebrow">La app VIRX</p>
            <h2>Antes de salir, mirá <span>cuánto llovió.</span></h2>
            <p>Consultá el último reporte, revisá el estado del equipo y <Link href="/blog/historial-de-lluvias">compará tu historial de lluvias</Link>.</p>
            <AppPreview />
          </div>
          <PhonePreview />
        </div>
      </section>

      <section id="ahorro" className="wrap block-space split savings" aria-labelledby="savings-title">
        <div>
          <p className="eyebrow">Ahorro en traslados</p>
          <h2 id="savings-title">¿Ir al campo solo para <span>ver cuánto llovió?</span></h2>
          <p>Después de una tormenta, abrí la app desde casa. En el celular ves cuántos milímetros cayeron en tu lote y a qué hora llegó el último reporte.</p>
          <ul className="benefits">
            <li>
              <Clock aria-hidden="true" />
              <div>
                <h3>Organizá el día antes de salir</h3>
                <p>Si el camino está embarrado, podés esperar a que mejore sin quedarte con la duda ni depender de que alguien vaya a medir.</p>
              </div>
            </li>
            <li>
              <Fuel aria-hidden="true" />
              <div>
                <h3>Menos gasoil y desgaste</h3>
                <p>Si el lote está a 40 km de tu casa, cada ida y vuelta que evitás son 80 km menos de camioneta. Calculá cuánto gasoil representa en tu caso.</p>
              </div>
            </li>
          </ul>
        </div>
        <FuelSavings />
      </section>

      <section id="precio" className="wrap block-space offer">
        <div>
          <p className="eyebrow">Equipo y servicio</p>
          <h2>VIRX con <span>un año de servicio.</span></h2>
          <p>¿Sos productor o trabajás en una empresa agrícola o cooperativa? Contanos cuántos puntos querés medir y te cotizamos los equipos para tu zona.</p>
          <a href="#contacto" className="button primary" data-contact-channel="section" data-contact-placement="offer">Pedir cotización <ArrowUpRight size={19} /></a>
        </div>
        <div>
          <ul>
            {["Pluviómetro VIRX con panel solar y batería", "12 meses de conectividad celular", "Acceso a la app y al historial de lluvia"].map(item => (
              <li key={item}><Check size={20} aria-hidden="true" />{item}</li>
            ))}
          </ul>
          <p>Desde el segundo año, renovás la conectividad y el acceso a la app con una suscripción anual.</p>
        </div>
      </section>

      <section id="nosotros" className="story" aria-labelledby="story-title">
        <div className="wrap block-space split">
          <div className="story-photo">
            <Image src="/virx-marca.webp" alt={seo?.storyAlt || "Logo de VIRX en relieve con gotas de lluvia"} fill sizes="(max-width: 760px) 92vw, (min-width: 1490px) 589px, 44vw" />
          </div>
          <div className="story-copy">
            <div>
              <p className="eyebrow">Nosotros</p>
              <h2 id="story-title">Tecnología creada para <span>una necesidad real.</span></h2>
              <p>¿Cuánto habrá llovido en el campo? Esa pregunta, que nos hacíamos en casa después de cada tormenta, dio origen a VIRX, un proyecto familiar argentino.</p>
              <p>Para saberlo teníamos que viajar hasta el lote o pedirle a alguien que leyera el pluviómetro. Por eso desarrollamos un equipo que mide la lluvia en el campo y nos deja consultar el dato desde casa.</p>
              <p><strong>Valentino Ottaviano</strong> está a cargo de comercial y marketing. <strong>Bautista Ottaviano</strong> trabaja en producto y tecnología.</p>
            </div>
            <div className="story-goals">
              <div>
                <h3>Misión</h3>
                <p>Que cada productor pueda consultar la lluvia de su campo de forma simple, esté donde esté.</p>
              </div>
              <div>
                <h3>Visión</h3>
                <p>Ampliar la red de pluviómetros en las zonas productivas de Argentina para que más campos cuenten con registros propios.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {experiences.length > 0 && (
        <section id="experiencias" className="wrap block-space" aria-labelledby="field-heading">
          <h2 id="field-heading">Experiencias <span>en campo.</span></h2>
          <ul className="mt-6 space-y-4">{experiences.map(post => (
            <li key={post.slug}>
              <Link className="text-virx-cyan underline" href={`/blog/${post.slug}`}>{post.title}</Link>
            </li>
          ))}</ul>
        </section>
      )}
      <section id="faq" className="wrap block-space questions">
        <h2>Preguntas <span>frecuentes</span></h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<Plus aria-hidden="true" size={21} /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="contacto" className="contact" aria-labelledby="contact-title">
        <div className="wrap block-space">
          <p className="eyebrow">Contacto</p>
          <h2 id="contact-title">Consultá el <span>precio de VIRX.</span></h2>
          <p>Contanos en qué localidad y provincia está tu lote. Te asesoramos sobre cobertura, precio y disponibilidad.</p>
          <div className="contact-actions">
            <a className="button primary" href={whatsapp} target="_blank" rel="noopener noreferrer"
              data-contact-channel="whatsapp" data-contact-placement="contact">
              <WhatsAppIcon /> Escribinos por WhatsApp
            </a>
            <a className="button outline" href={`mailto:${email}`} data-contact-channel="email" data-contact-placement="contact">
              <Mail size={20} aria-hidden="true" /> {email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
