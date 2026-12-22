"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { siteUrl } from "@/lib/site";

type Preference = { analytics: boolean; marketing: boolean };
type Parameters = Record<string, string | null | { item_id: string; item_name: string }[]>;
type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push?: Pixel;
  loaded: boolean;
  version: string;
};
type TrackingWindow = Window & { dataLayer?: unknown[]; fbq?: Pixel; _fbq?: Pixel };

const storageKey = "virx-cookie-preference-v2";
const essentials = { analytics: false, marketing: false };
const accepted = { analytics: true, marketing: true };
const product = { item_id: "virx-pluviometro", item_name: "Pluviómetro inteligente VIRX" };

function cleanReferrer() {
  try {
    const referrer = new URL(document.referrer);
    return referrer.origin === siteUrl ? referrer.origin + referrer.pathname : referrer.origin;
  } catch {
    return null;
  }
}

function readPreference(): Preference | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    return typeof value?.analytics === "boolean" && typeof value?.marketing === "boolean" ? value : null;
  } catch {
    return null;
  }
}

function dataLayer() {
  return ((window as TrackingWindow).dataLayer ??= []);
}

function googleConsent(command: "consent", action: "default" | "update", settings: Record<string, string>): void;
function googleConsent() {
  // eslint-disable-next-line prefer-rest-params -- Google expects a dataLayer arguments object.
  dataLayer().push(arguments);
}

function script(id: string, src: string) {
  const element = document.createElement("script");
  element.id = id;
  element.src = src;
  element.async = true;
  document.head.appendChild(element);
}

