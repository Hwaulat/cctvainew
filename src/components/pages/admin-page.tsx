import { useState } from "react";
import { ArrowRight, Check, ChevronRight, CircleUserRound, Database, Fingerprint, HardDrive, KeyRound, Server, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { AppShell } from "@/components/app-shell";
import { DemoNote, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { auditEntries } from "@/lib/cctv-data";

const roles = [
  { name: "Admin Sistem", description: "Pengaturan, akses, dan seluruh site", initials: "AS", access: "Penuh" },
  { name: "AI Engineer", description: "Registry model dan deployment AI", initials: "AI", access: "Konfigurasi" },
  { name: "Supervisor", description: "Validasi kejadian dan laporan area", initials: "SV", access: "Operasional" },
  { name: "Operator", description: "Live view, playback, dan tinjauan", initials: "OP", access: "Pemantauan" },
  { name: "Viewer / Auditor", description: "Akses baca dan audit sesuai cakupan", initials: "VA", access: "Baca saja" },
];

export function AdminPage() {
  const [auditEnabled, setAuditEnabled] = useState(true);
  const [notice, setNotice] = useState("");
  return (
    <AppShell>
      <PageHeader eyebrow="PENGELOLAAN SISTEM · ACCESS & AUDIT" title="Administrasi" description="Tinjau akses peran, kapasitas sistem, dan aktivitas yang dapat diaudit." action={<Button variant="outline" onClick={() => setNotice("Daftar audit diperbarui pada sesi simulasi.")}><Fingerprint aria-hidden="true" />Perbarui audit</Button>} />
      <DemoNote>Pengguna, peran, batas akses, dan audit trail di bawah adalah contoh. Kontrol izin backend belum dikonfigurasi.</DemoNote>
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}
      <div className="admin-overview-grid"><Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><CircleUserRound aria-hidden="true" /></span><strong>5</strong><span>Peran yang tersedia</span><small>Setiap peran membatasi menu dan tindakan</small></CardContent></Card><Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><Server aria-hidden="true" /></span><strong>2 / 2</strong><span>Inference worker</span><small>Latency rata-rata 1,8 detik</small></CardContent></Card><Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><HardDrive aria-hidden="true" /></span><strong>68%</strong><span>Penyimpanan rekaman</span><small>Estimasi retensi 30 hari</small></CardContent></Card><Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><Database aria-hidden="true" /></span><strong>0</strong><span>Job gagal hari ini</span><small>Antrean offline · contoh</small></CardContent></Card></div>
      <div className="admin-main-grid"><section className="dashboard-section"><SectionHeading title="Peran & cakupan akses" note="Matriks konseptual — izin nyata harus dikonfigurasi pada backend." /><div className="role-list">{roles.map((role) => <div className="role-row" key={role.name}><span className="role-avatar">{role.initials}</span><span className="role-row__copy"><strong>{role.name}</strong><small>{role.description}</small></span><StatusPill tone={role.access === "Penuh" ? "warning" : "info"}>{role.access}</StatusPill><Button variant="ghost" size="icon" aria-label={`Lihat ${role.name}`} onClick={() => setNotice(`Ringkasan hak akses ${role.name}: ${role.access.toLowerCase()}.`)}><ChevronRight aria-hidden="true" /></Button></div>)}</div><Link to="/models" className="admin-config-link"><KeyRound aria-hidden="true" /><span>Pengelolaan konfigurasi AI<small>Deployment, versi, dan rollback</small></span><ArrowRight aria-hidden="true" /></Link></section>
        <section className="dashboard-section"><SectionHeading title="Keamanan & retensi" note="Kebijakan lingkungan" /><Card className="security-settings-card"><CardContent className="p-5"><div className="security-setting-row"><span className="security-setting-row__icon"><ShieldCheck aria-hidden="true" /></span><span><strong>Audit aktivitas</strong><small>Catat perubahan dan ekspor rekaman</small></span><Switch checked={auditEnabled} onCheckedChange={setAuditEnabled} aria-label="Aktifkan audit aktivitas" /></div><div className="security-setting-row"><span className="security-setting-row__icon"><HardDrive aria-hidden="true" /></span><span><strong>Retensi video</strong><small>30 hari · contoh kebijakan</small></span><StatusPill tone="info">Terjadwal</StatusPill></div><div className="security-setting-row"><span className="security-setting-row__icon"><KeyRound aria-hidden="true" /></span><span><strong>Lingkup unduh</strong><small>Hanya pengguna berwenang</small></span><Check className="size-4 text-status-online" aria-label="Aktif" /></div></CardContent></Card><Button variant="outline" className="mt-3" onClick={() => setNotice("Pengaturan keamanan nyata akan dikelola setelah akun dan peran dihubungkan.")}>Pengaturan akses <ArrowRight aria-hidden="true" /></Button></section></div>
      <section className="dashboard-section"><SectionHeading title="Jejak audit" note="Aktivitas terbaru di lingkungan contoh" action={<Button variant="ghost" size="sm" onClick={() => setNotice("Riwayat audit ditampilkan dari data contoh.")}>Lihat semua <ArrowRight aria-hidden="true" /></Button>} /><div className="table-frame"><Table><TableHeader><TableRow><TableHead>Waktu</TableHead><TableHead>Pengguna</TableHead><TableHead>Aktivitas</TableHead><TableHead>Objek</TableHead><TableHead>Kategori</TableHead></TableRow></TableHeader><TableBody>{auditEnabled ? auditEntries.map((item) => <TableRow key={`${item.time}-${item.action}`}><TableCell>{item.time}</TableCell><TableCell><span className="table-primary">{item.person}</span></TableCell><TableCell>{item.action}</TableCell><TableCell>{item.detail}</TableCell><TableCell><StatusPill tone="neutral">{item.category}</StatusPill></TableCell></TableRow>) : <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">Audit dinonaktifkan pada sesi pratinjau.</TableCell></TableRow>}</TableBody></Table></div></section>
    </AppShell>
  );
}