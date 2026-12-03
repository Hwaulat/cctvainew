import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  Camera,
  ChartNoAxesCombined,
  ChevronDown,
  CircleHelp,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeft,
  PanelLeftClose,
  ScanEye,
  Sun,
  UserRound,
  Users,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";

import { useAppState } from "@/components/app-state";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type AppPath =
  | "/"
  | "/live"
  | "/cameras"
  | "/events"
  | "/models"
  | "/analysis"
  | "/recordings"
  | "/reports"
  | "/users"
  | "/admin";

const navSections: {
  title: string;
  links: { to: AppPath; label: string; icon: LucideIcon }[];
}[] = [
  {
    title: "OPERATIONS",
    links: [
      { to: "/", label: "Overview", icon: LayoutDashboard },
      { to: "/live", label: "Live Monitoring", icon: ScanEye },
    ],
  },
  {
    title: "ANALYTICS",
    links: [
      { to: "/events", label: "Events", icon: Bell },
      { to: "/analysis", label: "Video Analysis", icon: Activity },
      { to: "/recordings", label: "Recordings & Clips", icon: Video },
      { to: "/reports", label: "Reports", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "SETUP SYSTEM",
    links: [
      { to: "/cameras", label: "Areas & Cameras", icon: Camera },
      { to: "/users", label: "Users Management", icon: Users },
    ],
  },
];

export function getActiveFeatureMeta(pathname: string): { label: string; icon: LucideIcon } | undefined {
  for (const section of navSections) {
    const match = section.links.find((link) => link.to === pathname);
    if (match) return { label: match.label, icon: match.icon };
  }
  if (pathname === "/models") {
    return { label: "AI Models", icon: Cpu };
  }
  if (pathname === "/admin") {
    return { label: "Administration", icon: UserRound };
  }
  return undefined;
}

function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="hidden md:block text-right shrink-0">
      <p className="text-gray-900 dark:text-slate-100 text-sm font-semibold tabular-nums leading-tight">{timeStr}</p>
      <p className="text-gray-400 dark:text-slate-400 text-xs leading-tight">{dateStr}</p>
    </div>
  );
}

