export type CameraStatus = "online" | "offline" | "degraded";
export type CameraScene = "warehouse" | "dock" | "factory" | "corridor";
export type ReviewStatus = "Baru" | "Sedang ditinjau" | "Terkonfirmasi" | "Salah deteksi" | "Selesai";
export type Severity = "Kritis" | "Tinggi" | "Sedang" | "Rendah";

export interface CameraRecord {
  id: string;
  code: string;
  name: string;
  area: string;
  site: string;
  status: CameraStatus;
  scene: CameraScene;
  recording: boolean;
  models: string[];
  lastSeen: string;
}

export interface EventRecord {
  id: string;
  time: string;
  camera: string;
  cameraId: string;
  area: string;
  event: string;
  model: string;
  confidence: number;
  severity: Severity;
  reviewStatus: ReviewStatus;
}

export interface AnalysisJob {
  id: string;
  fileName: string;
  model: string;
  createdAt: string;
  status: "Selesai" | "Diproses" | "Antrean" | "Gagal" | "Dibatalkan";
  progress: number;
  duration: string;
}

export interface ClipRecord {
  id: string;
  camera: string;
  range: string;
  duration: string;
  createdAt: string;
  status: "Siap" | "Diproses" | "Antrean" | "Gagal";
}

export const initialCameras: CameraRecord[] = [
  { id: "cam-01", code: "CAM-01", name: "Rak Distribusi Utara", area: "Gudang Utama", site: "Pabrik Cikarang", status: "online", scene: "warehouse", recording: true, models: ["Deteksi APD", "Intrusi Area"], lastSeen: "11:28:04" },
  { id: "cam-02", code: "CAM-02", name: "Gerbang Bongkar Muat", area: "Loading Bay", site: "Pabrik Cikarang", status: "online", scene: "dock", recording: true, models: ["Intrusi Area"], lastSeen: "11:28:03" },
  { id: "cam-03", code: "CAM-03", name: "Lini Produksi 2", area: "Produksi", site: "Pabrik Cikarang", status: "degraded", scene: "factory", recording: true, models: ["Deteksi APD", "Deteksi Objek"], lastSeen: "11:27:51" },
  { id: "cam-04", code: "CAM-04", name: "Koridor Utilitas", area: "Ruang Utilitas", site: "Pabrik Cikarang", status: "online", scene: "corridor", recording: true, models: ["Intrusi Area"], lastSeen: "11:28:02" },
  { id: "cam-05", code: "CAM-05", name: "Akses Parkir Timur", area: "Parkir Timur", site: "Pabrik Cikarang", status: "offline", scene: "dock", recording: false, models: ["Deteksi Kendaraan"], lastSeen: "10:54:17" },
  { id: "cam-06", code: "CAM-06", name: "Area Sortir Selatan", area: "Gudang Utama", site: "Pabrik Cikarang", status: "online", scene: "warehouse", recording: true, models: ["Deteksi APD"], lastSeen: "11:28:01" },
];

export const initialEvents: EventRecord[] = [
  { id: "EV-2038", time: "11:18:42", camera: "Lini Produksi 2", cameraId: "CAM-03", area: "Produksi", event: "APD tidak terdeteksi", model: "Deteksi APD v2.4", confidence: 94, severity: "Kritis", reviewStatus: "Baru" },
  { id: "EV-2037", time: "11:12:09", camera: "Gerbang Bongkar Muat", cameraId: "CAM-02", area: "Loading Bay", event: "Objek memasuki zona", model: "Intrusi Area v1.8", confidence: 88, severity: "Tinggi", reviewStatus: "Sedang ditinjau" },
  { id: "EV-2036", time: "10:58:31", camera: "Rak Distribusi Utara", cameraId: "CAM-01", area: "Gudang Utama", event: "Aktivitas di area terbatas", model: "Intrusi Area v1.8", confidence: 91, severity: "Tinggi", reviewStatus: "Terkonfirmasi" },
  { id: "EV-2035", time: "10:43:17", camera: "Koridor Utilitas", cameraId: "CAM-04", area: "Ruang Utilitas", event: "Gerakan terdeteksi", model: "Intrusi Area v1.8", confidence: 78, severity: "Sedang", reviewStatus: "Baru" },
  { id: "EV-2034", time: "10:26:54", camera: "Lini Produksi 2", cameraId: "CAM-03", area: "Produksi", event: "Rompi reflektif", model: "Deteksi APD v2.4", confidence: 63, severity: "Rendah", reviewStatus: "Salah deteksi" },
  { id: "EV-2033", time: "10:14:08", camera: "Akses Parkir Timur", cameraId: "CAM-05", area: "Parkir Timur", event: "Kendaraan memasuki area", model: "Deteksi Kendaraan v1.2", confidence: 86, severity: "Sedang", reviewStatus: "Selesai" },
  { id: "EV-2032", time: "09:52:26", camera: "Rak Distribusi Utara", cameraId: "CAM-01", area: "Gudang Utama", event: "Helm keselamatan", model: "Deteksi APD v2.4", confidence: 97, severity: "Rendah", reviewStatus: "Terkonfirmasi" },
];

