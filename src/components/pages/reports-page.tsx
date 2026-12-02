import { useState } from "react";
import { ArrowDown, ArrowUp, Download, FileSpreadsheet, ShieldAlert } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { DemoNote, MetricCard, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const reportBars = [34, 52, 45, 70, 61, 86, 73, 92, 63, 76, 52, 68];

function downloadReport() {
  const rows = [
    ["Jenis metrik", "Nilai", "Keterangan"],
    ["Kejadian live", "24", "Hari ini · Pabrik Cikarang"],
    ["Kamera terhubung", "15/16", "1 kamera memerlukan pemeriksaan"],
    ["Job analisis selesai", "12", "Data contoh"],
    ["Model aktif", "7", "Data contoh"],
  ];
  const csv = rows.map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(",")).join("\n");
  const objectUrl = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = "ringkasan-cctv-ai-monitor.csv";
  anchor.click();
  URL.revokeObjectURL(objectUrl);
}

export function ReportsPage() {
  const { events, cameras, jobs } = useAppState();
  const [period, setPeriod] = useState("hari-ini");
  const [notice, setNotice] = useState("");
  return (
    <AppShell>
      <PageHeader eyebrow="INSIGHT · OPERATIONAL REPORTS" title="Laporan & analitik" description="Ringkasan aktivitas operasional, ketersediaan kamera, dan hasil tinjauan." action={<Button onClick={downloadReport}><Download aria-hidden="true" />Ekspor CSV</Button>} />
      <DemoNote>Statistik gabungan di bawah adalah data contoh; jumlah deteksi bukan ukuran akurasi model.</DemoNote>
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}
      <div className="reports-filter-row"><span className="text-sm font-semibold">Periode laporan</span><Select value={period} onValueChange={setPeriod}><SelectTrigger className="w-[175px]" aria-label="Pilih periode laporan"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="hari-ini">Hari ini</SelectItem><SelectItem value="7-hari">7 hari terakhir</SelectItem><SelectItem value="30-hari">30 hari terakhir</SelectItem></SelectContent></Select><span className="text-xs text-muted-foreground">02 Des 2026 · WIB</span></div>
      <section className="metric-grid" aria-label="Metrik laporan"><MetricCard label="Kejadian live" value={String(events.length + 17)} change="↑ 12% dari periode sebelumnya" icon={ShieldAlert} tone="warning" /><MetricCard label="Kamera tersedia" value={`${cameras.filter((camera) => camera.status === "online").length} / ${cameras.length}`} change="93,8% ketersediaan contoh" icon={FileSpreadsheet} tone="online" /><MetricCard label="Job selesai" value={String(jobs.filter((job) => job.status === "Selesai").length + 10)} change="Video offline · data contoh" icon={Download} tone="primary" /><MetricCard label="Review selesai" value="86%" change="↑ 8% dalam 7 hari" icon={ArrowUp} tone="critical" /></section>
      <div className="reports-layout"><Card className="report-chart-panel"><CardContent className="p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="page-eyebrow">KEJADIAN PER JAM</p><h2 className="section-title">Distribusi aktivitas</h2></div><span className="chart-summary"><span className="chart-summary__dot" />Kejadian terdeteksi</span></div><div className="report-bars" role="img" aria-label="Grafik contoh distribusi kejadian per jam">{reportBars.map((value, index) => <div className="report-bar-column" key={`${value}-${index}`}><div className="report-bar-track"><span className="report-bar-fill" style={{ height: `${value}%` }} /></div><span>{String(index * 2).padStart(2, "0")}</span></div>)}</div><div className="report-chart-legend"><span>00.00</span><span>06.00</span><span>12.00</span><span>18.00</span><span>24.00</span></div></CardContent></Card>
        <section className="report-priority-panel"><SectionHeading title="Butuh perhatian" note="Indikator sistem dan tinjauan" /><div className="report-priority-list"><div><StatusPill tone="critical">1 kamera offline</StatusPill><span>CAM-05 · Akses Parkir Timur</span><ArrowUp aria-hidden="true" /></div><div><StatusPill tone="warning">4 kejadian baru</StatusPill><span>Perlu validasi operator</span><ArrowDown aria-hidden="true" /></div><div><StatusPill tone="warning">68% kapasitas</StatusPill><span>Penyimpanan rekaman</span><ArrowUp aria-hidden="true" /></div></div><Button variant="outline" onClick={() => setNotice("Laporan ketersediaan per kamera akan muncul di versi terhubung.")}>Lihat detail kesehatan</Button></section></div>
      <section className="dashboard-section"><SectionHeading title="Ringkasan per area" note="Aktivitas pada periode yang dipilih" action={<Button variant="ghost" size="sm" onClick={downloadReport}><FileSpreadsheet aria-hidden="true" />Ekspor tabel</Button>} /><div className="report-area-list"><div className="report-area-row report-area-row--heading"><span>Area</span><span>Kamera aktif</span><span>Kejadian</span><span>Review selesai</span><span>Tren</span></div>{[{ area: "Gudang Utama", active: "6 / 6", count: 12, trend: "+8%" }, { area: "Produksi", active: "5 / 5", count: 8, trend: "+3%" }, { area: "Loading Bay", active: "3 / 3", count: 3, trend: "−2%" }, { area: "Ruang Utilitas", active: "1 / 2", count: 1, trend: "−12%" }].map((row) => <div className="report-area-row" key={row.area}><span className="report-area-row__name">{row.area}</span><span>{row.active}</span><span>{row.count}</span><span><span className="report-review-progress"><span style={{ width: row.area === "Produksi" ? "76%" : row.area === "Ruang Utilitas" ? "92%" : "88%" }} /></span>{row.area === "Ruang Utilitas" ? "92%" : row.area === "Produksi" ? "76%" : "88%"}</span><span className={row.trend.startsWith("+") ? "text-status-warning" : "text-status-online"}>{row.trend}</span></div>)}</div></section>
    </AppShell>
  );
}