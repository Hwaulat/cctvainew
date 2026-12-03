import { useEffect, useMemo, useState } from "react";
import { Clock3, Eye, FileVideo2, Film, Pause, Play, Upload, Video, X } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";
import { type AnalysisJob } from "@/lib/cctv-data";

function jobTone(status: string) {
  if (status === "Completed") return "online" as const;
  if (status === "Failed" || status === "Cancelled") return "critical" as const;
  if (status === "Processing") return "info" as const;
  return "warning" as const;
}

function getJobDetections(job: AnalysisJob) {
  if (job.model.includes("PPE") || job.model.includes("APD")) {
    return [
      { videoTime: "00:01:18", clockTime: "10:33:18", label: "Safety helmet not detected", confidence: 94 },
      { videoTime: "00:02:45", clockTime: "10:34:45", label: "Reflective vest not worn", confidence: 89 },
      { videoTime: "00:04:12", clockTime: "10:36:12", label: "Incomplete safety gloves", confidence: 86 },
      { videoTime: "00:05:30", clockTime: "10:37:30", label: "PPE not detected", confidence: 91 },
    ];
  }
  if (job.model.includes("Counting")) {
    return [
      { videoTime: "00:00:52", clockTime: "10:15:52", label: "Occupancy count exceeded threshold", confidence: 92 },
      { videoTime: "00:02:14", clockTime: "10:17:14", label: "Peak foot traffic detected", confidence: 88 },
      { videoTime: "00:03:49", clockTime: "10:18:49", label: "People entering restricted zone", confidence: 85 },
    ];
  }
  return [
    { videoTime: "00:00:42", clockTime: "09:48:42", label: "Smoke detected in corridor", confidence: 91 },
    { videoTime: "00:01:55", clockTime: "09:49:55", label: "Smoke density increasing", confidence: 88 },
    { videoTime: "00:03:10", clockTime: "09:51:10", label: "Minor haze near exhaust", confidence: 84 },
  ];
}

function getJobSceneClass(job: AnalysisJob) {
  const name = job.fileName.toLowerCase();
  if (name.includes("loading") || job.model.includes("Counting")) return "dock" as const;
  if (name.includes("utilitas") || name.includes("utility")) return "corridor" as const;
  return "factory" as const;
}

