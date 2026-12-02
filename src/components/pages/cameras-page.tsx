import { useMemo, useState, type FormEvent } from "react";
import { Plus, Search, Video, Wifi, WifiOff } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { CameraFeedCard, DemoNote, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { initialCameras } from "@/lib/cctv-data";

export function CamerasPage() {
  const { cameras, addCamera } = useAppState();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [area, setArea] = useState("Gudang Utama");
  const [notice, setNotice] = useState("");
  const areas = useMemo(() => Array.from(new Set([...initialCameras.map((camera) => camera.area), area])), [area]);
  const filtered = cameras.filter((camera) => {
    const query = search.toLowerCase();
    const matchesText = !query || `${camera.name} ${camera.code} ${camera.area}`.toLowerCase().includes(query);
    return matchesText && (statusFilter === "semua" || camera.status === statusFilter);
  });

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();
    if (!trimmedName || !trimmedCode) return;
    addCamera(trimmedName, trimmedCode, area);
    setName("");
    setCode("");
    setNotice(`${trimmedCode} ditambahkan sebagai kamera belum terhubung.`);
    setOpen(false);
  };

  return (
    <AppShell>
      <PageHeader eyebrow="KONFIGURASI · SUMBER VIDEO" title="Area & kamera" description="Kelola lokasi, status koneksi, dan model yang ditetapkan pada tiap kamera." action={<Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button><Plus aria-hidden="true" />Tambah kamera</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Daftarkan kamera</DialogTitle><DialogDescription>Kamera baru akan muncul sebagai belum terhubung hingga sumber video dikonfigurasi.</DialogDescription></DialogHeader><form onSubmit={handleCreate} className="form-stack"><label className="form-field"><span>Nama kamera</span><Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Pintu Masuk Timur" required /></label><label className="form-field"><span>Kode kamera</span><Input value={code} onChange={(event) => setCode(event.target.value)} placeholder="CAM-07" required /></label><label className="form-field"><span>Area</span><Select value={area} onValueChange={setArea}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{areas.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></label><p className="text-xs text-muted-foreground">Alamat stream dan kredensial perlu ditambahkan saat perangkat nyata dihubungkan.</p><DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button type="submit">Tambahkan</Button></DialogFooter></form></DialogContent></Dialog>} />
      <DemoNote />
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}
      <div className="camera-stats-row"><span><Wifi aria-hidden="true" />{cameras.filter((camera) => camera.status === "online").length} terhubung</span><span><Video aria-hidden="true" />{cameras.filter((camera) => camera.recording).length} merekam</span><span><WifiOff aria-hidden="true" />{cameras.filter((camera) => camera.status !== "online").length} perlu diperiksa</span></div>
      <div className="camera-directory-toolbar"><SectionHeading title="Daftar kamera" note={`${filtered.length} kamera · Pabrik Cikarang`} /><div className="directory-filters"><label className="search-field"><Search aria-hidden="true" /><Input aria-label="Cari kamera" type="search" placeholder="Cari nama atau kode" value={search} onChange={(event) => setSearch(event.target.value)} /></label><Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger aria-label="Filter status" className="w-[150px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="semua">Semua status</SelectItem><SelectItem value="online">Terhubung</SelectItem><SelectItem value="degraded">Gangguan</SelectItem><SelectItem value="offline">Offline</SelectItem></SelectContent></Select></div></div>
      <div className="camera-grid camera-grid--directory">{filtered.map((camera) => <CameraFeedCard key={camera.id} camera={camera} />)}</div>
      {filtered.length === 0 ? <div className="empty-state"><span>Tidak ada kamera yang cocok dengan pencarian.</span></div> : null}
      <div className="camera-source-note"><StatusPill tone="info">Struktur lokasi</StatusPill><p>Pabrik Cikarang <span>→</span> {Array.from(new Set(cameras.map((camera) => camera.area))).join(" · ")}</p></div>
    </AppShell>
  );
}