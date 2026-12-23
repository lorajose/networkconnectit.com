"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { withAppBasePath } from "@/lib/app-paths";
import "./auth-public-shell.css";

// The CRM is hosted on a distinct origin; marketing links must never resolve against it.
const publicSite = "https://networkconnectit.com";
const coreLinks = [
  ["/service.html", "Services", "Servicios"],
  ["/tools/", "Tools", "Herramientas"],
  ["/installation-partner-support.html", "For contractors", "Para contratistas"]
] as const;
const expandedLinks = [
  ["/about.html", "About", "Nosotros"],
  ["/feature.html", "Capabilities", "Capacidades"],
  ["/pricing.html", "Support plans", "Planes de soporte"],
  ["/blog.html", "Insights", "Artículos"],
  ["/testimonial.html", "Testimonials", "Testimonios"]
] as const;
const socialLinks = [
  ["https://www.facebook.com/profile.php?id=61557354532955", "Facebook"],
  ["https://www.instagram.com/networkconnectit/", "Instagram"],
  ["https://www.linkedin.com/in/network-connectit-6095b23a7/", "LinkedIn"]
] as const;

const AuthLocaleContext = createContext(false);
export function useAuthLocale() { return useContext(AuthLocaleContext); }
export function AuthLocaleText({en, es}: {en: string; es: string}) {return useAuthLocale() ? es : en;}

export function AuthShell({ children }: { children: ReactNode }) {
  const [spanish, setSpanish] = useState(false);
  const pathname = usePathname();
  const t = (en: string, es: string) => spanish ? es : en;
  const brand = (
    <Image src={withAppBasePath("/img/networkconnectit-logo.png")} alt="NetworkConnectIT"
      height={100} width={300} unoptimized />
  );
  return (
    <AuthLocaleContext.Provider value={spanish}><div className="min-h-screen bg-background text-foreground">
      <a className="nci-skip" href="#auth-main">{t("Skip to content", "Ir al contenido")}</a>
      <header className="nci-header" lang={spanish ? "es" : "en"}>
        <div className="nci-wrap nci-bar">
          <a className="nci-brand" href={publicSite + "/"} aria-label={t("NetworkConnectIT home", "Inicio de NetworkConnectIT")}>{brand}</a>
          <nav className="nci-nav" aria-label={t("Main navigation", "Navegación principal")}>
            {coreLinks.map(([path, en, es]) => <a className="nci-wide" key={path} href={publicSite + path}>{t(en, es)}</a>)}
            <details>
              <summary>{t("Menu", "Menú")}</summary>
              <div className="nci-menu">
                <a href={publicSite + "/"}>{t("Home", "Inicio")}</a>
                {coreLinks.map(([path, en, es]) => <a className="nci-compact" key={path} href={publicSite + path}>{t(en, es)}</a>)}
                {expandedLinks.map(([path, en, es]) => <a key={path} href={publicSite + path}>{t(en, es)}</a>)}
                <a href={withAppBasePath("/")} aria-current={pathname === "/" ? "page" : undefined}>Command Center</a>
              </div>
            </details>
          </nav>
          <a className="nci-cta" href={publicSite + "/contact.html"}>{t("Get a quote", "Solicitar cotización")}</a>
          <button type="button" className="nci-shell-locale" onClick={() => setSpanish(s => !s)}
            aria-label={t("Switch navigation to Spanish", "Cambiar navegación a inglés")}>{spanish ? "EN" : "ES"}</button>
        </div>
      </header>
      <div className="relative" id="auth-main" tabIndex={-1}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_60%)]" />
        <div className="relative" lang={spanish ? "es" : "en"}>{children}</div>
      </div>
      <footer className="nci-footer" lang={spanish ? "es" : "en"}>
        <div className="nci-wrap nci-footer-grid">
          <div>
            <a className="nci-brand" href={publicSite + "/"} aria-label={t("NetworkConnectIT home", "Inicio de NetworkConnectIT")}>{brand}</a>
            <p>{t("Commercial technology installation.", "Instalaciones de tecnología comercial.")}</p>
            <p>{t("Based in Farmingville, NY.", "Desde Farmingville, NY.")}</p>
          </div>
          <nav aria-label={t("NetworkConnectIT resources", "Recursos de NetworkConnectIT")}>
            <h2>{t("Explore", "Explorar")}</h2>
            <ul>
              <li><a href={publicSite + "/service.html"}>{t("Services", "Servicios")}</a></li>
              <li><a href={publicSite + "/tools/"}>{t("Planning tools", "Herramientas de planificación")}</a></li>
              <li><a href={publicSite + "/installation-partner-support.html"}>{t("Contractor support", "Soporte para contratistas")}</a></li>
            </ul>
          </nav>
          <section aria-label={t("Contact", "Contacto")}>
            <h2>{t("Contact", "Contacto")}</h2>
            <address>117 Berkshire Dr, Farmingville, NY 11738</address>
            <p>{t("New projects", "Nuevos proyectos")}<br/><a href="mailto:info@networkconnectit.com">info@networkconnectit.com</a></p>
            <p>{t("Existing client support", "Soporte a clientes actuales")}<br/><a href="mailto:soport@networkconnectit.com">soport@networkconnectit.com</a></p>
            <p><a href="tel:+16313066724">+1 (631) 306-6724</a></p>
          </section>
          <nav aria-label={t("NetworkConnectIT social profiles", "Redes sociales de NetworkConnectIT")}>
            <h2>{t("Follow us", "Síguenos")}</h2>
            <ul>{socialLinks.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
          </nav>
        </div>
        <div className="nci-copyright"><div className="nci-wrap">© NetworkConnectIT. {t("All rights reserved.", "Todos los derechos reservados.")}</div></div>
      </footer>
    </div></AuthLocaleContext.Provider>
  );
}
