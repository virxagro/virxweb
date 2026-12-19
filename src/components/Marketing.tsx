"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { siteUrl } from "@/lib/site";

type Preference = "necessary" | "analytics";

const storageKey = "virx-cookie-preference-v1";

function readPreference(): Preference | null {
  try {
    const value = localStorage.getItem(storageKey);
    return value === "necessary" || value === "analytics" ? value : null;
  } catch {
    return null;
  }
}

function getDataLayer() {
  const browser = window as Window & { dataLayer?: unknown[] };
  return (browser.dataLayer ??= []);
}

// Google reads consent commands as arguments objects and reads site events as objects.
function googleTag(command: "consent", action: "default" | "update", values: Record<string, string>): void;
function googleTag() {
  // eslint-disable-next-line prefer-rest-params -- Matches Google's documented dataLayer command format.
  getDataLayer().push(arguments);
}

function loadContainer(id: string) {
  if (document.getElementById("virx-gtm")) return;
  googleTag("consent", "default", {
    analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  });
  googleTag("consent", "update", { analytics_storage: "granted" });
  getDataLayer().push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = "virx-gtm";
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(id);
  document.head.appendChild(script);
}

export default function Marketing({ id }: { id: string }) {
  const pathname = usePathname();
  const [preference, setPreference] = useState<Preference | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const lastPage = useRef("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setPreference(readPreference());
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!preference || preference === "necessary") return;
    loadContainer(id);
    if (pathname && lastPage.current !== pathname) {
      getDataLayer().push({
        event: "virx_page_view",
        page_path: pathname,
        page_location: new URL(pathname, siteUrl).href,
        page_type: pathname.startsWith("/blog/") ? "article" : pathname === "/blog" ? "blog" : "page",
      });
      lastPage.current = pathname;
    }
    function measureContact(event: MouseEvent) {
      if (event.type === "auxclick" && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest("a[data-contact-channel]") : null;
      const channel = link?.getAttribute("data-contact-channel");
      if (!link || !channel) return;
      const eventNames: Record<string, string> = {
        whatsapp: "whatsapp_click", email: "email_click", section: "contact_click", product: "product_click",
      };
      const name = eventNames[channel];
      if (!name) return;
      getDataLayer().push({
        event: name,
        contact_channel: channel,
        contact_placement: link.getAttribute("data-contact-placement"),
        page_path: pathname,
      });
    }
    document.addEventListener("click", measureContact, true);
    document.addEventListener("auxclick", measureContact, true);
    let measuredCalculator = false;
    const measureCalculator = () => {
      if (measuredCalculator) return;
      getDataLayer().push({ event: "savings_calculator_use", page_path: pathname });
      measuredCalculator = true;
    };
    document.addEventListener("virx:calculator-use", measureCalculator);
    return () => {
      document.removeEventListener("click", measureContact, true);
      document.removeEventListener("auxclick", measureContact, true);
      document.removeEventListener("virx:calculator-use", measureCalculator);
    };
  }, [id, pathname, preference]);

  function save(next: Preference) {
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // The preference still applies to this page if storage is restricted.
    }
    if (preference === "analytics" && next === "necessary") {
      googleTag("consent", "update", {
        analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
      });
      // A new document also unloads any non-Google scripts previously started by GTM.
      window.location.reload();
      return;
    }
    setPreference(next);
    setEditing(false);
  }

  if (!ready) return null;

  return (
    <>
      {preference && (
        <button type="button" className="cookie-settings" aria-expanded={editing}
          aria-controls="cookie-preferences" onClick={() => setEditing(!editing)}>
          Preferencias de cookies
        </button>
      )}
      <section id="cookie-preferences" className="cookie-preferences" aria-labelledby="cookie-title"
        hidden={!!preference && !editing}>
        <h2 id="cookie-title">Preferencias de cookies</h2>
        <p>Podés permitir que VIRX mida visitas y clics con Google Analytics. Cambiá tu elección desde el pie de página o consultá el <Link href="/privacidad" className="underline">aviso de privacidad</Link>.</p>
        <div className="cookie-options">
          <button type="button" className="button outline" onClick={() => save("necessary")}>Solo esenciales</button>
          <button type="button" className="button outline" onClick={() => save("analytics")}>Permitir analítica</button>
        </div>
      </section>
    </>
  );
}
