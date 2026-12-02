import type { ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Activity,
  Archive,
  Bell,
  Camera,
  ChartNoAxesCombined,
  CircleHelp,
  Cpu,
  LayoutDashboard,
  ScanEye,
  Settings2,
  ShieldCheck,
  Video,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";

type AppPath = "/" | "/live" | "/cameras" | "/events" | "/models" | "/analysis" | "/recordings" | "/reports" | "/admin";

const navSections: { title: string; links: { to: AppPath; label: string; icon: LucideIcon }[] }[] = [
  { title: "OPERASIONAL", links: [{ to: "/", label: "Ringkasan", icon: LayoutDashboard }, { to: "/live", label: "Pemantauan langsung", icon: ScanEye }, { to: "/cameras", label: "Area & kamera", icon: Camera }] },
  { title: "ANALISIS", links: [{ to: "/events", label: "Kejadian", icon: Bell }, { to: "/models", label: "Model AI", icon: Cpu }, { to: "/analysis", label: "Analisis video", icon: Activity }, { to: "/recordings", label: "Rekaman & klip", icon: Video }, { to: "/reports", label: "Laporan", icon: ChartNoAxesCombined }] },
  { title: "SISTEM", links: [{ to: "/admin", label: "Administrasi", icon: Settings2 }] },
];

function NavGroups({ mobile = false }: { mobile?: boolean }) {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Navigasi utama" className={mobile ? "app-mobile-nav__items" : "app-nav-groups"}>
      {navSections.map((section) => (
        <div key={section.title} className={mobile ? "app-mobile-nav__group" : "app-nav-section"}>
          {!mobile ? <p className="app-nav-section__title">{section.title}</p> : null}
          {section.links.map(({ to, label, icon: Icon }) => {
            const active = pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));
            return (
              <Link key={to} to={to} aria-current={active ? "page" : undefined} title={mobile ? label : undefined} className={`app-nav-link${active ? " app-nav-link--active" : ""}`}>
                <Icon aria-hidden="true" className="app-nav-link__icon" />
                <span>{label}</span>
                {to === "/events" ? <span className="app-nav-link__count">4</span> : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-frame">
      <aside className="app-sidebar">
        <Link to="/" className="app-brand" aria-label="CCTV AI Monitor — halaman ringkasan">
          <span className="app-brand__mark"><ScanEye aria-hidden="true" /></span>
          <span className="app-brand__wordmark"><strong>CCTV AI</strong><span>MONITOR</span></span>
        </Link>
        <div className="app-site-switcher">
          <span className="app-site-switcher__label">LOKASI AKTIF</span>
          <span className="app-site-switcher__value"><span className="app-site-switcher__symbol">C</span><span>Pabrik Cikarang<small>1 lokasi · 4 area</small></span></span>
        </div>
        <NavGroups />
        <div className="app-sidebar__bottom">
          <div className="sidebar-status">
            <span className="sidebar-status__icon"><ShieldCheck aria-hidden="true" /></span>
            <span><strong>Lingkungan demo</strong><small>Data simulasi · 02 Des 2026</small></span>
          </div>
          <a className="app-help-link" href="mailto:ops@example.com"><CircleHelp aria-hidden="true" />Pusat bantuan</a>
        </div>
      </aside>

      <div className="app-main-column">
        <header className="app-topbar">
          <div className="app-topbar__context">
            <span className="topbar-pulse" aria-hidden="true" />
            <span className="app-topbar__site">Pabrik Cikarang</span>
            <span className="app-topbar__separator">/</span>
            <span className="app-topbar__date">Rabu, 02 Desember 2026</span>
          </div>
          <div className="app-topbar__actions">
            <span className="system-status"><span aria-hidden="true" />Semua sistem utama</span>
            <Button asChild variant="outline" size="icon" className="topbar-alert-button" aria-label="Buka daftar kejadian">
              <Link to="/events"><Bell aria-hidden="true" /><span className="topbar-alert-button__dot" aria-hidden="true" /></Link>
            </Button>
            <div className="app-user" aria-label="Pengguna demo, Rina A."><span className="app-user__avatar">RA</span><span className="app-user__name">Rina A.</span></div>
          </div>
        </header>
        <div className="app-mobile-bar">
          <Link to="/" className="app-brand app-brand--mobile" aria-label="CCTV AI Monitor — halaman ringkasan">
            <span className="app-brand__mark"><ScanEye aria-hidden="true" /></span>
            <span className="app-brand__wordmark"><strong>CCTV AI</strong><span>MONITOR</span></span>
          </Link>
          <span className="app-mobile-bar__site">Pabrik Cikarang</span>
          <Button asChild variant="outline" size="icon" className="topbar-alert-button" aria-label="Buka daftar kejadian">
            <Link to="/events"><Bell aria-hidden="true" /><span className="topbar-alert-button__dot" aria-hidden="true" /></Link>
          </Button>
        </div>
        <div className="app-mobile-nav"><NavGroups mobile /></div>
        <main className="app-main-content"><div className="app-content-inner page-enter">{children}</div></main>
      </div>
    </div>
  );
}