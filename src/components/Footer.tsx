import Image from "next/image";
import Link from "next/link";
import { email, navigation } from "@/lib/site";

export default function Footer() {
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
            <Link href="/#contacto">Contacto</Link>
            <a href={`mailto:${email}`}>{email}</a>
            <a href="https://wa.me/5492983384906">+54 9 2983 38-4906</a>
            <a href="https://wa.me/5492262591674">+54 9 2262 59-1674</a>
          </div>
        </div>
        <small>© {new Date().getFullYear()} VIRX. Todos los derechos reservados.</small>
      </div>
    </footer>
  );
}