export const initialJobs: AnalysisJob[] = [
  { id: "AN-0142", fileName: "produksi_shift_pagi.mp4", model: "Deteksi APD v2.4", createdAt: "11:05", status: "Diproses", progress: 68, duration: "00:18:42" },
  { id: "AN-0141", fileName: "loading_bay_1100.mp4", model: "Intrusi Area v1.8", createdAt: "10:32", status: "Selesai", progress: 100, duration: "00:06:18" },
  { id: "AN-0140", fileName: "rekaman_utilitas.mp4", model: "Intrusi Area v1.8", createdAt: "09:48", status: "Selesai", progress: 100, duration: "00:03:54" },
];

export const initialClips: ClipRecord[] = [
  { id: "CL-0081", camera: "CAM-03 · Lini Produksi 2", range: "10:40:00 — 10:43:30", duration: "03:30", createdAt: "10:51", status: "Siap" },
  { id: "CL-0080", camera: "CAM-02 · Gerbang Bongkar Muat", range: "10:58:00 — 11:02:15", duration: "04:15", createdAt: "10:21", status: "Diproses" },
  { id: "CL-0079", camera: "CAM-01 · Rak Distribusi Utara", range: "09:45:00 — 09:47:20", duration: "02:20", createdAt: "09:50", status: "Siap" },
];

export const modelRegistry = [
  { name: "Deteksi APD", task: "Klasifikasi objek", version: "v2.4", runtime: "ONNX Runtime", classes: "Helm, rompi, sarung tangan", status: "Aktif", assignments: 8, updated: "02 Des 2026" },
  { name: "Intrusi Area", task: "Deteksi zona", version: "v1.8", runtime: "ONNX Runtime", classes: "Orang, kendaraan", status: "Aktif", assignments: 6, updated: "29 Nov 2026" },
  { name: "Deteksi Kendaraan", task: "Deteksi objek", version: "v1.2", runtime: "TensorRT", classes: "Mobil, truk, forklift", status: "Tersedia", assignments: 2, updated: "26 Nov 2026" },
  { name: "Penghitung Orang", task: "Counting", version: "v0.9", runtime: "ONNX Runtime", classes: "Orang", status: "Draft", assignments: 0, updated: "24 Nov 2026" },
];

export const auditEntries = [
  { time: "11:21:05", person: "Rina A.", action: "Meninjau kejadian", detail: "EV-2037 · Loading Bay", category: "Kejadian" },
  { time: "11:05:42", person: "Dimas P.", action: "Menjalankan analisis video", detail: "produksi_shift_pagi.mp4", category: "Analisis" },
  { time: "10:54:17", person: "Sistem", action: "Koneksi kamera terputus", detail: "CAM-05 · Parkir Timur", category: "Kamera" },
  { time: "10:32:26", person: "Rina A.", action: "Mengekspor klip rekaman", detail: "CL-0079 · CAM-01", category: "Rekaman" },
  { time: "09:16:03", person: "Dimas P.", action: "Model diaktifkan", detail: "Intrusi Area v1.8", category: "Model" },
];

export const isValidClipRange = (start: string, end: string) => start < end;