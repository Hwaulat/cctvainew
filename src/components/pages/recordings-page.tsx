import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Download, Eye, EyeOff, Film, Pause, Play, Radio, RotateCcw, RotateCw, Scissors, Trash2, Video } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";
import { isValidClipRange, type CameraRecord, type ClipRecord } from "@/lib/cctv-data";

const sceneClass: Record<CameraRecord["scene"], string> = {
  warehouse: "camera-scene--warehouse",
  dock: "camera-scene--dock",
  factory: "camera-scene--factory",
  corridor: "camera-scene--corridor",
};

const MAX_REWIND_SECONDS = 3600;

function formatOffsetLabel(seconds: number) {
  if (seconds <= 0) return "LIVE";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `-${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDurationLabel(start: string, end: string) {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const diffMins = (eh ?? 0) * 60 + (em ?? 0) - ((sh ?? 0) * 60 + (sm ?? 0));
  if (diffMins <= 0) return "0 min";
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;
}

function formatClipDateTime(clip: ClipRecord) {
  const isoDate = clip.date ?? "2026-12-03";
  const formattedDate = format(parseISO(isoDate), "dd MMMM yyyy");
  const startClock = clip.range.split("—")[0]?.trim() || `${clip.createdAt}:00`;
  return `${formattedDate}, ${startClock}`;
}

async function downloadClipVideo(clip: ClipRecord) {
  const filename = `${clip.id.toLowerCase()}-recording.webm`;
  const triggerDownload = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (typeof document === "undefined" || typeof MediaRecorder === "undefined") {
    triggerDownload(new Blob(["CCTV AI Video Clip"], { type: "video/webm" }));
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof canvas.captureStream !== "function") {
    triggerDownload(new Blob(["CCTV AI Video Clip"], { type: "video/webm" }));
    return;
  }

  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
    ? "video/webm;codecs=vp8"
    : "video/webm";
  const stream = canvas.captureStream(15);
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const done = new Promise<void>((resolve) => {
    recorder.onstop = () => {
      triggerDownload(new Blob(chunks, { type: mimeType }));
      resolve();
    };
  });

  recorder.start();
  const dateLabel = formatClipDateTime(clip);
  for (let frame = 0; frame < 18; frame++) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid lines simulating CCTV camera frame
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Top-left REC indicator
    ctx.fillStyle = frame % 4 < 2 ? "#ef4444" : "#991b1b";
    ctx.beginPath();
    ctx.arc(28, 28, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(`REC · ${clip.id}`, 42, 33);

    // Camera & area info
    ctx.fillStyle = "#93c5fd";
    ctx.font = "600 16px sans-serif";
    ctx.fillText(clip.camera, 24, 290);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    ctx.fillText(`Area: ${clip.area ?? "General"} · Duration: ${clip.duration}`, 24, 315);
    ctx.fillText(`${dateLabel} (${clip.range})`, 24, 338);

    await new Promise((r) => window.setTimeout(r, 60));
  }

  recorder.stop();
  await done;
}

export function RecordingsPage() {
  const { areas, cameras, clips, addClip, deleteClip, recordAudit } = useAppState();
  const [cameraId, setCameraId] = useState(cameras[0]?.id ?? "");
  const [date, setDate] = useState("2026-12-03");
  const [start, setStart] = useState("10:30");
  const [end, setEnd] = useState("10:35");
  const [accurateCut, setAccurateCut] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showVideo, setShowVideo] = useState(true);
  const [rewindSeconds, setRewindSeconds] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("All areas");
  const [notice, setNotice] = useState("");
  const [previewClip, setPreviewClip] = useState<ClipRecord | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [previewPct, setPreviewPct] = useState(0);

  const selectedCamera = cameras.find((camera) => camera.id === cameraId);
  const validRange = isValidClipRange(start, end);

  const previewCamera = useMemo(() => {
    if (!previewClip) return null;
    const code = previewClip.camera.split("·")[0]?.trim();
    return cameras.find((c) => c.code === code) ?? cameras[0] ?? null;
  }, [cameras, previewClip]);

  const visibleClips = useMemo(() => {
    const q = search.toLowerCase();
    return clips.filter((clip) => {
      const matchArea = areaFilter === "All areas" || clip.area === areaFilter;
      const matchSearch =
        !q ||
        `${clip.id} ${clip.camera} ${clip.area ?? ""} ${formatClipDateTime(clip)} ${clip.range}`
          .toLowerCase()
          .includes(q);
      return matchArea && matchSearch;
    });
  }, [areaFilter, clips, search]);

  const clipSort = useTableSort(
    visibleClips,
    "dateTime",
    {
      status: (c) => c.status,
      camera: (c) => c.camera,
      area: (c) => c.area ?? "",
      dateTime: (c) => `${c.date ?? "2026-12-03"} ${c.range}`,
      range: (c) => c.range,
      duration: (c) => c.duration,
    },
    "desc",
  );

  const pagination = useTablePagination(clipSort.sortedItems, 10);

  useEffect(() => {
    if (!selectedCamera?.recording && isPlaying) {
      setIsPlaying(false);
    }
  }, [isPlaying, selectedCamera]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      if (!isPlaying && selectedCamera?.recording) {
        setRewindSeconds((prev) => Math.min(MAX_REWIND_SECONDS, prev + 1));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, selectedCamera]);

  const playbackClock = useMemo(
    () => format(new Date(nowMs - rewindSeconds * 1000), "HH:mm:ss"),
    [nowMs, rewindSeconds],
  );
  const liveClock = useMemo(() => format(new Date(nowMs), "HH:mm:ss"), [nowMs]);

  useEffect(() => {
    if (!previewClip) {
      setIsPreviewPlaying(false);
      setPreviewPct(0);
      return;
    }
    setIsPreviewPlaying(true);
    setPreviewPct(0);
  }, [previewClip]);

  useEffect(() => {
    if (!isPreviewPlaying) return;
    const timer = window.setInterval(() => {
      setPreviewPct((current) => (current >= 100 ? 0 : current + 5));
    }, 400);
    return () => window.clearInterval(timer);
  }, [isPreviewPlaying]);

  const requestClip = () => {
    if (!selectedCamera || !validRange || !selectedCamera.recording) return;
    addClip(`${selectedCamera.code} · ${selectedCamera.name}`, start, end, selectedCamera.area, date);
    setNotice(
      `Clip ${selectedCamera.code} · ${start}–${end} (${accurateCut ? "accurate cut" : "standard"}) queued and will be ready automatically.`,
    );
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="PLAYBACK · EVIDENCE MANAGEMENT"
        title="Recordings & Clips"
        description="Select a camera, review the recording range, and simulate creating evidence clips."
      />
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}

      <div className={`recording-layout ${!showVideo ? "recording-layout--full" : ""}`}>
        <section className="recording-workspace">
          <div className="recording-toolbar">
            <div className="recording-toolbar__filters">
              <Select value={cameraId} onValueChange={setCameraId}>
                <SelectTrigger aria-label="Select recording camera" className="w-[230px]">
                  <SelectValue placeholder="Select camera" />
                </SelectTrigger>
                <SelectContent>
                  {cameras.map((camera) => (
                    <SelectItem key={camera.id} value={camera.id}>{camera.code} · {camera.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input aria-label="Recording date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-[170px]" />
            </div>
            <div className="flex items-center gap-2">
              <StatusPill tone={!selectedCamera?.recording ? "critical" : rewindSeconds === 0 && isPlaying ? "online" : "warning"}>
                {!selectedCamera?.recording
                  ? "No recording"
                  : rewindSeconds === 0 && isPlaying
                    ? "Real-time (Live)"
                    : isPlaying
                      ? `Playing (${formatOffsetLabel(rewindSeconds)})`
                      : "Paused"}
              </StatusPill>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowVideo((v) => !v)}
                aria-label={showVideo ? "Hide video" : "Show video"}
              >
                {showVideo ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                {showVideo ? "Hide Video" : "Show Video"}
              </Button>
            </div>
          </div>
          {selectedCamera && showVideo ? (
            <div className="overflow-hidden rounded-xl border border-border bg-slate-950 shadow-xs">
              <div className="camera-feed-frame aspect-auto h-[380px] sm:h-[460px] lg:h-[520px] w-full">
                <div
                  className={`camera-feed-scene ${sceneClass[selectedCamera.scene]}`}
                  role="img"
                  aria-label={`Video player ${selectedCamera.name}`}
                />
                <div className="camera-feed-topline">
                  <StatusPill
                    tone={!selectedCamera.recording ? "critical" : rewindSeconds === 0 ? "online" : "warning"}
                    pulse={selectedCamera.recording && isPlaying && rewindSeconds === 0}
                  >
                    {!selectedCamera.recording
                      ? "Offline"
                      : rewindSeconds === 0
                        ? `LIVE · ${playbackClock}`
                        : `PLAYBACK · ${playbackClock}`}
                  </StatusPill>
                  <span className="camera-feed-time tabular-nums">
                    {date}
                  </span>
                </div>
                {isPlaying && selectedCamera.recording && selectedCamera.models.length > 0 ? (
                  <div className={`detection-outline detection-outline--${selectedCamera.scene}`} aria-label="AI detection overlay">
                    <span>AI Detection</span>
                  </div>
                ) : null}
                <div className="camera-feed-caption">
                  <span className="camera-feed-caption__code">
                    {selectedCamera.code} · {selectedCamera.area}
                  </span>
                  <span className="camera-feed-caption__name">{selectedCamera.name}</span>
                </div>
                <span className="camera-feed-demo">
                  {rewindSeconds === 0 ? "REAL-TIME" : formatOffsetLabel(rewindSeconds)}
                </span>
              </div>

              <div className="px-4 py-3 bg-slate-900/95 text-slate-100 border-t border-slate-800 space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-300 tabular-nums shrink-0 w-[62px]">
                    {playbackClock}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={MAX_REWIND_SECONDS}
                    value={MAX_REWIND_SECONDS - rewindSeconds}
                    disabled={!selectedCamera.recording}
                    aria-label="Video playback timeline — drag left to rewind"
                    onChange={(e) => {
                      const pos = Number(e.target.value);
                      setRewindSeconds(MAX_REWIND_SECONDS - pos);
                    }}
                    className="flex-1 accent-[#2563EB] cursor-pointer disabled:opacity-50"
                  />
                  <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0 text-right">
                    {liveClock}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!selectedCamera.recording}
                      onClick={() =>
                        setRewindSeconds((prev) => Math.min(MAX_REWIND_SECONDS, prev + 10))
                      }
                      className="h-8 px-2.5 text-xs text-slate-200 hover:bg-slate-800 hover:text-white"
                      aria-label="Rewind 10 seconds"
                      title="Rewind 10 seconds"
                    >
                      <RotateCcw className="size-3.5 mr-1" />
                      -10s
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      disabled={!selectedCamera.recording}
                      aria-label={isPlaying ? "Pause video" : "Play video"}
                      onClick={() => setIsPlaying((v) => !v)}
                      className="h-8 w-8 rounded-full"
                    >
                      {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!selectedCamera.recording || rewindSeconds === 0}
                      onClick={() => setRewindSeconds((prev) => Math.max(0, prev - 10))}
                      className="h-8 px-2.5 text-xs text-slate-200 hover:bg-slate-800 hover:text-white"
                      aria-label="Forward 10 seconds"
                      title="Forward 10 seconds"
                    >
                      +10s
                      <RotateCw className="size-3.5 ml-1" />
                    </Button>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={rewindSeconds === 0 ? "secondary" : "newPrimary"}
                    disabled={!selectedCamera.recording || rewindSeconds === 0}
                    onClick={() => {
                      setRewindSeconds(0);
                      setIsPlaying(true);
                    }}
                    className="h-7 px-2.5 text-xs"
                  >
                    <Radio className="size-3.5 mr-1" />
                    {rewindSeconds === 0 ? "Live" : "Back to Live"}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        <Card className="clip-request-panel">
          <CardContent className="p-5">
            <span className="clip-request-icon"><Scissors aria-hidden="true" /></span>
            <p className="page-eyebrow">VIDEO CLIPPING</p>
            <h2 className="section-title">Create Clip</h2>
            <p className="section-note">Specify the time range you want to save.</p>
            <div className="clip-request-form">
              <label className="form-field"><span>Start</span><Input type="time" value={start} onChange={(event) => setStart(event.target.value)} /></label>
              <label className="form-field"><span>End</span><Input type="time" value={end} onChange={(event) => setEnd(event.target.value)} /></label>
            </div>
            {!validRange ? (
              <p className="form-error" role="alert">End time must be after start time.</p>
            ) : (
              <p className="clip-estimate"><Film aria-hidden="true" />Duration: {formatDurationLabel(start, end)} ({start}–{end}) · no audio</p>
            )}
            <label className="clip-format-option">
              <input type="checkbox" checked={accurateCut} onChange={(e) => setAccurateCut(e.target.checked)} />
              <span>Accurate cut <small>Preserves exact requested time boundaries</small></span>
            </label>
            <Button variant="newPrimary" className="w-full" disabled={!validRange || !selectedCamera?.recording} onClick={requestClip}>
              <Scissors aria-hidden="true" />Create Clip
            </Button>
            {selectedCamera?.recording ? null : <p className="form-error">This camera does not have available recordings yet.</p>}
            <p className="clip-policy-note">Source recordings are not modified. Real clips can only be created when the recording service is available.</p>
          </CardContent>
        </Card>
      </div>

      <section className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs p-4 space-y-3">
        <SectionHeading title="Clips List" note="Derived files · sample metadata" />
        <TableCard
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          rowsPerPage={pagination.rowsPerPage}
          onPageChange={pagination.setPage}
          onRowsPerPageChange={pagination.setRowsPerPage}
          toolbar={
            <>
              <SearchInput
                containerClassName="flex-1 min-w-[220px]"
                placeholder="Search"
                aria-label="Search clips"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  pagination.setPage(1);
                }}
                onClear={() => setSearch("")}
              />
              <Select
                value={areaFilter}
                onValueChange={(value) => {
                  setAreaFilter(value);
                  pagination.setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter clip area" className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All areas">All areas</SelectItem>
                  {areas.map((area) => (
                    <SelectItem key={area.id} value={area.name}>
                      {area.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ACTION</TableHead>
                <TableHead {...clipSort.headProps("status")}>STATUS</TableHead>
                <TableHead {...clipSort.headProps("camera")}>CAMERA NAME</TableHead>
                <TableHead {...clipSort.headProps("area")}>AREA</TableHead>
                <TableHead {...clipSort.headProps("dateTime")}>DATE & TIME</TableHead>
                <TableHead {...clipSort.headProps("range")}>TIME RANGE</TableHead>
                <TableHead {...clipSort.headProps("duration")}>DURATION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pagedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                    No clips match the filter.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pagedItems.map((clip) => (
                  <TableRow key={clip.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="iconView"
                          aria-label={`Clip details ${clip.id}`}
                          title="Details & clip preview"
                          onClick={() => setPreviewClip(clip)}
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                        <Button
                          variant="iconEdit"
                          aria-label={`Download video ${clip.id}`}
                          title="Download clip video (.webm)"
                          onClick={() => {
                            if (clip.status !== "Ready") {
                              setNotice(`Clip ${clip.id} is still "${clip.status}". Wait until Ready.`);
                              return;
                            }
                            setNotice(`Preparing video download ${clip.id}...`);
                            void downloadClipVideo(clip).then(() => {
                              recordAudit("Downloaded video clip", clip.id, "Recordings");
                              setNotice(`Clip video ${clip.id} (${clip.id.toLowerCase()}-recording.webm) downloaded.`);
                            });
                          }}
                        >
                          <Download aria-hidden="true" />
                        </Button>
                        <Button
                          variant="iconDelete"
                          aria-label={`Delete clip ${clip.id}`}
                          title="Delete clip"
                          onClick={() => {
                            deleteClip(clip.id);
                            setNotice(`Clip ${clip.id} deleted.`);
                          }}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusPill tone={clip.status === "Ready" ? "online" : clip.status === "Failed" ? "critical" : "warning"}>
                        {clip.status}
                      </StatusPill>
                    </TableCell>
                    <TableCell>
                      <span className="table-primary">{clip.camera}</span>
                      <span className="table-secondary">{clip.id}</span>
                    </TableCell>
                    <TableCell>{clip.area ?? "—"}</TableCell>
                    <TableCell className="tabular-nums">{formatClipDateTime(clip)}</TableCell>
                    <TableCell className="tabular-nums">{clip.range}</TableCell>
                    <TableCell className="tabular-nums">{clip.duration}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableCard>
      </section>

      <Dialog open={!!previewClip} onOpenChange={(open) => !open && setPreviewClip(null)}>
        <DialogContent className="max-w-[900px]">
          <DialogHeader>
            <DialogTitle>Clip Preview — {previewClip?.id}</DialogTitle>
            <DialogDescription>
              {previewClip?.camera} · Range {previewClip?.range} ({previewClip?.duration})
            </DialogDescription>
          </DialogHeader>
          {previewClip ? (
            <div className="form-stack text-sm">
              <div className="overflow-hidden rounded-xl border border-border bg-slate-950">
                <div className="camera-feed-frame">
                  <div
                    className={`camera-feed-scene ${sceneClass[previewCamera?.scene ?? "factory"]}`}
                    role="img"
                    aria-label={`Clip preview ${previewClip.id}`}
                  />
                  <div className="camera-feed-topline">
                    <StatusPill tone="online" pulse={isPreviewPlaying}>
                      {isPreviewPlaying ? "Playing clip" : "Paused"} · {previewClip.duration}
                    </StatusPill>
                    <span className="camera-feed-time tabular-nums">{previewPct}%</span>
                  </div>
                  <div className="camera-feed-caption">
                    <span className="camera-feed-caption__code">{previewClip.range}</span>
                    <span className="camera-feed-caption__name">{previewClip.camera}</span>
                  </div>
                  <span className="camera-feed-demo">EVIDENCE CLIP</span>
                </div>
                <div className="flex items-center gap-3 px-3 py-2.5 bg-slate-900/95 text-slate-100 border-t border-slate-800">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0 text-slate-100 hover:bg-slate-800 hover:text-white"
                    aria-label={isPreviewPlaying ? "Pause clip" : "Play clip"}
                    onClick={() => setIsPreviewPlaying((v) => !v)}
                  >
                    {isPreviewPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
                  </Button>
                  <div className="flex-1 min-w-0">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={previewPct}
                      aria-label="Clip playback timeline"
                      onChange={(e) => {
                        setIsPreviewPlaying(false);
                        setPreviewPct(Number(e.target.value));
                      }}
                      className="w-full accent-[#2563EB] cursor-pointer"
                    />
                  </div>
                  <span className="text-xs text-slate-300 tabular-nums flex items-center gap-1.5 shrink-0">
                    <Video className="size-3.5 text-blue-400" aria-hidden="true" />
                    {previewClip.duration}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-lg border border-border p-3 bg-muted/40">
                <div><span className="text-xs text-muted-foreground block">Clip ID</span><strong>{previewClip.id}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Camera</span><strong>{previewClip.camera}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Area</span><strong>{previewClip.area ?? "—"}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Date & time</span><strong className="tabular-nums">{formatClipDateTime(previewClip)}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Time range</span><strong className="tabular-nums">{previewClip.range}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Duration</span><strong className="tabular-nums">{previewClip.duration}</strong></div>
              </div>
              {previewClip.status === "Ready" ? (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="newPrimary"
                    onClick={() => {
                      setNotice(`Preparing video download ${previewClip.id}...`);
                      void downloadClipVideo(previewClip).then(() => {
                        recordAudit("Downloaded video clip", previewClip.id, "Recordings");
                        setNotice(`Clip video ${previewClip.id} (${previewClip.id.toLowerCase()}-recording.webm) downloaded.`);
                      });
                    }}
                  >
                    <Download aria-hidden="true" />
                    Download Video (.webm)
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
