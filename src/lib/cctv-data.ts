export type CameraStatus = "online" | "offline" | "degraded";
export type CameraScene = "warehouse" | "dock" | "factory" | "corridor";
export type ReviewStatus = "New" | "In Review" | "Confirmed" | "False Positive" | "Resolved";
export type Severity = "Critical" | "High" | "Medium" | "Low";

export interface CameraRecord {
  id: string;
  code: string;
  name: string;
  area: string;
  room?: string;
  site: string;
  status: CameraStatus;
  scene: CameraScene;
  recording: boolean;
  models: string[];
  host?: string;
  port?: number;
  username?: string;
  streamUrl?: string;
  lastSeen: string;
}

export interface EventRecord {
  id: string;
  date?: string;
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
  status: "Completed" | "Processing" | "Queued" | "Failed" | "Cancelled";
  progress: number;
  duration: string;
}

export interface ClipRecord {
  id: string;
  camera: string;
  area?: string;
  date?: string;
  range: string;
  duration: string;
  createdAt: string;
  status: "Ready" | "Processing" | "Queued" | "Failed";
}

export interface AreaRecord {
  id: string;
  code: string;
  name: string;
  site: string;
  description: string;
  status: "Active" | "Inactive";
}

export const initialAreas: AreaRecord[] = [
  { id: "area-01", code: "AR-GDG", name: "Main Warehouse", site: "by Ragdalion Technology", description: "Main distribution & sorting rack zone", status: "Active" },
  { id: "area-02", code: "AR-LDB", name: "Loading Bay", site: "by Ragdalion Technology", description: "Logistics fleet loading & unloading gate", status: "Active" },
  { id: "area-03", code: "AR-PRD", name: "Production", site: "by Ragdalion Technology", description: "Assembly line and PPE monitoring", status: "Active" },
  { id: "area-04", code: "AR-UTL", name: "Utility Room", site: "by Ragdalion Technology", description: "Electrical panel & utility corridor", status: "Active" },
  { id: "area-05", code: "AR-PKR", name: "East Parking", site: "by Ragdalion Technology", description: "East vehicle gate access", status: "Active" },
];

export const initialCameras: CameraRecord[] = [
  { id: "cam-01", code: "CAM-01", name: "North Distribution Rack", area: "Main Warehouse", site: "by Ragdalion Technology", status: "online", scene: "warehouse", recording: true, models: ["PPE Detection", "Counting People"], lastSeen: "11:28:04" },
  { id: "cam-02", code: "CAM-02", name: "Loading Bay Gate", area: "Loading Bay", site: "by Ragdalion Technology", status: "online", scene: "dock", recording: true, models: ["Counting People", "Smoke Detection"], lastSeen: "11:28:03" },
  { id: "cam-03", code: "CAM-03", name: "Production Line 2", area: "Production", site: "by Ragdalion Technology", status: "degraded", scene: "factory", recording: true, models: ["PPE Detection", "Smoke Detection"], lastSeen: "11:27:51" },
  { id: "cam-04", code: "CAM-04", name: "Utility Corridor", area: "Utility Room", site: "by Ragdalion Technology", status: "online", scene: "corridor", recording: true, models: ["Smoke Detection"], lastSeen: "11:28:02" },
  { id: "cam-05", code: "CAM-05", name: "East Parking Access", area: "East Parking", site: "by Ragdalion Technology", status: "offline", scene: "dock", recording: false, models: ["Counting People"], lastSeen: "10:54:17" },
  { id: "cam-06", code: "CAM-06", name: "South Sorting Area", area: "Main Warehouse", site: "by Ragdalion Technology", status: "online", scene: "warehouse", recording: true, models: ["PPE Detection"], lastSeen: "11:28:01" },
];

