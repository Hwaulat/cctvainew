import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ArrowRight, BellRing, Camera, CircleCheck, Cpu, Download, HardDrive, Radio, ShieldAlert, Signal, Siren } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { CameraFeedCard, DemoNote, MetricCard, PageHeader, ReviewBadge, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { initialEvents } from "@/lib/cctv-data";

const hourlyBars = [18, 30, 25, 48, 37, 58, 44, 71, 55, 82, 61, 93];

export function OverviewPage() {
  const { cameras, events, jobs } = useAppState();
  const onlineCount = cameras.filter((camera) => camera.status === "online").length;
  const criticalCount = events.filter((event) => event.severity === "Kritis" && event.reviewStatus === "Baru").length;
  const activeJobs = jobs.filter((job) => job.status === "Diproses" || job.status === "Antrean").length;

  return (
    <AppShell>
      <PageHeader
        eyebrow="PUSAT OPERASI · IKHTISAR HARIAN"
        title="Pantau situasi, tetap selangkah lebih sigap."
        description="Ringkasan kamera, analitik AI, dan kondisi layanan di Pabrik Cikarang."
        action={<Button asChild variant="outline"><Link to="/reports"><Download aria-hidden="true" />Unduh ringkasan</Link></Button>}
      />
      <DemoNote />

      <section className="metric-grid" aria-label="Statistik utama">
        <MetricCard label="Kamera terhubung" value={`${onlineCount} / ${cameras.length}`} change="Semua area · 1 perlu diperiksa" icon={Camera} tone="online" />
        <MetricCard label="Kejadian hari ini" value="24" change="↑ 12% dari shift sebelumnya" icon={BellRing} tone="warning" />
        <MetricCard label="Model aktif" value="7" change="2 model pada 1 kamera" icon={Cpu} tone="primary" />
        <MetricCard label="Perlu ditinjau" value={String(events.filter((event) => event.reviewStatus === "Baru").length + 2)} change={`${criticalCount} prioritas kritis · ${activeJobs} job berjalan`} icon={ShieldAlert} tone="critical" />
      </section>

      <div className="overview-main-grid">
        <section className="dashboard-section" aria-labelledby="activity-heading">
          <Card className="chart-panel">
            <CardContent className="p-5 sm:p-6">
              <div className="chart-panel__head">
                <div>
                  <p className="page-eyebrow">AKTIVITAS AI · 24 JAM</p>
                  <h2 id="activity-heading" className="chart-panel__title">Tren kejadian</h2>
                </div>
                <span className="chart-summary"><span className="chart-summary__dot" />24 kejadian</span>
              </div>
              <div className="chart-visual" role="img" aria-label="Grafik contoh kejadian AI berdasarkan jam selama 24 jam">
                <svg className="activity-chart" viewBox="0 0 720 164" preserveAspectRatio="none" aria-hidden="true">
                  <line x1="0" y1="30" x2="720" y2="30" className="chart-gridline" />
                  <line x1="0" y1="75" x2="720" y2="75" className="chart-gridline" />
                  <line x1="0" y1="120" x2="720" y2="120" className="chart-gridline" />
                  <path d="M0 128 C40 125 48 104 88 110 S140 86 178 98 S221 80 265 90 S315 52 354 68 S400 95 442 67 S486 76 530 46 S577 66 616 39 S675 37 720 21" className="chart-line chart-line--primary" />
                  <path d="M0 141 C55 139 66 132 108 136 S170 121 219 130 S267 111 314 119 S370 105 408 115 S456 98 505 106 S548 95 590 101 S663 81 720 89" className="chart-line chart-line--secondary" />
                  <circle cx="720" cy="21" r="4" className="chart-point chart-point--primary" />
                </svg>
                <div className="chart-axis"><span>00.00</span><span>04.00</span><span>08.00</span><span>12.00</span><span>16.00</span><span>20.00</span><span>24.00</span></div>
              </div>
              <div className="chart-footnote"><span><span className="chart-legend-dot chart-legend-dot--primary" />Kejadian live</span><span><span className="chart-legend-dot chart-legend-dot--secondary" />Analisis offline</span><span className="text-muted-foreground">Puncak aktivitas · 10.00–12.00</span></div>
            </CardContent>
          </Card>
        </section>

        <section className="dashboard-section" aria-labelledby="priority-heading">
          <div className="priority-panel">
            <SectionHeading title="Prioritas sekarang" note="Kejadian yang menunggu tinjauan operator" action={<Link className="text-sm font-semibold text-primary" to="/events">Semua <ArrowRight aria-hidden="true" className="ml-1 inline size-4" /></Link>} />
            <div className="priority-list">
              {events.filter((event) => event.reviewStatus === "Baru").slice(0, 3).map((event) => (
                <Link to="/events" key={event.id} className="priority-item">
                  <span className={`priority-item__indicator priority-item__indicator--${event.severity === "Kritis" ? "critical" : "warning"}`}><Siren aria-hidden="true" /></span>
                  <span className="priority-item__copy"><span className="priority-item__title">{event.event}</span><span className="priority-item__meta">{event.camera} · {event.time}</span></span>
                  <span className="priority-item__confidence">{event.confidence}%</span>
                </Link>
              ))}
              {events.filter((event) => event.reviewStatus === "Baru").length === 0 ? <p className="text-sm text-muted-foreground">Tidak ada kejadian baru yang perlu ditinjau.</p> : null}
            </div>
            <div className="priority-footer"><StatusPill tone="warning"><span>{events.filter((event) => event.reviewStatus === "Baru").length} menunggu</span></StatusPill><span>Terakhir diperbarui 11:28 WIB</span></div>
          </div>
        </section>
      </div>

      <section className="dashboard-section" aria-labelledby="camera-heading">
        <SectionHeading title="Kamera pilihan" note="Pratinjau feed area dengan deteksi AI aktif" action={<Button asChild variant="ghost" size="sm"><Link to="/live">Buka live monitoring <ArrowRight aria-hidden="true" /></Link></Button>} />
        <div className="camera-grid camera-grid--overview">
          {cameras.slice(0, 3).map((camera, index) => <CameraFeedCard key={camera.id} camera={camera} overlay={index !== 2} />)}
        </div>
      </section>

      <div className="overview-bottom-grid">
        <section className="dashboard-section" aria-labelledby="systems-heading">
          <SectionHeading title="Kesehatan sistem" note="Status ringkas layanan utama" action={<Link to="/admin" className="text-sm font-semibold text-primary">Detail sistem <ArrowRight aria-hidden="true" className="ml-1 inline size-4" /></Link>} />
          <div className="service-list">
            <div className="service-row"><span className="service-row__icon"><Radio aria-hidden="true" /></span><span className="service-row__label"><strong>Video streaming</strong><small>15 stream aktif · 1 terputus</small></span><StatusPill tone="online">Normal</StatusPill></div>
            <div className="service-row"><span className="service-row__icon"><Cpu aria-hidden="true" /></span><span className="service-row__label"><strong>Inference worker</strong><small>7 model aktif · latency 1,8 dtk</small></span><StatusPill tone="online">Normal</StatusPill></div>
            <div className="service-row"><span className="service-row__icon"><HardDrive aria-hidden="true" /></span><span className="service-row__label"><strong>Penyimpanan rekaman</strong><small>68% kapasitas · retensi 30 hari</small></span><StatusPill tone="warning">Perhatian</StatusPill></div>
          </div>
        </section>
        <section className="dashboard-section" aria-labelledby="review-heading">
          <SectionHeading title="Ulasan terbaru" note="Status verifikasi oleh operator" action={<Link to="/events" className="text-sm font-semibold text-primary">Riwayat <ArrowRight aria-hidden="true" className="ml-1 inline size-4" /></Link>} />
          <div className="review-list">
            {events.filter((event) => event.reviewStatus !== "Baru").slice(0, 3).map((event) => (
              <div className="review-list__row" key={event.id}><span className="review-list__check"><CircleCheck aria-hidden="true" /></span><span className="review-list__copy"><strong>{event.event}</strong><small>{event.camera} · {event.time}</small></span><ReviewBadge status={event.reviewStatus} /></div>
            ))}
          </div>
        </section>
      </div>
      <p className="dashboard-disclaimer"><Signal aria-hidden="true" />Hasil AI adalah indikator untuk membantu pemantauan, bukan keputusan otomatis. Validasi kejadian dilakukan oleh operator.</p>
    </AppShell>
  );
}