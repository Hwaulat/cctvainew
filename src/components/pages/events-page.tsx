import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { DemoNote, PageHeader, ReviewBadge, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type ReviewStatus } from "@/lib/cctv-data";

const reviewOptions: ReviewStatus[] = ["Baru", "Sedang ditinjau", "Terkonfirmasi", "Salah deteksi", "Selesai"];

export function EventsPage() {
  const { events, updateEventStatus } = useAppState();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [severityFilter, setSeverityFilter] = useState("semua");
  const filteredEvents = useMemo(() => events.filter((event) => {
    const searchText = `${event.id} ${event.camera} ${event.area} ${event.event} ${event.model}`.toLowerCase();
    return (!search || searchText.includes(search.toLowerCase())) && (statusFilter === "semua" || event.reviewStatus === statusFilter) && (severityFilter === "semua" || event.severity === severityFilter);
  }), [events, search, severityFilter, statusFilter]);

  return (
    <AppShell>
      <PageHeader eyebrow="TINJAUAN MANUSIA · EVENT HISTORY" title="Kejadian" description="Tinjau hasil deteksi AI dan catat keputusan operator tanpa mengubah keluaran model." action={<Button variant="outline" onClick={() => setSearch("")}><Download aria-hidden="true" />Ekspor daftar</Button>} />
      <DemoNote>Perubahan status tinjauan berlaku pada sesi pratinjau ini. Deteksi AI asli tetap tidak berubah.</DemoNote>
      <div className="event-summary-strip"><div><strong>{events.filter((event) => event.reviewStatus === "Baru").length}</strong><span>Baru</span></div><div><strong>{events.filter((event) => event.reviewStatus === "Sedang ditinjau").length}</strong><span>Sedang ditinjau</span></div><div><strong>{events.filter((event) => event.reviewStatus === "Terkonfirmasi").length}</strong><span>Terkonfirmasi</span></div><div><strong>{events.filter((event) => event.severity === "Kritis").length}</strong><span>Prioritas kritis</span></div></div>
      <div className="events-toolbar"><label className="search-field"><Search aria-hidden="true" /><Input type="search" aria-label="Cari kejadian" placeholder="Cari kamera, area, atau jenis kejadian" value={search} onChange={(event) => setSearch(event.target.value)} /></label><Select value={severityFilter} onValueChange={setSeverityFilter}><SelectTrigger aria-label="Filter tingkat keparahan" className="w-[155px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="semua">Semua prioritas</SelectItem><SelectItem value="Kritis">Kritis</SelectItem><SelectItem value="Tinggi">Tinggi</SelectItem><SelectItem value="Sedang">Sedang</SelectItem><SelectItem value="Rendah">Rendah</SelectItem></SelectContent></Select><Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger aria-label="Filter status tinjauan" className="w-[185px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="semua">Semua status tinjauan</SelectItem>{reviewOptions.map((option) => <SelectItem value={option} key={option}>{option}</SelectItem>)}</SelectContent></Select></div>
      <div className="table-frame"><Table><TableHeader><TableRow><TableHead>Waktu</TableHead><TableHead>Kejadian</TableHead><TableHead>Kamera & area</TableHead><TableHead>Model</TableHead><TableHead>Keyakinan</TableHead><TableHead>Prioritas</TableHead><TableHead>Tinjauan</TableHead></TableRow></TableHeader><TableBody>{filteredEvents.map((event) => <TableRow key={event.id}><TableCell><span className="table-primary">{event.time}</span><span className="table-secondary">{event.id}</span></TableCell><TableCell><span className="table-primary">{event.event}</span></TableCell><TableCell><span className="table-primary">{event.cameraId} · {event.camera}</span><span className="table-secondary">{event.area}</span></TableCell><TableCell><span className="table-primary">{event.model}</span></TableCell><TableCell><span className="confidence-cell"><span className="confidence-cell__bar"><span style={{ width: `${event.confidence}%` }} /></span>{event.confidence}%</span></TableCell><TableCell><StatusPill tone={event.severity === "Kritis" || event.severity === "Tinggi" ? "critical" : event.severity === "Sedang" ? "warning" : "neutral"}>{event.severity}</StatusPill></TableCell><TableCell><Select value={event.reviewStatus} onValueChange={(value) => updateEventStatus(event.id, value)}><SelectTrigger className="review-select" aria-label={`Ubah status ${event.id}`}><SelectValue /></SelectTrigger><SelectContent>{reviewOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select></TableCell></TableRow>)}</TableBody></Table></div>
      {filteredEvents.length === 0 ? <div className="empty-state">Tidak ada kejadian yang sesuai filter.</div> : null}
      <div className="events-table-footer"><span>Menampilkan {filteredEvents.length} dari {events.length} kejadian</span><span><ReviewBadge status="Sedang ditinjau" />Terakhir disinkronkan 11:28 WIB</span></div>
    </AppShell>
  );
}