export const initialEvents: EventRecord[] = [
  { id: "EV-2038", date: "2026-12-03", time: "11:18:42", camera: "Production Line 2", cameraId: "CAM-03", area: "Production", event: "PPE not detected", model: "PPE Detection v2.4", confidence: 94, severity: "Critical", reviewStatus: "New" },
  { id: "EV-2037", date: "2026-12-03", time: "11:12:09", camera: "Loading Bay Gate", cameraId: "CAM-02", area: "Loading Bay", event: "Smoke detected in loading zone", model: "Smoke Detection v1.4", confidence: 88, severity: "Critical", reviewStatus: "In Review" },
  { id: "EV-2036", date: "2026-12-03", time: "10:58:31", camera: "North Distribution Rack", cameraId: "CAM-01", area: "Main Warehouse", event: "Occupancy threshold exceeded", model: "Counting People v1.0", confidence: 91, severity: "High", reviewStatus: "Confirmed" },
  { id: "EV-2035", date: "2026-12-03", time: "10:43:17", camera: "Utility Corridor", cameraId: "CAM-04", area: "Utility Room", event: "Light smoke detected", model: "Smoke Detection v1.4", confidence: 78, severity: "High", reviewStatus: "New" },
  { id: "EV-2034", date: "2026-12-03", time: "10:26:54", camera: "Production Line 2", cameraId: "CAM-03", area: "Production", event: "Reflective vest", model: "PPE Detection v2.4", confidence: 63, severity: "Low", reviewStatus: "False Positive" },
  { id: "EV-2033", date: "2026-12-03", time: "10:14:08", camera: "East Parking Access", cameraId: "CAM-05", area: "East Parking", event: "People count spike", model: "Counting People v1.0", confidence: 86, severity: "Medium", reviewStatus: "Resolved" },
  { id: "EV-2032", date: "2026-12-03", time: "09:52:26", camera: "North Distribution Rack", cameraId: "CAM-01", area: "Main Warehouse", event: "Safety helmet", model: "PPE Detection v2.4", confidence: 97, severity: "Low", reviewStatus: "Confirmed" },
  { id: "EV-2031", date: "2026-12-03", time: "09:44:15", camera: "South Sorting Area", cameraId: "CAM-06", area: "Main Warehouse", event: "PPE not detected", model: "PPE Detection v2.4", confidence: 92, severity: "Critical", reviewStatus: "New" },
  { id: "EV-2030", date: "2026-12-03", time: "09:38:50", camera: "Loading Bay Gate", cameraId: "CAM-02", area: "Loading Bay", event: "People entering gate", model: "Counting People v1.0", confidence: 89, severity: "Medium", reviewStatus: "New" },
  { id: "EV-2029", date: "2026-12-03", time: "09:27:12", camera: "Production Line 2", cameraId: "CAM-03", area: "Production", event: "Missing safety gloves", model: "PPE Detection v2.4", confidence: 84, severity: "High", reviewStatus: "New" },
  { id: "EV-2028", date: "2026-12-03", time: "09:15:44", camera: "Utility Corridor", cameraId: "CAM-04", area: "Utility Room", event: "Smoke near electrical panel", model: "Smoke Detection v1.4", confidence: 90, severity: "Critical", reviewStatus: "New" },
  { id: "EV-2027", date: "2026-12-02", time: "17:04:19", camera: "East Parking Access", cameraId: "CAM-05", area: "East Parking", event: "Shift exit crowd count", model: "Counting People v1.0", confidence: 81, severity: "Medium", reviewStatus: "New" },
  { id: "EV-2026", date: "2026-12-02", time: "15:52:03", camera: "South Sorting Area", cameraId: "CAM-06", area: "Main Warehouse", event: "Missing safety helmet", model: "PPE Detection v2.4", confidence: 79, severity: "Medium", reviewStatus: "New" },
  { id: "EV-2025", date: "2026-12-02", time: "14:41:37", camera: "Loading Bay Gate", cameraId: "CAM-02", area: "Loading Bay", event: "Smoke exhaust anomaly", model: "Smoke Detection v1.4", confidence: 87, severity: "Critical", reviewStatus: "New" },
  { id: "EV-2024", date: "2026-12-02", time: "13:29:55", camera: "North Distribution Rack", cameraId: "CAM-01", area: "Main Warehouse", event: "Incomplete reflective vest", model: "PPE Detection v2.4", confidence: 74, severity: "Low", reviewStatus: "New" },
];

export const initialJobs: AnalysisJob[] = [
  { id: "AN-0142", fileName: "production_morning_shift.mp4", model: "PPE Detection v2.4", createdAt: "11:05", status: "Processing", progress: 68, duration: "00:18:42" },
  { id: "AN-0141", fileName: "loading_bay_1100.mp4", model: "Counting People v1.0", createdAt: "10:32", status: "Completed", progress: 100, duration: "00:06:18" },
  { id: "AN-0140", fileName: "utility_recording.mp4", model: "Smoke Detection v1.4", createdAt: "09:48", status: "Completed", progress: 100, duration: "00:03:54" },
];

export const initialClips: ClipRecord[] = [
  { id: "CL-0081", camera: "CAM-03 · Production Line 2", area: "Production", date: "2026-12-03", range: "10:40:00 — 10:43:30", duration: "03:30", createdAt: "10:51", status: "Ready" },
  { id: "CL-0080", camera: "CAM-02 · Loading Bay Gate", area: "Loading Bay", date: "2026-12-03", range: "10:58:00 — 11:02:15", duration: "04:15", createdAt: "10:21", status: "Processing" },
  { id: "CL-0079", camera: "CAM-01 · North Distribution Rack", area: "Main Warehouse", date: "2026-12-02", range: "09:45:00 — 09:47:20", duration: "02:20", createdAt: "09:50", status: "Ready" },
];

