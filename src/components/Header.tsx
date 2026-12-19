"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation, whatsapp } from "@/lib/site";
import WhatsAppIcon from "./WhatsAppButton";

export default function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  const path = usePathname();
  const [active, setActive] = useState("");
  const current = path.startsWith("/blog") ? "/blog" : active;

  useEffect(() => {
    if (path !== "/") return;
    const sections = document.querySelectorAll<HTMLElement>(".landing section[id]");
    let frame = 0;
    const update = () => {
      frame = 0;
      let href = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top > Math.max(90, window.innerHeight * .26)) break;
        href = "/#" + section.id;
      }
      setActive(href);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [path]);

  return (
    <header className="site-header" onKeyDown={event => {
      if (open && event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) close();
    }}>
      <div className="wrap header-row">
        <Link href="/#producto" aria-label="VIRX, inicio" onClick={close}>
          <Image src="/virx.png" alt="VIRX" width={110} height={38} loading="eager" className="brand" />
        </Link>
        <a className="button primary header-cta" href={whatsapp} target="_blank" rel="noopener noreferrer"
          data-contact-channel="whatsapp" data-contact-placement="header" onClick={close}>
          <WhatsAppIcon /> WhatsApp
        </a>
        <button className="nav-toggle" ref={toggle} type="button" aria-expanded={open}
          aria-controls="nav" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="nav" aria-label="Principal" className={open ? "open" : ""}>
          {navigation.map(([title, href]) => (
            <Link href={href} key={href} aria-current={current === href ? "location" : undefined} onClick={close}>{title}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