function SidebarNav({
  collapsed,
  newEventsCount,
  onNavigate,
}: {
  collapsed: boolean;
  newEventsCount: number;
  onNavigate?: () => void;
}) {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Main navigation" className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
      {navSections.map((section, idx) => (
        <div key={section.title} className={idx > 0 ? "pt-1" : undefined}>
          {!collapsed ? (
            <div className="flex items-center gap-2 px-3 my-2.5">
              <span className="text-[#3D5A7A] text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap">
                {section.title}
              </span>
              <span className="flex-1 h-px bg-[#3D5A7A]/40" />
            </div>
          ) : (
            <div className="my-2 mx-2 h-px bg-white/10" />
          )}

          <div className="space-y-1">
            {section.links.map(({ to, label, icon: Icon }) => {
              const active = pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? label : undefined}
                  className={`relative flex items-center gap-3 rounded-lg text-sm font-medium transition-all ${
                    collapsed ? "justify-center w-10 h-10 mx-auto" : "px-3 py-2.5"
                  } ${
                    active
                      ? "bg-[#1F5AA6] text-white shadow-sm"
                      : "text-[#7A9BBE] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#4E8FD9] rounded-r-full"
                    />
                  ) : null}
                  <Icon aria-hidden="true" className="w-4.5 h-4.5 shrink-0" />
                  {!collapsed ? <span className="truncate flex-1">{label}</span> : null}
                  {!collapsed && to === "/events" && newEventsCount > 0 ? (
                    <span className="ml-auto inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold bg-red-500/20 text-red-300 border border-red-400/30">
                      {newEventsCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { events } = useAppState();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const newEventsCount = events.filter((event) => event.reviewStatus === "New").length;

  useEffect(() => {
    const saved = window.localStorage.getItem("cctv-theme");
    const isDark = saved ? saved === "dark" : document.documentElement.classList.contains("dark");
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("cctv-theme", next ? "dark" : "light");
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0b1120]">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-[#0D1B2E] transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
          <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3">
            <span className="grid place-items-center w-9 h-9 rounded-lg bg-[#1F5AA6] text-white shrink-0">
              <ScanEye className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-white text-sm font-bold leading-tight">CCTV AI Monitor</p>
              <p className="text-[#4E8FD9] text-xs leading-tight">by Ragdalion Technology</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-[#7A9BBE] hover:text-white hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <SidebarNav collapsed={false} newEventsCount={newEventsCount} onNavigate={() => setMobileOpen(false)} />

        <div className="p-4 border-t border-white/10 shrink-0 space-y-2">
          <div className="flex items-center gap-2 px-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <p className="text-[#7A9BBE] text-xs">Demo Environment</p>
            <span className="ml-auto text-[#3D5A7A] text-xs">v2.4</span>
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:sticky lg:top-0 h-dvh flex-col bg-[#0D1B2E] transition-all duration-300 shrink-0 z-20 ${
          collapsed ? "w-[68px]" : "w-64"
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-white/10 shrink-0 px-3 ${
            collapsed ? "justify-center" : "justify-start"
          }`}
        >
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <span className="grid place-items-center w-9 h-9 rounded-lg bg-[#1F5AA6] text-white shrink-0 shadow-xs">
              <ScanEye className="w-5 h-5" aria-hidden="true" />
            </span>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="text-white text-sm font-bold leading-tight whitespace-nowrap">
                  CCTV AI Monitor
                </p>
                <p className="text-[#4E8FD9] text-xs whitespace-nowrap">by Ragdalion Technology</p>
              </div>
            ) : null}
          </Link>
        </div>

        <SidebarNav collapsed={collapsed} newEventsCount={newEventsCount} />

        <div className="p-3 border-t border-white/10 shrink-0 space-y-2">
          {!collapsed ? (
            <a
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#7A9BBE] hover:bg-white/5 hover:text-white transition-colors"
              href="mailto:ops@example.com"
            >
              <CircleHelp className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Help Center</span>
            </a>
          ) : null}
          <div className={`flex items-center gap-2 ${collapsed ? "justify-center py-1" : "px-3 py-1"}`}>
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
            {!collapsed ? (
              <>
                <p className="text-[#7A9BBE] text-xs">System Online</p>
                <span className="ml-auto text-[#3D5A7A] text-xs">v2.4</span>
              </>
            ) : null}
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TopBar (Template Style) */}
        <header className="sticky top-0 z-20 h-16 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-slate-800 flex items-center px-4 lg:px-6 gap-3 shrink-0 shadow-sm">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors shrink-0 lg:hidden cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-gray-600 dark:text-slate-300" />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors shrink-0 hidden lg:flex cursor-pointer"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeft className="w-5 h-5 text-gray-600 dark:text-slate-300" />
            ) : (
              <PanelLeftClose className="w-5 h-5 text-gray-600 dark:text-slate-300" />
            )}
          </button>

          <div className="ml-auto flex items-center gap-4">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="p-2 rounded-lg text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <LiveClock />

            <span className="hidden md:block h-7 w-px bg-gray-200 dark:bg-slate-700" aria-hidden="true" />

            <Link
              to="/events"
              aria-label="Open events list"
              className="relative p-2 rounded-lg text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              {newEventsCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold leading-none">
                  {newEventsCount > 9 ? "9+" : newEventsCount}
                </span>
              ) : null}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2.5 py-1 px-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer outline-none"
                  aria-label="User menu"
                >
                  <span className="grid place-items-center w-9 h-9 rounded-full bg-[#1F5AA6] text-white text-xs font-bold shrink-0">
                    RA
                  </span>
                  <div className="hidden sm:block text-left leading-tight">
                    <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">Rina A.</p>
                    <p className="text-xs text-gray-400 dark:text-slate-400">Supervisor</p>
                  </div>
                  <ChevronDown className="hidden sm:block w-4 h-4 text-gray-400 dark:text-slate-400 ml-1" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700">
                <DropdownMenuLabel className="text-xs text-gray-500">Operations Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link to="/cameras" className="flex items-center gap-2">
                    <UserRound className="w-4 h-4" aria-hidden="true" />
                    <span>Areas & Cameras</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link to="/events" className="flex items-center gap-2">
                    <Bell className="w-4 h-4" aria-hidden="true" />
                    <span>Events ({newEventsCount})</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="cursor-pointer text-red-600 focus:text-red-600">
                  <Link to="/" className="flex items-center gap-2">
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Back to Overview</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="app-main-content">
          <div className="app-content-inner page-enter">{children}</div>
        </main>
      </div>
    </div>
  );
}
