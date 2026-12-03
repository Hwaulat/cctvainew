import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Link, useLocation } from "@tanstack/react-router";

import { getActiveFeatureMeta } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { type CameraRecord } from "@/lib/cctv-data";

export function PageHeader({
  title,
  icon,
  action,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  const { pathname } = useLocation();
  const activeMeta = getActiveFeatureMeta(pathname);
  const Icon = icon ?? activeMeta?.icon;
  const displayTitle = activeMeta?.label ?? title ?? "";

  return (
    <div className="page-header">
      <div className="min-w-0">
        <h1 className="page-title">
          {Icon ? <Icon className="h-5 w-5 shrink-0 text-gray-800 dark:text-slate-100" aria-hidden="true" /> : null}
          <span>{displayTitle}</span>
        </h1>
      </div>
      {action ? <div className="page-header__action">{action}</div> : null}
    </div>
  );
}

export function StatusPill({
  tone,
  children,
  pulse = false,
}: {
  tone: "online" | "warning" | "critical" | "neutral" | "info";
  children: ReactNode;
  pulse?: boolean;
}) {
  return (
    <span className={`status-pill status-pill--${tone}`}>
      <span className={pulse ? "status-pill__dot status-pill__dot--pulse" : "status-pill__dot"} aria-hidden="true" />
      {children}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  change,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
  tone?: "primary" | "online" | "warning" | "critical";
}) {
  return (
    <Card className="metric-card">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="metric-card__label">{label}</p>
            <p className="metric-card__value">{value}</p>
          </div>
          <span className={`metric-card__icon metric-card__icon--${tone}`}><Icon aria-hidden="true" /></span>
        </div>
        <p className="metric-card__change">{change}</p>
      </CardContent>
    </Card>
  );
}

const sceneClass: Record<CameraRecord["scene"], string> = {
  warehouse: "camera-scene--warehouse",
  dock: "camera-scene--dock",
  factory: "camera-scene--factory",
  corridor: "camera-scene--corridor",
};

export function CameraFeedCard({
  camera,
  overlay = false,
  footer,
}: {
  camera: CameraRecord;
  overlay?: boolean;
  footer?: ReactNode;
}) {
  const statusTone = camera.status === "online" ? "online" : camera.status === "degraded" ? "warning" : "critical";
  const statusLabel = camera.status === "online" ? "Terhubung" : camera.status === "degraded" ? "Gangguan" : "Offline";
  return (
    <Card className="camera-card overflow-hidden p-0">
      <Link to="/cameras" className="block" aria-label={`Buka informasi kamera ${camera.name}`}>
        <div className="camera-feed-frame">
          <div className={`camera-feed-scene ${sceneClass[camera.scene]}`} role="img" aria-label={`Contoh tampilan kamera ${camera.name}`} />
          <div className="camera-feed-topline">
            <StatusPill tone={statusTone} pulse={camera.status === "online"}>{statusLabel}</StatusPill>
            <span className="camera-feed-time">{camera.lastSeen}</span>
          </div>
          {overlay && camera.status === "online" ? (
            <div className={`detection-outline detection-outline--${camera.scene}`} aria-label="Overlay deteksi contoh">
              <span>Deteksi AI</span>
            </div>
          ) : null}
          <div className="camera-feed-caption">
            <span className="camera-feed-caption__code">{camera.code} <span aria-hidden="true">·</span> {camera.area}</span>
            <span className="camera-feed-caption__name">{camera.name}</span>
          </div>
          <span className="camera-feed-demo">CONTOH FEED</span>
        </div>
      </Link>
      <div className="camera-card__details">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <p className="truncate text-xs text-muted-foreground">{camera.site}</p>
          <span className="shrink-0 text-xs text-muted-foreground">{camera.recording ? "Rekaman aktif" : "Tidak merekam"}</span>
        </div>
        <div className="camera-model-list">
          {camera.models.length ? camera.models.map((model) => <Badge key={model} variant="secondary" className="font-medium">{model}</Badge>) : <span className="text-xs text-muted-foreground">Belum ada model</span>}
        </div>
        {footer ? <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-1.5">{footer}</div> : null}
      </div>
    </Card>
  );
}

export function SectionHeading({
  title,
  note,
  action,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2 className="section-title">{title}</h2>
        {note ? <p className="section-note">{note}</p> : null}
      </div>
      {action ? <div className="section-heading__action">{action}</div> : null}
    </div>
  );
}

export function DemoNote({ children = "Device data and statuses on this page are simulated." }: { children?: ReactNode }) {
  return <p className="demo-note"><span className="demo-note__mark" aria-hidden="true">i</span>{children}</p>;
}

export function ReviewBadge({ status }: { status: string }) {
  const tone = status === "Confirmed" || status === "Resolved" ? "online" : status === "New" ? "critical" : status === "False Positive" ? "neutral" : "warning";
  return <StatusPill tone={tone}>{status}</StatusPill>;
}