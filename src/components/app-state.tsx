import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import {
  initialCameras,
  initialClips,
  initialEvents,
  initialJobs,
  type AnalysisJob,
  type CameraRecord,
  type ClipRecord,
  type EventRecord,
} from "@/lib/cctv-data";

interface AppStateValue {
  cameras: CameraRecord[];
  events: EventRecord[];
  jobs: AnalysisJob[];
  clips: ClipRecord[];
  addCamera: (name: string, code: string, area: string) => void;
  updateEventStatus: (id: string, status: string) => void;
  addAnalysisJob: (fileName: string, model: string) => void;
  cancelAnalysisJob: (id: string) => void;
  addClip: (camera: string, start: string, end: string) => void;
};

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [cameras, setCameras] = useState(initialCameras);
  const [events, setEvents] = useState(initialEvents);
  const [jobs, setJobs] = useState(initialJobs);
  const [clips, setClips] = useState(initialClips);

  const value = useMemo<AppStateValue>(
    () => ({
      cameras,
      events,
      jobs,
      clips,
      addCamera: (name, code, area) => {
        setCameras((current) => [
          ...current,
          {
            id: `cam-${Date.now()}`,
            code,
            name,
            area,
            site: "Pabrik Cikarang",
            status: "offline",
            scene: "corridor",
            recording: false,
            models: [],
            lastSeen: "Belum terhubung",
          },
        ]);
      },
      updateEventStatus: (id, status) => {
        setEvents((current) =>
          current.map((event) =>\n+            event.id === id ? { ...event, reviewStatus: status as EventRecord["reviewStatus"] } : event,
          ),
        );
      },
      addAnalysisJob: (fileName, model) => {
        setJobs((current) => [
          {
            id: `AN-${String(Date.now()).slice(-4)}`,
            fileName,
            model,
            createdAt: "Baru saja",
            status: "Antrean",
            progress: 0,
            duration: "—",
          },
          ...current,
        ]);
      },
      cancelAnalysisJob: (id) => {
        setJobs((current) =>
          current.map((job) => (job.id === id ? { ...job, status: "Dibatalkan" } : job)),
        );
      },
      addClip: (camera, start, end) => {
        setClips((current) => [
          {
            id: `CL-${String(Date.now()).slice(-4)}`,
            camera,
            range: `${start} — ${end}`,
            duration: "Dipilih manual",
            createdAt: "Baru saja",
            status: "Antrean",
          },
          ...current,
        ]);
      },
    }),
    [cameras, clips, events, jobs],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("AppStateProvider is required");
  return value;
}