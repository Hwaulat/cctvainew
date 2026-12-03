import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  auditEntries,
  bumpVersionString,
  initialAreas,
  initialCameras,
  initialClips,
  initialEvents,
  initialJobs,
  initialRolePermissions,
  initialUsers,
  modelRegistry,
  PERMISSION_MENU_ITEMS,
  type AnalysisJob,
  type AreaRecord,
  type AuditEntry,
  type CameraRecord,
  type ClipRecord,
  type EventRecord,
  type ModelRecord,
  type RolePermissionRecord,
  type UserAccountRecord,
} from "@/lib/cctv-data";

interface AppStateValue {
  areas: AreaRecord[];
  cameras: CameraRecord[];
  events: EventRecord[];
  jobs: AnalysisJob[];
  clips: ClipRecord[];
  models: ModelRecord[];
  users: UserAccountRecord[];
  rolePermissions: RolePermissionRecord[];
  auditLog: AuditEntry[];
  addArea: (input: { name: string; code: string; description: string }) => void;
  updateArea: (id: string, input: { name: string; code: string; description: string }) => void;
  deleteArea: (id: string) => void;
  toggleAreaStatus: (id: string) => void;
  addCamera: (input: {
    code: string;
    name: string;
    area: string;
    room: string;
    host: string;
    port: number;
    username: string;
    streamUrl: string;
    models: string[];
  }) => void;
  updateCamera: (
    id: string,
    input: {
      name: string;
      area: string;
      room: string;
      host: string;
      port: number;
      username: string;
      streamUrl: string;
      models: string[];
    },
  ) => void;
  toggleCameraRecording: (id: string) => void;
  cycleCameraStatus: (id: string) => void;
  updateEventStatus: (id: string, status: string) => void;
  addAnalysisJob: (fileName: string, model: string) => void;
  cancelAnalysisJob: (id: string) => void;
  addClip: (camera: string, start: string, end: string, area?: string, date?: string) => void;
  deleteClip: (id: string) => void;
  addModel: (input: {
    modelId: string;
    name: string;
    modelCode: string;
    task: string;
    version: string;
    classes: string;
    endpoint: string;
    threshold: number;
    requireRoi: boolean;
    requireLine: boolean;
    alertLevel: "Info" | "Warning" | "Critical";
    status: "Active" | "Inactive";
  }) => void;
  updateModel: (
    id: string,
    input: {
      name: string;
      modelCode: string;
      task: string;
      version: string;
      classes: string;
      endpoint: string;
      threshold: number;
      requireRoi: boolean;
      requireLine: boolean;
      alertLevel: "Info" | "Warning" | "Critical";
      status: "Active" | "Inactive";
    },
  ) => void;
  deleteModel: (id: string) => void;
  setModelStatus: (id: string, status: ModelRecord["status"]) => void;
  bumpModelVersion: (id: string) => string | null;
  addUser: (input: Omit<UserAccountRecord, "id">) => void;
  updateUser: (id: string, input: Omit<UserAccountRecord, "id">) => void;
  deleteUser: (id: string) => void;
  toggleUserStatus: (id: string) => void;
  addRole: (role: string, description?: string) => void;
  updateRole: (roleId: string, role: string, description?: string) => void;
  deleteRole: (roleId: string) => void;
  setRoleModulePermission: (
    roleId: string,
    moduleName: string,
    field: "all" | "view" | "create" | "update" | "delete",
    value: boolean,
  ) => void;
  recordAudit: (action: string, detail: string, category: string) => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

function formatNowTime() {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [areas, setAreas] = useState(initialAreas);
  const [cameras, setCameras] = useState(initialCameras);
  const [events, setEvents] = useState(initialEvents);
  const [jobs, setJobs] = useState(initialJobs);
  const [clips, setClips] = useState(initialClips);
  const [models, setModels] = useState(modelRegistry);
  const [users, setUsers] = useState(initialUsers);
  const [rolePermissions, setRolePermissions] = useState(initialRolePermissions);
  const [auditLog, setAuditLog] = useState(auditEntries);

  const recordAudit = useCallback((action: string, detail: string, category: string) => {
    setAuditLog((current) => [
      {
        time: formatNowTime(),
        person: "Rina A.",
        action,
        detail,
        category,
      },
      ...current,
    ]);
  }, []);

  // Simulate gradual progress for analysis jobs & clip generation
  useEffect(() => {
    const timer = window.setInterval(() => {
      setJobs((current) => {
        let changed = false;
        const next = current.map((job) => {
          if (job.status === "Queued") {
            changed = true;
            return { ...job, status: "Processing" as const, progress: 18 };
          }
          if (job.status === "Processing") {
            changed = true;
            const nextProgress = Math.min(100, job.progress + 22);
            if (nextProgress >= 100) {
              return {
                ...job,
                status: "Completed" as const,
                progress: 100,
                duration: job.duration === "—" ? "00:08:15" : job.duration,
              };
            }
            return { ...job, progress: nextProgress };
          }
          return job;
        });
        return changed ? next : current;
      });

      setClips((current) => {
        let changed = false;
        const next = current.map((clip) => {
          if (clip.status === "Queued") {
            changed = true;
            return { ...clip, status: "Processing" as const };
          }
          if (clip.status === "Processing") {
            changed = true;
            return { ...clip, status: "Ready" as const };
          }
          return clip;
        });
        return changed ? next : current;
      });
    }, 1800);

    return () => window.clearInterval(timer);
  }, []);

  const value = useMemo<AppStateValue>(
    () => ({
      areas,
      cameras,
      events,
      jobs,
      clips,
      models,
      users,
      rolePermissions,
      auditLog,
      recordAudit,
      addArea: ({ name, code, description }) => {
        setAreas((current) => [
          ...current,
          {
            id: `area-${Date.now()}`,
            code,
            name,
            site: "by Ragdalion Technology",
            description: description || "New monitoring area",
            status: "Active",
          },
        ]);
        recordAudit("Added new area", `${code} · ${name}`, "Cameras");
      },
      updateArea: (id, { name, code, description }) => {
        const existing = areas.find((item) => item.id === id);
        setAreas((current) =>
          current.map((area) =>
            area.id === id
              ? {
                  ...area,
                  code,
                  name,
                  description: description || "Monitoring area",
                }
              : area,
          ),
        );
        if (existing && existing.name !== name) {
          setCameras((current) =>
            current.map((cam) => (cam.area === existing.name ? { ...cam, area: name } : cam)),
          );
        }
        recordAudit("Updated area", `${code} · ${name}`, "Cameras");
      },
      deleteArea: (id) => {
        const target = areas.find((item) => item.id === id);
        setAreas((current) => current.filter((area) => area.id !== id));
        if (target) {
          recordAudit("Deleted area", `${target.code} · ${target.name}`, "Cameras");
        }
      },
      toggleAreaStatus: (id) => {
        setAreas((current) =>
          current.map((area) => {
            if (area.id !== id) return area;
            const nextStatus = area.status === "Active" ? "Inactive" : "Active";
            recordAudit("Changed area status", `${area.code} → ${nextStatus}`, "Cameras");
            return { ...area, status: nextStatus };
          }),
        );
      },
      addCamera: ({ code, name, area, room, host, port, username, streamUrl, models: selectedModels }) => {
        setCameras((current) => [
          ...current,
          {
            id: `cam-${Date.now()}`,
            code,
            name,
            area,
            room,
            site: "by Ragdalion Technology",
            status: "offline",
            scene: "corridor",
            recording: false,
            models: selectedModels,
            host,
            port,
            username,
            streamUrl,
            lastSeen: "Not connected yet",
          },
        ]);
        recordAudit("Registered new camera", `${code} · ${name} (${area} / ${room})`, "Cameras");
      },
      updateCamera: (id, { name, area, room, host, port, username, streamUrl, models: selectedModels }) => {
        setCameras((current) =>
          current.map((camera) => {
            if (camera.id !== id) return camera;
            recordAudit("Updated camera configuration", `${camera.code} · ${name} (${area} / ${room})`, "Cameras");
            return {
              ...camera,
              name,
              area,
              room,
              host,
              port,
              username,
              streamUrl,
              models: selectedModels,
            };
          }),
        );
      },
      toggleCameraRecording: (id) => {
        setCameras((current) =>
          current.map((camera) => {
            if (camera.id !== id) return camera;
            const nextRecording = !camera.recording;
            recordAudit(
              nextRecording ? "Enabled recording" : "Paused recording",
              `${camera.code} · ${camera.name}`,
              "Cameras",
            );
            return { ...camera, recording: nextRecording };
          }),
        );
      },
      cycleCameraStatus: (id) => {
        const order: CameraRecord["status"][] = ["online", "degraded", "offline"];
        setCameras((current) =>
          current.map((camera) => {
            if (camera.id !== id) return camera;
            const nextStatus = order[(order.indexOf(camera.status) + 1) % order.length] ?? "online";
            recordAudit("Changed camera status (simulation)", `${camera.code} → ${nextStatus}`, "Cameras");
            return {
              ...camera,
              status: nextStatus,
              lastSeen: nextStatus === "online" ? formatNowTime() : camera.lastSeen,
            };
          }),
        );
      },
      updateEventStatus: (id, status) => {
        setEvents((current) =>
          current.map((event) =>
            event.id === id ? { ...event, reviewStatus: status as EventRecord["reviewStatus"] } : event,
          ),
        );
        recordAudit("Updated event review", `${id} → ${status}`, "Events");
      },
      addAnalysisJob: (fileName, model) => {
        const id = `AN-${String(Date.now()).slice(-4)}`;
        setJobs((current) => [
          {
            id,
            fileName,
            model,
            createdAt: formatNowTime().slice(0, 5),
            status: "Queued",
            progress: 0,
            duration: "—",
          },
          ...current,
        ]);
        recordAudit("Added analysis job to queue", `${id} · ${fileName}`, "Analysis");
      },
      cancelAnalysisJob: (id) => {
        setJobs((current) =>
          current.map((job) => (job.id === id ? { ...job, status: "Cancelled" } : job)),
        );
        recordAudit("Cancelled analysis", id, "Analysis");
      },
      addClip: (camera, start, end, area, date) => {
        const id = `CL-${String(Date.now()).slice(-4)}`;
        const [sh, sm] = start.split(":").map(Number);
        const [eh, em] = end.split(":").map(Number);
        const diffMins = Math.max(1, (eh ?? 0) * 60 + (em ?? 0) - ((sh ?? 0) * 60 + (sm ?? 0)));
        const hrs = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        const duration =
          hrs > 0
            ? `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`
            : `${String(mins).padStart(2, "0")}:00`;
        setClips((current) => [
          {
            id,
            camera,
            area: area ?? "General",
            date: date ?? "2026-12-03",
            range: `${start}:00 — ${end}:00`,
            duration,
            createdAt: formatNowTime().slice(0, 5),
            status: "Queued",
          },
          ...current,
        ]);
        recordAudit("Created recording clip", `${id} · ${camera} (${start}–${end})`, "Recordings");
      },
      deleteClip: (id) => {
        setClips((current) => current.filter((clip) => clip.id !== id));
        recordAudit("Deleted recording clip", id, "Recordings");
      },
      addModel: ({
        modelId,
        name,
        modelCode,
        task,
        version,
        classes,
        endpoint,
        threshold,
        requireRoi,
        requireLine,
        alertLevel,
        status,
      }) => {
        setModels((current) => [
          {
            id: `mdl-${Date.now()}`,
            modelId,
            name,
            modelCode,
            task,
            version,
            runtime: "ONNX Runtime",
            classes,
            endpoint,
            threshold,
            requireRoi,
            requireLine,
            alertLevel,
            status,
            assignments: 0,
            updated: "03 Dec 2026",
          },
          ...current,
        ]);
        recordAudit("Registered AI model", `${modelId} · ${name} (${modelCode} ${version})`, "Models");
      },
      updateModel: (
        id,
        {
          name,
          modelCode,
          task,
          version,
          classes,
          endpoint,
          threshold,
          requireRoi,
          requireLine,
          alertLevel,
          status,
        },
      ) => {
        setModels((current) =>
          current.map((model) => {
            if (model.id !== id) return model;
            recordAudit("Updated AI model", `${model.modelId} · ${name} (${version})`, "Models");
            return {
              ...model,
              name,
              modelCode,
              task,
              version,
              classes,
              endpoint,
              threshold,
              requireRoi,
              requireLine,
              alertLevel,
              status,
              updated: "03 Dec 2026",
            };
          }),
        );
      },
      deleteModel: (id) => {
        setModels((current) => {
          const target = current.find((m) => m.id === id);
          if (target) {
            recordAudit("Deleted AI model", `${target.modelId} · ${target.name}`, "Models");
          }
          return current.filter((m) => m.id !== id);
        });
      },
      setModelStatus: (id, status) => {
        setModels((current) =>
          current.map((model) => {
            if (model.id !== id) return model;
            recordAudit("Changed model status", `${model.name} ${model.version} → ${status}`, "Models");
            return { ...model, status };
          }),
        );
      },
      bumpModelVersion: (id) => {
        let nextVersion: string | null = null;
        setModels((current) =>
          current.map((model) => {
            if (model.id !== id) return model;
            nextVersion = bumpVersionString(model.version);
            recordAudit("Updated model version", `${model.name} ${model.version} → ${nextVersion}`, "Models");
            return { ...model, version: nextVersion, updated: "03 Dec 2026" };
          }),
        );
        return nextVersion;
      },
      addUser: (input) => {
        const id = `usr-${String(Date.now()).slice(-4)}`;
        setUsers((current) => [{ id, ...input }, ...current]);
        recordAudit("Added new user", `${input.username} (${input.role})`, "Users");
      },
      updateUser: (id, input) => {
        setUsers((current) =>
          current.map((user) => (user.id === id ? { ...user, ...input } : user)),
        );
        recordAudit("Updated user", `${input.username} (${input.role})`, "Users");
      },
      deleteUser: (id) => {
        const target = users.find((u) => u.id === id);
        setUsers((current) => current.filter((u) => u.id !== id));
        if (target) {
          recordAudit("Deleted user", `${target.username} (${target.email})`, "Users");
        }
      },
      toggleUserStatus: (id) => {
        setUsers((current) =>
          current.map((user) => {
            if (user.id !== id) return user;
            const nextStatus = user.status === "Active" ? "Inactive" : "Active";
            recordAudit("Changed user status", `${user.username} → ${nextStatus}`, "Users");
            return { ...user, status: nextStatus };
          }),
        );
      },
      addRole: (role, description) => {
        const id = `role-${String(Date.now()).slice(-4)}`;
        const modules = Object.fromEntries(
          PERMISSION_MENU_ITEMS.map((m) => [
            m.name,
            { view: false, create: false, update: false, delete: false },
          ]),
        );
        setRolePermissions((current) => [
          ...current,
          { id, role, description: description || "Custom role", modules },
        ]);
        recordAudit("Added new role", role, "Users");
      },
      updateRole: (roleId, role, description) => {
        const existing = rolePermissions.find((r) => r.id === roleId);
        setRolePermissions((current) =>
          current.map((rp) =>
            rp.id === roleId
              ? { ...rp, role, description: description ?? rp.description }
              : rp,
          ),
        );
        if (existing && existing.role !== role) {
          setUsers((current) =>
            current.map((u) => (u.role === existing.role ? { ...u, role } : u)),
          );
        }
        recordAudit("Updated role", role, "Users");
      },
      deleteRole: (roleId) => {
        const target = rolePermissions.find((r) => r.id === roleId);
        setRolePermissions((current) => current.filter((rp) => rp.id !== roleId));
        if (target) {
          recordAudit("Deleted role", target.role, "Users");
        }
      },
      setRoleModulePermission: (roleId, moduleName, field, value) => {
        setRolePermissions((current) =>
          current.map((rp) => {
            if (rp.id !== roleId) return rp;
            const currentPerm = rp.modules[moduleName] ?? {
              view: false,
              create: false,
              update: false,
              delete: false,
            };
            const nextPerm =
              field === "all"
                ? { view: value, create: value, update: value, delete: value }
                : { ...currentPerm, [field]: value };
            recordAudit(
              "Updated role permissions",
              `${rp.role} · ${moduleName} (${field} → ${value ? "Enabled" : "Disabled"})`,
              "Users",
            );
            return {
              ...rp,
              modules: {
                ...rp.modules,
                [moduleName]: nextPerm,
              },
            };
          }),
        );
      },
    }),
    [areas, auditLog, cameras, clips, events, jobs, models, recordAudit, rolePermissions, users],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("AppStateProvider is required");
  return value;
}
