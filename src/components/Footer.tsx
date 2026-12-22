import Image from "next/image";
import Link from "next/link";
import { email, navigation } from "@/lib/site";
import Marketing from "./Marketing";

export default function Footer() {
  const containerId = process.env.NEXT_PUBLIC_GTM_ID?.trim();
  const metaId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  const gtm = containerId && /^GTM-[A-Z0-9]+$/.test(containerId) ? containerId : undefined;
  const pixel = metaId && /^\d+$/.test(metaId) ? metaId : undefined;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-links">
          <section>
            <Link href="/" aria-label="VIRX, inicio">
              <Image src="/virx.png" alt="VIRX" width={110} height={38} />
            </Link>
            <p>Pluviómetros inteligentes desarrollados en Argentina para medir la lluvia en tu campo y consultarla desde el celular.</p>
          </section>
          <nav aria-label="Pie de página">
            {navigation.map(([title, href]) => <Link key={href} href={href}>{title}</Link>)}
          </nav>
          <div>
            <Link href="/#contacto" data-contact-channel="section" data-contact-placement="footer">Contacto</Link>
            <Link href="/privacidad">Privacidad y cookies</Link>
            <a href={`mailto:${email}`} data-contact-channel="email" data-contact-placement="footer">{email}</a>
            <a href="https://wa.me/5492983384906" data-contact-channel="whatsapp" data-contact-placement="footer_secondary">+54 9 2983 38-4906</a>
            <a href="https://wa.me/5492262591674" data-contact-channel="whatsapp" data-contact-placement="footer">+54 9 2262 59-1674</a>
          </div>
        </div>
        <small>© {new Date().getFullYear()} VIRX. Todos los derechos reservados.</small>
        {process.env.VERCEL_ENV !== "preview" && (gtm || pixel) && <Marketing id={gtm} pixelId={pixel} />}
      </div>
    </footer>
  );
}