export interface ModelRecord {
  id: string;
  modelId: string;
  name: string;
  modelCode: string;
  task: string;
  version: string;
  runtime: string;
  classes: string;
  endpoint: string;
  threshold: number;
  requireRoi: boolean;
  requireLine: boolean;
  alertLevel: "Info" | "Warning" | "Critical";
  status: "Active" | "Inactive";
  assignments: number;
  updated: string;
}

export interface AuditEntry {
  time: string;
  person: string;
  action: string;
  detail: string;
  category: string;
}

export const modelRegistry: ModelRecord[] = [
  {
    id: "mdl-counting",
    modelId: "MDL-001",
    name: "Counting People",
    modelCode: "COUNTING_PEOPLE",
    task: "Counting",
    version: "v1.0",
    runtime: "ONNX Runtime",
    classes: "person",
    endpoint: "/models/counting_people_v1.0.onnx",
    threshold: 0.6,
    requireRoi: false,
    requireLine: true,
    alertLevel: "Info",
    status: "Active",
    assignments: 3,
    updated: "02 Dec 2026",
  },
  {
    id: "mdl-ppe",
    modelId: "MDL-002",
    name: "PPE Detection",
    modelCode: "PPE_DETECTION",
    task: "Object Detection",
    version: "v2.4",
    runtime: "ONNX Runtime",
    classes: "helmet, vest, gloves",
    endpoint: "/models/ppe_detection_v2.4.onnx",
    threshold: 0.68,
    requireRoi: true,
    requireLine: false,
    alertLevel: "Critical",
    status: "Active",
    assignments: 3,
    updated: "02 Dec 2026",
  },
  {
    id: "mdl-smoke",
    modelId: "MDL-003",
    name: "Smoke Detection",
    modelCode: "SMOKE_DETECTION",
    task: "Object Detection",
    version: "v1.4",
    runtime: "ONNX Runtime",
    classes: "smoke, fire",
    endpoint: "/models/smoke_detection_v1.4.onnx",
    threshold: 0.65,
    requireRoi: true,
    requireLine: false,
    alertLevel: "Critical",
    status: "Active",
    assignments: 3,
    updated: "29 Nov 2026",
  },
];

export const auditEntries: AuditEntry[] = [
  { time: "11:21:05", person: "Rina A.", action: "Reviewed event", detail: "EV-2037 · Loading Bay", category: "Events" },
  { time: "11:05:42", person: "Dimas P.", action: "Started video analysis", detail: "production_morning_shift.mp4", category: "Analysis" },
  { time: "10:54:17", person: "System", action: "Camera disconnected", detail: "CAM-05 · East Parking", category: "Cameras" },
  { time: "10:32:26", person: "Rina A.", action: "Exported recording clip", detail: "CL-0079 · CAM-01", category: "Recordings" },
  { time: "09:16:03", person: "Dimas P.", action: "Model activated", detail: "Smoke Detection v1.4", category: "Models" },
];

export const isValidClipRange = (start: string, end: string) => start < end;

export function generateNextCameraCode(cameras: CameraRecord[]) {
  const maxNum = cameras.reduce((max, cam) => {
    const match = /(\d+)$/.exec(cam.code);
    const num = match ? Number(match[1]) : 0;
    return Math.max(max, num);
  }, 0);
  return `CAM-${String(maxNum + 1).padStart(3, "0")}`;
}

export function generateNextModelCode(models: ModelRecord[]) {
  const maxNum = models.reduce((max, mdl) => {
    const match = /(\d+)$/.exec(mdl.modelId);
    const num = match ? Number(match[1]) : 0;
    return Math.max(max, num);
  }, 0);
  return `MDL-${String(maxNum + 1).padStart(3, "0")}`;
}

export function bumpVersionString(version: string) {
  const match = /^v?(\d+)\.(\d+)$/i.exec(version.trim());
  if (!match) return "v1.0";
  const major = Number(match[1]);
  const minor = Number(match[2]) + 1;
  return `v${major}.${minor}`;
}

export function generateNextModelVersion(models: ModelRecord[], modelCode?: string) {
  const code = modelCode?.trim().toUpperCase();
  if (code) {
    const existing = models.find((m) => m.modelCode.toUpperCase() === code);
    if (existing) {
      return bumpVersionString(existing.version);
    }
  }
  return "v1.0";
}

export function isValidHostOrIp(value: string) {
  const v = value.trim();
  if (!v) return false;
  const ipv4 =
    /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
  if (/^[0-9.]+$/.test(v)) {
    return ipv4.test(v);
  }
  const hostname =
    /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
  return hostname.test(v);
}

export function isValidStreamUrl(value: string) {
  return /^(rtsps?|https?):\/\/\S+$/i.test(value.trim());
}

export interface UserAccountRecord {
  id: string;
  username: string;
  email: string;
  role: string;
  position: string;
  status: "Active" | "Inactive";
}