function loadGtm(id: string) {
  if (document.getElementById("virx-gtm")) return;
  googleConsent("consent", "default", {
    analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  });
  googleConsent("consent", "update", { analytics_storage: "granted" });
  dataLayer().push({ "gtm.start": Date.now(), event: "gtm.js" });
  script("virx-gtm", "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(id));
}

function loadMeta(id: string) {
  const browser = window as TrackingWindow;
  if (browser.fbq) return;
  const pixel: Pixel = (...args) => {
    if (pixel.callMethod) pixel.callMethod(...args);
    else pixel.queue.push(args);
  };
  pixel.queue = [];
  pixel.push = pixel;
  pixel.loaded = true;
  pixel.version = "2.0";
  browser.fbq = pixel;
  browser._fbq = pixel;
  pixel("set", "autoConfig", false, id);
  pixel("consent", "grant");
  pixel("init", id);
  script("virx-meta", "https://connect.facebook.net/en_US/fbevents.js");
}

const contactEvents: Record<string, string> = {
  whatsapp: "whatsapp_click", email: "email_click", section: "contact_click", product: "product_click",
};

export default function Marketing({ id, pixelId }: { id?: string; pixelId?: string }) {
  const pathname = usePathname();
  const [preference, setPreference] = useState<Preference | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [custom, setCustom] = useState(false);
  const route = useRef({ path: "", sent: new Set<string>() });

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setPreference(readPreference());
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const analytics = !!id && !!preference?.analytics;
    const marketing = !!pixelId && !!preference?.marketing;
    if (!analytics && !marketing) return;
    if (route.current.path !== pathname) route.current = { path: pathname, sent: new Set() };
    const sent = route.current.sent;
    if (analytics) loadGtm(id);
    if (marketing) loadMeta(pixelId);

    const article = document.querySelector<HTMLElement>("[data-article-body]");
    const details: Parameters = {
      page_path: pathname,
      page_location: new URL(pathname, siteUrl).href,
      page_referrer: cleanReferrer(),
      page_type: article ? "article" : pathname === "/blog" ? "blog" : "page",
      article_id: article?.dataset.articleSlug ?? null,
      article_category: article?.dataset.articleCategory ?? null,
      contact_channel: null,
      contact_placement: null,
    };

    const ga = (name: string, params: Parameters = {}, once = false) => {
      if (!analytics || (once && sent.has(name))) return;
      if (once) sent.add(name);
      dataLayer().push({ ...details, ...params, event: name });
    };
    const meta = (name: string, params: Record<string, unknown> = {}, once = false) => {
      if (!marketing || (once && sent.has("meta:" + name))) return;
      if (once) sent.add("meta:" + name);
      (window as TrackingWindow).fbq?.(name === "ArticleRead" ? "trackSingleCustom" : "trackSingle", pixelId, name, params);
    };
    ga("virx_page_view", {}, true);
    meta("PageView", {}, true);

    const hero = pathname === "/" ? document.getElementById("headline") : null;
    const observer = hero && new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      ga("view_item", { items: [product] }, true);
      meta("ViewContent", { content_ids: [product.item_id], content_name: product.item_name, content_type: "product" }, true);
      observer?.disconnect();
    }, { threshold: 0.25 });
    if (hero && observer) observer.observe(hero);

    function measureContact(event: MouseEvent) {
      if (event.type === "auxclick" && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-contact-channel]") : null;
      const channel = link?.dataset.contactChannel;
      if (!link || !channel || !contactEvents[channel]) return;
      const placement = link.dataset.contactPlacement || "other";
      const params = { contact_channel: channel, contact_placement: placement };
      ga(contactEvents[channel], params);
      ga("cta_click", params);
      if (channel === "section" && (placement === "hero" || placement === "offer")) ga("quote_request_click", params);
      if (channel === "whatsapp") meta("Contact", { placement });
    }

    let deepestArticle = 0;
    let secondsVisible = 0;
    const onScroll = () => {
      const total = document.documentElement.scrollHeight;
      const bottom = window.scrollY + window.innerHeight;
      if (window.scrollY > 0 && total > window.innerHeight) {
        for (const threshold of [50, 90]) if (bottom / total >= threshold / 100) ga("scroll_" + threshold, {}, true);
      }
      if (article) deepestArticle = Math.max(deepestArticle, (window.innerHeight - article.getBoundingClientRect().top) / article.offsetHeight);
    };
    const interval = article ? window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      secondsVisible += 1;
      if (secondsVisible >= 30 && deepestArticle >= 0.6) {
        ga("article_read", {}, true);
        meta("ArticleRead", { article_id: article.dataset.articleSlug }, true);
        window.clearInterval(interval);
      }
    }, 1000) : undefined;
    const calculatorUse = () => ga("calculator_use", {}, true);
    const calculatorComplete = () => ga("calculator_complete", {}, true);
    document.addEventListener("click", measureContact, true);
    document.addEventListener("auxclick", measureContact, true);
    document.addEventListener("virx:calculator-use", calculatorUse);
    document.addEventListener("virx:calculator-complete", calculatorComplete);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.clearInterval(interval);
      document.removeEventListener("click", measureContact, true);
      document.removeEventListener("auxclick", measureContact, true);
      document.removeEventListener("virx:calculator-use", calculatorUse);
      document.removeEventListener("virx:calculator-complete", calculatorComplete);
      window.removeEventListener("scroll", onScroll);
    };
  }, [id, pathname, pixelId, preference]);

  function save(next: Preference) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The selection applies in the current document even when persistence is disabled.
    }
    const revokeAnalytics = preference?.analytics && !next.analytics;
    const revokeMarketing = preference?.marketing && !next.marketing;
    if (revokeAnalytics && id) googleConsent("consent", "update", { analytics_storage: "denied" });
    if (revokeMarketing && pixelId) (window as TrackingWindow).fbq?.("consent", "revoke");
    if ((revokeAnalytics || revokeMarketing) && readPreference()) {
      window.location.reload();
      return;
    }
    setPreference(next);
    setEditing(false);
    setCustom(false);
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
        <p>Podés elegir qué medición permitir. Consultá el <Link href="/privacidad" className="underline">aviso de privacidad</Link>.</p>
        <div className="cookie-options">
          <button type="button" className="button outline" onClick={() => save(essentials)}>Solo esenciales</button>
          <button type="button" className="button outline" onClick={() => setCustom(!custom)} aria-expanded={custom}>Personalizar</button>
          <button type="button" className="button outline" onClick={() => save(accepted)}>Aceptar todas</button>
        </div>
        {custom && (
          <form className="mt-3 space-y-3" onSubmit={event => {
            event.preventDefault();
            const choices = new FormData(event.currentTarget);
            save({ analytics: choices.has("analytics"), marketing: choices.has("marketing") });
          }}>
            <p>Esenciales · siempre activas para recordar tu elección.</p>
            {id && <label className="block"><input type="checkbox" name="analytics" defaultChecked={preference?.analytics} /> Analíticas · Google Analytics</label>}
            {pixelId && <label className="block"><input type="checkbox" name="marketing" defaultChecked={preference?.marketing} /> Marketing · Meta Pixel</label>}
            <button className="button outline" type="submit">Guardar preferencias</button>
          </form>
        )}
      </section>
    </>
  );
}
