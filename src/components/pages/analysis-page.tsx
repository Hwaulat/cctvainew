import { useState } from "react";
import { FileVideo2, Film, Play, RotateCcw, Upload, X } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { DemoNote, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function jobTone(status: string) {
  if (status === "Selesai") return "online" as const;
  if (status === "Gagal" || status === "Dibatalkan") return "critical" as const;
  if (status === "Diproses") return "info" as const;
  return "warning" as const;
}

export function AnalysisPage() {
  const { jobs, addAnalysisJob, cancelAnalysisJob } = useAppState();
  const [file, setFile] = useState<File | null>(null);
  const [model, setModel] = useState("Deteksi APD v2.4");
  const [notice, setNotice] = useState("");
  const queueAnalysis = () => {
    if (!file) return;
    addAnalysisJob(file.name, model);
    setNotice(`${file.name} ditambahkan ke antrean simulasi.`);
    setFile(null);
  };

  return (
    <AppShell>
      <PageHeader eyebrow="OFFLINE · VIDEO ANALYTICS" title="Analisis video" description="Pilih model untuk mengulas file video tanpa mengubah konfigurasi kamera live." action={<Button variant="outline" onClick={() => setNotice("Antrean diperbarui pada sesi simulasi.")}><RotateCcw aria-hidden="true" />Perbarui antrean</Button>} />
      <DemoNote>File tetap di perangkat Anda. Analisis dan progres di sini disimulasikan; belum ada inferensi AI nyata.</DemoNote>
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}
      <div className="analysis-layout">
        <Card className="analysis-upload-panel"><CardContent className="p-5 sm:p-6"><div className="analysis-upload-panel__heading"><span className="analysis-upload-panel__icon"><Upload aria-hidden="true" /></span><div><p className="page-eyebrow">JOB BARU</p><h2 className="section-title">Pilih video untuk dianalisis</h2></div></div><label className="upload-dropzone" htmlFor="video-file"><span className="upload-dropzone__icon"><FileVideo2 aria-hidden="true" /></span><strong>{file ? file.name : "Pilih file video"}</strong><span>{file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB · hanya digunakan di pratinjau` : "MP4, MOV, AVI, atau MKV · sumber tidak diunggah"}</span><span className="upload-dropzone__button">Telusuri file <Upload aria-hidden="true" /></span><Input className="sr-only" type="file" id="video-file" accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,.mkv" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label><div className="analysis-config-row"><label className="form-field"><span>Model untuk analisis</span><Select value={model} onValueChange={setModel}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Deteksi APD v2.4">Deteksi APD · v2.4</SelectItem><SelectItem value="Intrusi Area v1.8">Intrusi Area · v1.8</SelectItem><SelectItem value="Deteksi Kendaraan v1.2">Deteksi Kendaraan · v1.2</SelectItem></SelectContent></Select></label><label className="form-field"><span>Rentang video</span><Select defaultValue="penuh"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="penuh">Seluruh video</SelectItem><SelectItem value="khusus">Rentang tertentu</SelectItem></SelectContent></Select></label></div><div className="analysis-upload-actions"><span className="text-xs text-muted-foreground">Model dan versi ditetapkan per job</span><Button disabled={!file} onClick={queueAnalysis}><Play aria-hidden="true" />Masukkan antrean</Button></div></CardContent></Card>
        <aside className="analysis-side-panel"><div className="analysis-queue-summary"><div><p className="page-eyebrow">KAPASITAS OFFLINE</p><strong>2 / 4</strong><span>worker sedang digunakan</span></div><div className="queue-ring" aria-label="50 persen kapasitas"><span>50<small>%</small></span></div></div><div className="analysis-policy"><span className="analysis-policy__icon"><Film aria-hidden="true" /></span><div><strong>Terpisah dari inferensi live</strong><p>Job offline memakai konfigurasi sendiri dan tidak memicu alert operasional.</p></div></div><div className="analysis-side-panel__foot">Batas file dan codec final mengikuti konfigurasi lingkungan.</div></aside>
      </div>
      <section className="dashboard-section"><SectionHeading title="Riwayat analisis" note={`${jobs.length} job · file terbaru di atas`} action={<Button variant="ghost" size="sm" onClick={() => setNotice("Riwayat analisis difilter ke job hari ini.")}>Hari ini</Button>} /><div className="table-frame"><div className="analysis-job-list">{jobs.map((job) => <div className="analysis-job-row" key={job.id}><span className="analysis-job-icon"><FileVideo2 aria-hidden="true" /></span><span className="analysis-job-copy"><strong>{job.fileName}</strong><small>{job.id} <span>·</span> {job.model} <span>·</span> {job.createdAt}</small></span><div className="analysis-job-progress"><span>{job.status === "Diproses" ? `${job.progress}%` : job.status === "Selesai" ? job.duration : job.status}</span><Progress value={job.progress} aria-label={`Progres ${job.fileName}`} className={job.status === "Selesai" ? "progress--complete" : ""} /></div><StatusPill tone={jobTone(job.status)}>{job.status}</StatusPill>{job.status === "Antrean" || job.status === "Diproses" ? <Button variant="ghost" size="icon" aria-label={`Batalkan ${job.fileName}`} onClick={() => { cancelAnalysisJob(job.id); setNotice(`Job ${job.id} dibatalkan pada simulasi.`); }}><X aria-hidden="true" /></Button> : <Button variant="ghost" size="icon" aria-label={`Buka hasil ${job.fileName}`} onClick={() => setNotice(`Hasil ${job.id} tersedia sebagai contoh hasil.`)}><Play aria-hidden="true" /></Button>}</div>)}</div></div></section>
    </AppShell>
  );
}