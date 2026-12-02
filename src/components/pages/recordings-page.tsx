import { useState } from "react";
import { Download, Film, Play, Scissors, Video } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { CameraFeedCard, DemoNote, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { isValidClipRange } from "@/lib/cctv-data";

export function RecordingsPage() {
  const { cameras, clips, addClip } = useAppState();
  const [cameraId, setCameraId] = useState(cameras[0]?.id ?? "");
  const [start, setStart] = useState("10:30");
  const [end, setEnd] = useState("10:35");
  const [notice, setNotice] = useState("");
  const selectedCamera = cameras.find((camera) => camera.id === cameraId);
  const validRange = isValidClipRange(start, end);
  const requestClip = () => {
    if (!selectedCamera || !validRange) return;
    addClip(`${selectedCamera.code} · ${selectedCamera.name}`, start, end);
    setNotice(`Klip ${selectedCamera.code} · ${start}–${end} masuk antrean simulasi.`);
  };

  return (
    <AppShell>
      <PageHeader eyebrow="PLAYBACK · EVIDENCE MANAGEMENT" title="Rekaman & klip" description="Pilih kamera, tinjau rentang rekaman, lalu simulasikan pembuatan klip bukti." action={<Button variant="outline" onClick={() => setNotice("Daftar klip diperbarui pada sesi simulasi.")}><Video aria-hidden="true" />Pustaka klip</Button>} />
      <DemoNote>Playback, rentang rekaman, dan unduhan di sini adalah pratinjau UI. Tidak ada arsip CCTV yang terhubung.</DemoNote>
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}
      <div className="recording-layout">
        <section className="recording-workspace"><div className="recording-toolbar"><div className="recording-toolbar__filters"><Select value={cameraId} onValueChange={setCameraId}><SelectTrigger aria-label="Pilih kamera rekaman" className="w-[230px]"><SelectItem value={cameraId}>{selectedCamera?.code} · {selectedCamera?.name}</SelectItem></SelectTrigger><SelectContent>{cameras.map((camera) => <SelectItem key={camera.id} value={camera.id}>{camera.code} · {camera.name}</SelectItem>)}</SelectContent></Select><Input aria-label="Tanggal rekaman" type="date" defaultValue="2026-12-02" className="w-[170px]" /></div><StatusPill tone="warning">Contoh timeline</StatusPill></div>{selectedCamera ? <CameraFeedCard camera={selectedCamera} /> : null}<Card className="timeline-panel"><CardContent className="p-4"><div className="timeline-panel__head"><span><strong>02 Desember 2026</strong><small>WIB · playback simulasi</small></span><Button variant="outline" size="icon" aria-label="Putar rekaman contoh" onClick={() => setNotice("Playback contoh belum terhubung ke sumber rekaman.")}><Play aria-hidden="true" /></Button></div><div className="timeline-ruler"><span>09:00</span><span>10:00</span><span>11:00</span><span>12:00</span></div><div className="timeline-track" aria-label="Timeline contoh rekaman dengan satu celah"><span className="timeline-segment timeline-segment--one" /><span className="timeline-segment timeline-segment--two" /><span className="timeline-segment timeline-segment--three" /><span className="timeline-gap-label">celah</span><span className="timeline-event-marker" aria-label="Marker kejadian" /></div><div className="timeline-track-label"><span><span className="timeline-key timeline-key--recording" />Tersedia</span><span><span className="timeline-key timeline-key--gap" />Tidak ada rekaman</span><span><span className="timeline-key timeline-key--event" />Kejadian</span></div></CardContent></Card></section>
        <Card className="clip-request-panel"><CardContent className="p-5"><span className="clip-request-icon"><Scissors aria-hidden="true" /></span><p className="page-eyebrow">VIDEO CLIPPING</p><h2 className="section-title">Buat klip</h2><p className="section-note">Tentukan batas waktu yang ingin disimpan.</p><div className="clip-request-form"><label className="form-field"><span>Mulai</span><Input type="time" value={start} onChange={(event) => setStart(event.target.value)} /></label><label className="form-field"><span>Selesai</span><Input type="time" value={end} onChange={(event) => setEnd(event.target.value)} /></label></div>{!validRange ? <p className="form-error" role="alert">Waktu selesai harus setelah waktu mulai.</p> : <p className="clip-estimate"><Film aria-hidden="true" />Durasi pilihan: {start}–{end} · tanpa audio</p>}<label className="clip-format-option"><input type="checkbox" defaultChecked /><span>Potongan akurat <small>Mempertahankan batas waktu yang diminta</small></span></label><Button className="w-full" disabled={!validRange || !selectedCamera?.recording} onClick={requestClip}><Scissors aria-hidden="true" />Buat klip simulasi</Button>{selectedCamera?.recording ? null : <p className="form-error">Kamera ini belum memiliki rekaman yang tersedia.</p>}<p className="clip-policy-note">Rekaman sumber tidak diubah. Klip nyata hanya dapat dibuat bila layanan perekaman tersedia.</p></CardContent></Card>
      </div>
      <section className="dashboard-section"><SectionHeading title="Pustaka klip" note="File turunan · contoh metadata" action={<Button variant="ghost" size="sm" onClick={() => setNotice("Pustaka klip menampilkan contoh rekaman.")}><Film aria-hidden="true" />Semua klip</Button>} /><div className="table-frame"><Table><TableHeader><TableRow><TableHead>Nama kamera</TableHead><TableHead>Rentang waktu</TableHead><TableHead>Durasi</TableHead><TableHead>Dibuat</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader><TableBody>{clips.map((clip) => <TableRow key={clip.id}><TableCell><span className="table-primary">{clip.camera}</span><span className="table-secondary">{clip.id}</span></TableCell><TableCell>{clip.range}</TableCell><TableCell>{clip.duration}</TableCell><TableCell>{clip.createdAt}</TableCell><TableCell><StatusPill tone={clip.status === "Siap" ? "online" : clip.status === "Gagal" ? "critical" : "warning"}>{clip.status}</StatusPill></TableCell><TableCell><Button variant="ghost" size="icon" aria-label={`Unduh klip ${clip.id}`} onClick={() => setNotice(`File ${clip.id} belum tersedia pada pratinjau.`)}><Download aria-hidden="true" /></Button></TableCell></TableRow>)}</TableBody></Table></div></section>
    </AppShell>
  );
}