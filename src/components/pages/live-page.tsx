import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Expand, Eye, Filter, LayoutGrid, ListFilter, RotateCw, SlidersHorizontal } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { CameraFeedCard, DemoNote, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { initialEvents } from "@/lib/cctv-data";

export function LivePage() {
  const { cameras, events } = useAppState();
  const [selectedArea, setSelectedArea] = useState("Semua area");
  const [selectedStatus, setSelectedStatus] = useState("Semua status");
  const [showOverlay, setShowOverlay] = useState(true);
  const areas = useMemo(() => Array.from(new Set(cameras.map((camera) => camera.area))), [cameras]);
  const visibleCameras = cameras.filter((camera) => (selectedArea === "Semua area" || camera.area === selectedArea) && (selectedStatus === "Semua status" || camera.status === selectedStatus));

  return (
    <AppShell>
      <PageHeader eyebrow="OPERASIONAL · LIVE MONITORING" title="Pemantauan langsung" description="Pantau kamera dan indikator deteksi pada setiap area." action={<Button variant="outline" onClick={() => setSelectedArea("Semua area")}><RotateCw aria-hidden="true" />Segarkan tampilan</Button>} />
      <DemoNote>Gambar kamera dan status AI pada halaman ini adalah contoh visual, bukan stream langsung.</DemoNote>
      <div className="live-toolbar">
        <div className="live-toolbar__filters">
          <Select value={selectedArea} onValueChange={setSelectedArea}>
            <SelectTrigger aria-label="Filter area" className="w-[180px]"><Filter aria-hidden="true" className="mr-2 size-4 text-muted-foreground" /><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="Semua area">Semua area</SelectItem>{areas.map((area) => <SelectItem key={area} value={area}>{area}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger aria-label="Filter status kamera" className="w-[165px]"><ListFilter aria-hidden="true" className="mr-2 size-4 text-muted-foreground" /><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="Semua status">Semua status</SelectItem><SelectItem value="online">Terhubung</SelectItem><SelectItem value="degraded">Gangguan</SelectItem><SelectItem value="offline">Offline</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="live-toolbar__options"><span className="live-overlay-control"><Eye aria-hidden="true" /><span>Overlay AI</span><Switch checked={showOverlay} onCheckedChange={setShowOverlay} aria-label="Tampilkan overlay deteksi AI" /></span><span className="live-grid-toggle" aria-label="Tampilan grid"><LayoutGrid aria-hidden="true" /></span></div>
      </div>
      <div className="live-summary-row"><span><strong>{visibleCameras.length}</strong> kamera ditampilkan</span><span className="flex items-center gap-3"><StatusPill tone="online">{cameras.filter((camera) => camera.status === "online").length} terhubung</StatusPill><StatusPill tone="warning">{cameras.filter((camera) => camera.status === "degraded").length} gangguan</StatusPill></span></div>
      <div className="live-layout">
        <div className="camera-grid camera-grid--live">{visibleCameras.map((camera, index) => <CameraFeedCard key={camera.id} camera={camera} overlay={showOverlay && index % 2 === 0} />)}</div>
        <aside className="live-event-rail">
          <SectionHeading title="Kejadian terbaru" note="Urut berdasarkan waktu" action={<Link to="/events" aria-label="Lihat semua kejadian"><Button variant="ghost" size="icon"><Expand aria-hidden="true" /></Button></Link>} />
          <div className="live-event-list">
            {events.slice(0, 5).map((event) => <div key={event.id} className="live-event-item"><span className={`event-severity-mark event-severity-mark--${event.severity === "Kritis" ? "critical" : event.severity === "Tinggi" ? "high" : "normal"}`} /><span className="live-event-item__content"><strong>{event.event}</strong><small>{event.camera} · {event.time}</small></span><StatusPill tone={event.reviewStatus === "Baru" ? "critical" : "neutral"}>{event.reviewStatus === "Baru" ? "Baru" : "Dilihat"}</StatusPill></div>)}
          </div>
          <div className="live-event-rail__footer"><SlidersHorizontal aria-hidden="true" /><span>Rule aktif berlaku sesuai konfigurasi area.</span></div>
        </aside>
      </div>
    </AppShell>
  );
}