export const initialUsers: UserAccountRecord[] = [
  { id: "usr-01", username: "User Dummy 01", email: "user01@example.com", role: "Operator", position: "Operator", status: "Active" },
  { id: "usr-02", username: "User Dummy 02", email: "user02@example.com", role: "Operator", position: "Operator", status: "Active" },
  { id: "usr-03", username: "PIC Dummy 03", email: "pic03@example.com", role: "PIC", position: "Supervisor", status: "Active" },
  { id: "usr-04", username: "User Dummy 04", email: "user04@example.com", role: "Operator", position: "Operator", status: "Active" },
  { id: "usr-05", username: "Lead Dummy 05", email: "lead05@example.com", role: "Group Head", position: "Manager", status: "Active" },
  { id: "usr-06", username: "User Dummy 06", email: "user06@example.com", role: "Operator", position: "Operator", status: "Active" },
  { id: "usr-07", username: "User Dummy 07", email: "user07@example.com", role: "Operator", position: "Operator", status: "Active" },
  { id: "usr-08", username: "Staff Dummy 08", email: "staff08@example.com", role: "Warehouse", position: "PPIC", status: "Active" },
  { id: "usr-09", username: "Staff Dummy 09", email: "staff09@example.com", role: "Warehouse", position: "PPIC", status: "Active" },
  { id: "usr-10", username: "Admin Dummy 10", email: "admin10@example.com", role: "Admin", position: "System Admin", status: "Active" },
  { id: "usr-11", username: "PIC Dummy 11", email: "pic11@example.com", role: "PIC", position: "Supervisor", status: "Active" },
  { id: "usr-12", username: "User Dummy 12", email: "user12@example.com", role: "Operator", position: "Operator", status: "Inactive" },
];

export interface ModulePermission {
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
}

export const PERMISSION_MENU_ITEMS: { name: string; viewOnly?: boolean }[] = [
  { name: "Overview", viewOnly: true },
  { name: "Live Monitoring", viewOnly: true },
  { name: "Events" },
  { name: "Video Analysis" },
  { name: "Recordings & Clips" },
  { name: "Reports", viewOnly: true },
  { name: "Areas & Cameras" },
  { name: "AI Models" },
  { name: "Users Management" },
];

export interface RolePermissionRecord {
  id: string;
  role: string;
  description: string;
  modules: Record<string, ModulePermission>;
}

function makePerms(
  config: Partial<Record<string, Partial<ModulePermission> | boolean>>,
): Record<string, ModulePermission> {
  return Object.fromEntries(
    PERMISSION_MENU_ITEMS.map((item) => {
      const entry = config[item.name];
      if (entry === true) {
        return [item.name, { view: true, create: !item.viewOnly, update: !item.viewOnly, delete: !item.viewOnly }];
      }
      if (!entry) {
        return [item.name, { view: false, create: false, update: false, delete: false }];
      }
      return [
        item.name,
        {
          view: Boolean(entry.view),
          create: Boolean(entry.create),
          update: Boolean(entry.update),
          delete: Boolean(entry.delete),
        },
      ];
    }),
  );
}

export const initialRolePermissions: RolePermissionRecord[] = [
  {
    id: "role-admin",
    role: "Admin",
    description: "Full access to all modules and user management",
    modules: makePerms(Object.fromEntries(PERMISSION_MENU_ITEMS.map((m) => [m.name, true]))),
  },
  {
    id: "role-group-head",
    role: "Group Head",
    description: "Operational monitoring, reports, and area approvals",
    modules: makePerms({
      Overview: true,
      "Live Monitoring": true,
      Events: { view: true, create: false, update: true, delete: false },
      "Video Analysis": true,
      "Recordings & Clips": true,
      Reports: true,
      "Areas & Cameras": { view: true, create: true, update: true, delete: false },
    }),
  },
  {
    id: "role-pic",
    role: "PIC",
    description: "Event supervision, operator verification, and evidence clips",
    modules: makePerms({
      Overview: true,
      "Live Monitoring": true,
      Events: { view: true, create: false, update: true, delete: false },
      "Video Analysis": true,
      "Recordings & Clips": true,
      Reports: true,
    }),
  },
  {
    id: "role-operator",
    role: "Operator",
    description: "Live camera monitoring and event review",
    modules: makePerms({
      Overview: true,
      "Live Monitoring": true,
      Events: { view: true, create: false, update: true, delete: false },
      "Recordings & Clips": { view: true, create: true, update: false, delete: false },
    }),
  },
  {
    id: "role-warehouse",
    role: "Warehouse",
    description: "Warehouse area monitoring and report access",
    modules: makePerms({
      Overview: true,
      "Live Monitoring": true,
      Events: { view: true, create: false, update: false, delete: false },
      Reports: true,
    }),
  },
];