export function AnalysisPage() {
  const { jobs, addAnalysisJob, cancelAnalysisJob } = useAppState();
  const [file, setFile] = useState<File | null>(null);
  const [model, setModel] = useState("PPE Detection v2.4");
  const [rangeMode, setRangeMode] = useState("full");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedJob, setSelectedJob] = useState<AnalysisJob | null>(null);
  const [selectedDetectionIdx, setSelectedDetectionIdx] = useState(0);
  const [isPlayingVideo, setIsPlayingVideo] = useState(true);

  useEffect(() => {
    setSelectedDetectionIdx(0);
    setIsPlayingVideo(!!selectedJob);
  }, [selectedJob]);

  const activeWorkers = Math.min(4, jobs.filter((job) => job.status === "Processing" || job.status === "Queued").length);
  const capacityPct = Math.round((activeWorkers / 4) * 100);

  const visibleJobs = useMemo(() => {
    const q = search.toLowerCase();
    return jobs.filter((job) => {
      return !q || `${job.id} ${job.fileName} ${job.model}`.toLowerCase().includes(q);
    });
  }, [jobs, search]);

  const jobSort = useTableSort(
    visibleJobs,
    "createdAt",
    {
      status: (j) => j.status,
      fileName: (j) => j.fileName,
      model: (j) => j.model,
      createdAt: (j) => j.createdAt,
      progress: (j) => j.progress,
    },
    "desc",
  );

  const pagination = useTablePagination(jobSort.sortedItems, 10);

  const selectedDetections = useMemo(
    () => (selectedJob ? getJobDetections(selectedJob) : []),
    [selectedJob],
  );
  const activeDetection = selectedDetections[selectedDetectionIdx] ?? selectedDetections[0] ?? null;
  const activeScene = selectedJob ? getJobSceneClass(selectedJob) : "factory";

  const queueAnalysis = () => {
    if (!file) return;
    addAnalysisJob(file.name, model);
    setNotice(`${file.name} added to the simulation queue and will process automatically.`);
    setFile(null);
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="OFFLINE · VIDEO ANALYTICS"
        title="Video Analysis"
        description="Select a model to analyze video files without altering live camera configurations."
      />
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}

      <div className="analysis-layout">
        <Card className="analysis-upload-panel">
          <CardContent className="p-5 sm:p-6">
            <div className="analysis-upload-panel__heading">
              <span className="analysis-upload-panel__icon"><Upload aria-hidden="true" /></span>
              <div><p className="page-eyebrow">NEW JOB</p><h2 className="section-title">Select video to analyze</h2></div>
            </div>
            <label className="upload-dropzone" htmlFor="video-file">
              <span className="upload-dropzone__icon"><FileVideo2 aria-hidden="true" /></span>
              <strong>{file ? file.name : "Choose a video file"}</strong>
              <span>{file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB · preview only` : "MP4, MOV, AVI, or MKV · source is not uploaded"}</span>
              <span className="upload-dropzone__button">Browse files <Upload aria-hidden="true" /></span>
              <Input
                className="sr-only"
                type="file"
                id="video-file"
                accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,.mkv"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </label>
            <div className="analysis-config-row">
              <label className="form-field">
                <span>Analysis model</span>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Counting People v1.0">Counting People · v1.0</SelectItem>
                    <SelectItem value="PPE Detection v2.4">PPE Detection · v2.4</SelectItem>
                    <SelectItem value="Smoke Detection v1.4">Smoke Detection · v1.4</SelectItem>
                  </SelectContent>
                </Select>
              </label>
              <label className="form-field">
                <span>Video range</span>
                <Select value={rangeMode} onValueChange={setRangeMode}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Full video</SelectItem>
                    <SelectItem value="custom">Custom range</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>
            {rangeMode === "custom" ? (
              <div className="grid grid-cols-2 gap-3 mt-3">
                <label className="form-field"><span>Start minute</span><Input type="text" defaultValue="00:00" /></label>
                <label className="form-field"><span>End minute</span><Input type="text" defaultValue="05:00" /></label>
              </div>
            ) : null}
            <div className="analysis-upload-actions">
              <span className="text-xs text-muted-foreground">Model and version are locked per job</span>
              <Button variant="newPrimary" disabled={!file} onClick={queueAnalysis}><Play aria-hidden="true" />Add to Queue</Button>
            </div>
          </CardContent>
        </Card>

        <aside className="analysis-side-panel">
          <div className="analysis-queue-summary">
            <div><p className="page-eyebrow">OFFLINE CAPACITY</p><strong>{activeWorkers} / 4</strong><span>workers currently active</span></div>
            <div className="queue-ring" aria-label={`${capacityPct} percent capacity`}><span>{capacityPct}<small>%</small></span></div>
          </div>
          <div className="analysis-policy">
            <span className="analysis-policy__icon"><Film aria-hidden="true" /></span>
            <div><strong>Isolated from live inference</strong><p>Offline jobs use dedicated settings and do not trigger operational alerts.</p></div>
          </div>
          <div className="analysis-side-panel__foot">File size limits and supported codecs follow environment configuration.</div>
        </aside>
      </div>

      <section className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs p-4 space-y-3">
        <SectionHeading
          title="Analysis History"
          note={`${visibleJobs.length} jobs · newest files first`}
        />
        <TableCard
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          rowsPerPage={pagination.rowsPerPage}
          onPageChange={pagination.setPage}
          onRowsPerPageChange={pagination.setRowsPerPage}
          toolbar={
            <SearchInput
              containerClassName="w-full"
              placeholder="Search"
              aria-label="Search analysis jobs"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pagination.setPage(1);
              }}
              onClear={() => setSearch("")}
            />
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ACTION</TableHead>
                <TableHead {...jobSort.headProps("status")}>STATUS</TableHead>
                <TableHead {...jobSort.headProps("fileName")}>VIDEO FILE</TableHead>
                <TableHead {...jobSort.headProps("model")}>MODEL</TableHead>
                <TableHead {...jobSort.headProps("createdAt")}>DATE</TableHead>
                <TableHead {...jobSort.headProps("progress")}>PROGRESS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pagedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    No analysis jobs match the filter.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pagedItems.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell>
                      {job.status === "Queued" || job.status === "Processing" ? (
                        <Button
                          variant="iconDelete"
                          aria-label={`Cancel ${job.fileName}`}
                          onClick={() => {
                            cancelAnalysisJob(job.id);
                            setNotice(`Job ${job.id} cancelled in simulation.`);
                          }}
                        >
                          <X aria-hidden="true" />
                        </Button>
                      ) : (
                        <Button
                          variant="iconView"
                          aria-label={`Open results ${job.fileName}`}
                          onClick={() => setSelectedJob(job)}
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusPill tone={jobTone(job.status)}>{job.status}</StatusPill>
                    </TableCell>
                    <TableCell>
                      <span className="table-primary">{job.fileName}</span>
                      <span className="table-secondary">{job.id}</span>
                    </TableCell>
                    <TableCell>{job.model}</TableCell>
                    <TableCell className="tabular-nums">{job.createdAt}</TableCell>
                    <TableCell>
                      <div className="w-[150px] space-y-1">
                        <span className="text-xs text-muted-foreground block">
                          {job.status === "Processing" ? `${job.progress}%` : job.status === "Completed" ? job.duration : job.status}
                        </span>
                        <Progress value={job.progress} aria-label={`Progress ${job.fileName}`} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableCard>
      </section>

      <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DialogContent className="max-w-[900px]">
          <DialogHeader>
            <DialogTitle>Results Summary — {selectedJob?.fileName}</DialogTitle>
            <DialogDescription>{selectedJob?.id} · {selectedJob?.model}</DialogDescription>
          </DialogHeader>
          {selectedJob ? (
            <div className="form-stack text-sm">
              <div className="overflow-hidden rounded-xl border border-border bg-slate-950">
                <div className="camera-feed-frame">
                  <div
                    className={`camera-feed-scene camera-scene--${activeScene}`}
                    role="img"
                    aria-label={`Analysis video preview for ${selectedJob.fileName}`}
                  />
                  <div className="camera-feed-topline">
                    <StatusPill tone="info" pulse={isPlayingVideo}>
                      {isPlayingVideo ? "Playing results" : "Paused"} · {activeDetection?.videoTime ?? "00:00:00"}
                    </StatusPill>
                    <span className="camera-feed-time tabular-nums">
                      {activeDetection ? activeDetection.clockTime : selectedJob.createdAt}
                    </span>
                  </div>
                  {activeDetection ? (
                    <div
                      className={`detection-outline detection-outline--${activeScene}`}
                      aria-label="AI detection overlay"
                    >
                      <span>
                        {activeDetection.label} ({activeDetection.confidence}%)
                      </span>
                    </div>
                  ) : null}
                  <div className="camera-feed-caption">
                    <span className="camera-feed-caption__code">
                      {selectedJob.id} · {selectedJob.model}
                    </span>
                    <span className="camera-feed-caption__name">{selectedJob.fileName}</span>
                  </div>
                  <span className="camera-feed-demo">RESULT PREVIEW</span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-2 bg-slate-900/95 text-slate-100 border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 shrink-0 text-slate-100 hover:bg-slate-800 hover:text-white"
                      aria-label={isPlayingVideo ? "Pause result video" : "Play result video"}
                      onClick={() => setIsPlayingVideo((prev) => !prev)}
                    >
                      {isPlayingVideo ? <Pause className="size-4" /> : <Play className="size-4" />}
                    </Button>
                    <span className="text-xs text-slate-300 tabular-nums flex items-center gap-1.5">
                      <Video className="size-3.5 text-blue-400" aria-hidden="true" />
                      Active segment: <strong className="text-white">{activeDetection?.videoTime ?? "00:00:00"}</strong> / {selectedJob.duration}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Click a detection item below to jump to timestamp
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-border p-3 bg-muted/40">
                <div><span className="text-xs text-muted-foreground block">Status</span><strong>{selectedJob.status}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Video duration</span><strong>{selectedJob.duration}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Detections</span><strong>{selectedDetections.length} detected segments</strong></div>
                <div><span className="text-xs text-muted-foreground block">Avg. confidence</span><strong>89%</strong></div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Detected timestamps in video
                </p>
                <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                  {selectedDetections.map((det, idx) => {
                    const isSelected = idx === selectedDetectionIdx;
                    return (
                      <button
                        type="button"
                        key={`${det.videoTime}-${det.label}`}
                        onClick={() => {
                          setSelectedDetectionIdx(idx);
                          setIsPlayingVideo(true);
                        }}
                        className={`w-full text-left flex items-center justify-between gap-3 px-3 py-2.5 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-blue-50/70 dark:bg-blue-950/40"
                            : "bg-card hover:bg-muted/50"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-1 text-xs font-mono font-semibold text-blue-700 dark:text-blue-300 shrink-0">
                            <Clock3 className="size-3.5" aria-hidden="true" />
                            {det.videoTime}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">{det.label}</p>
                            <p className="text-xs text-muted-foreground tabular-nums">
                              Detected at {det.clockTime}
                            </p>
                          </div>
                        </div>
                        <StatusPill tone="info">{det.confidence}%</StatusPill>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">The results above simulate offline video analysis output.</p>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
