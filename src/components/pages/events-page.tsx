import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { BellRing, CheckCircle2, Clock3, Download, Eye, Pause, Play, ShieldAlert, Video } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { MetricCard, PageHeader, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination } from "@/components/ui/table-shell";
import { type CameraRecord, type EventRecord, type ReviewStatus } from "@/lib/cctv-data";

const reviewOptions: ReviewStatus[] = ["New", "In Review", "Confirmed", "False Positive", "Resolved"];

type SortColumn = "time" | "event" | "camera" | "model" | "confidence" | "severity" | "reviewStatus";

const sceneClass: Record<CameraRecord["scene"], string> = {
  warehouse: "camera-scene--warehouse",
  dock: "camera-scene--dock",
  factory: "camera-scene--factory",
  corridor: "camera-scene--corridor",
};

function formatEventDateTime(event: EventRecord) {
  const isoDate = event.date ?? "2026-12-03";
  const formattedDate = format(parseISO(isoDate), "dd MMMM yyyy");
  return `${formattedDate}, ${event.time}`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function exportEventsExcel(rows: EventRecord[]) {
  const header = ["ID", "Time", "Event", "Camera Code", "Camera", "Area", "Model", "Confidence (%)", "Priority", "Review Status"];
  const headerRow = `<tr>${header.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>`;
  const bodyRows = rows
    .map((event) => {
      const cells = [
        event.id,
        formatEventDateTime(event),
        event.event,
        event.cameraId,
        event.camera,
        event.area,
        event.model,
        String(event.confidence),
        event.severity,
        event.reviewStatus,
      ];
      return `<tr>${cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`;
    })
    .join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /></head><body><table border="1"><thead>${headerRow}</thead><tbody>${bodyRows}</tbody></table></body></html>`;
  const objectUrl = URL.createObjectURL(new Blob([`\uFEFF${html}`], { type: "application/vnd.ms-excel;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = "cctv-ai-events-list.xls";
  anchor.click();
  URL.revokeObjectURL(objectUrl);
}

export function EventsPage() {
  const { cameras, events, updateEventStatus, recordAudit } = useAppState();
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [sortCol, setSortCol] = useState<SortColumn>("time");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [notice, setNotice] = useState("");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoSecond, setVideoSecond] = useState(15);

  useEffect(() => {
    if (!selectedEventId) {
      setIsPlayingVideo(false);
      setVideoSecond(15);
      return;
    }
    setIsPlayingVideo(true);
    setVideoSecond(15);
  }, [selectedEventId]);

  useEffect(() => {
    if (!isPlayingVideo) return;
    const id = window.setInterval(() => {
      setVideoSecond((prev) => (prev >= 30 ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlayingVideo]);

  const toggleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const filteredEvents = useMemo(() => {
    const fromIso = dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : null;
    const toIso = dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : fromIso;

    const filtered = events.filter((event) => {
      const eventDate = event.date ?? "2026-12-03";
      const inRange = !fromIso || !toIso || (eventDate >= fromIso && eventDate <= toIso);
      const searchText = `${event.id} ${event.camera} ${event.area} ${event.event} ${event.model} ${formatEventDateTime(event)}`.toLowerCase();
      return (
        inRange &&
        (!search || searchText.includes(search.toLowerCase())) &&
        (statusFilter === "all" || event.reviewStatus === statusFilter) &&
        (severityFilter === "all" || event.severity === severityFilter)
      );
    });
    return [...filtered].sort((a, b) => {
      const av = sortCol === "time" ? `${a.date ?? "2026-12-03"} ${a.time}` : a[sortCol];
      const bv = sortCol === "time" ? `${b.date ?? "2026-12-03"} ${b.time}` : b[sortCol];
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [dateRange, events, search, severityFilter, sortCol, sortDir, statusFilter]);

  const pagination = useTablePagination(filteredEvents, 10);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const selectedCamera = useMemo(
    () =>
      selectedEvent
        ? cameras.find((camera) => camera.code === selectedEvent.cameraId || camera.id === selectedEvent.cameraId) ?? null
        : null,
    [cameras, selectedEvent],
  );

  const handleExport = () => {
    exportEventsExcel(filteredEvents);
    recordAudit("Exported events list", `${filteredEvents.length} rows to Excel`, "Events");
    setNotice(`${filteredEvents.length} events exported to cctv-ai-events-list.xls.`);
  };

  const newCount = events.filter((event) => event.reviewStatus === "New").length;
  const reviewingCount = events.filter((event) => event.reviewStatus === "In Review").length;
  const confirmedCount = events.filter((event) => event.reviewStatus === "Confirmed").length;
  const criticalCount = events.filter((event) => event.severity === "Critical").length;

  return (
    <AppShell>
      <PageHeader
        eyebrow="HUMAN REVIEW · EVENT HISTORY"
        title="Events"
        description="Review AI detection results and log operator decisions without altering model outputs."
        action={
          <DateRangePicker
            value={dateRange}
            onChange={(range) => {
              setDateRange(range);
              pagination.setPage(1);
            }}
          />
        }
      />
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}

      <section className="metric-grid" aria-label="Events summary">
        <MetricCard
          label="New events"
          value={String(newCount)}
          change="Awaiting operator review"
          icon={BellRing}
          tone="warning"
        />
        <MetricCard
          label="In review"
          value={String(reviewingCount)}
          change="Verification in progress"
          icon={Clock3}
          tone="primary"
        />
        <MetricCard
          label="Confirmed"
          value={String(confirmedCount)}
          change="Validated by operator"
          icon={CheckCircle2}
          tone="online"
        />
        <MetricCard
          label="Critical priority"
          value={String(criticalCount)}
          change="Requires immediate action"
          icon={ShieldAlert}
          tone="critical"
        />
      </section>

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
              aria-label="Search events"
              placeholder="Search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                pagination.setPage(1);
              }}
              onClear={() => setSearch("")}
            />
            <Select
              value={severityFilter}
              onValueChange={(v) => {
                setSeverityFilter(v);
                pagination.setPage(1);
              }}
            >
              <SelectTrigger aria-label="Filter severity" className="w-[165px] bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All priorities</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                pagination.setPage(1);
              }}
            >
              <SelectTrigger aria-label="Filter review status" className="w-[185px] bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {reviewOptions.map((option) => (
                  <SelectItem value={option} key={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="newPrimary" onClick={handleExport} disabled={filteredEvents.length === 0}>
              <Download aria-hidden="true" />
              Download Excel
            </Button>
          </>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ACTION</TableHead>
              <TableHead sortable sorted={sortCol === "time" ? sortDir : false} onSort={() => toggleSort("time")}>DATE</TableHead>
              <TableHead sortable sorted={sortCol === "event" ? sortDir : false} onSort={() => toggleSort("event")}>EVENT</TableHead>
              <TableHead sortable sorted={sortCol === "camera" ? sortDir : false} onSort={() => toggleSort("camera")}>CAMERA & AREA</TableHead>
              <TableHead sortable sorted={sortCol === "model" ? sortDir : false} onSort={() => toggleSort("model")}>MODEL</TableHead>
              <TableHead sortable sorted={sortCol === "confidence" ? sortDir : false} onSort={() => toggleSort("confidence")}>CONFIDENCE</TableHead>
              <TableHead sortable sorted={sortCol === "severity" ? sortDir : false} onSort={() => toggleSort("severity")}>PRIORITY</TableHead>
              <TableHead sortable sorted={sortCol === "reviewStatus" ? sortDir : false} onSort={() => toggleSort("reviewStatus")}>REVIEW</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagination.pagedItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                  No events match the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              pagination.pagedItems.map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Button variant="iconView" aria-label={`Details ${event.id}`} onClick={() => setSelectedEventId(event.id)}>
                        <Eye className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="table-primary tabular-nums">{formatEventDateTime(event)}</span>
                    <span className="table-secondary">{event.id}</span>
                  </TableCell>
                  <TableCell><span className="table-primary">{event.event}</span></TableCell>
                  <TableCell>
                    <span className="table-primary">{event.cameraId} · {event.camera}</span>
                    <span className="table-secondary">{event.area}</span>
                  </TableCell>
                  <TableCell><span className="table-primary">{event.model}</span></TableCell>
                  <TableCell>
                    <span className="confidence-cell">
                      <span className="confidence-cell__bar"><span style={{ width: `${event.confidence}%` }} /></span>
                      {event.confidence}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusPill tone={event.severity === "Critical" || event.severity === "High" ? "critical" : event.severity === "Medium" ? "warning" : "neutral"}>
                      {event.severity}
                    </StatusPill>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={event.reviewStatus}
                      onValueChange={(value) => {
                        updateEventStatus(event.id, value);
                        setNotice(`Status for ${event.id} updated to "${value}".`);
                      }}
                    >
                      <SelectTrigger className="h-8 min-w-[150px] text-xs bg-white border-gray-200" aria-label={`Change status ${event.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {reviewOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableCard>

      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEventId(null)}>
        <DialogContent className="max-w-[1000px]">
          <DialogHeader>
            <DialogTitle>{selectedEvent?.event}</DialogTitle>
            <DialogDescription>{selectedEvent?.id} · {selectedEvent?.cameraId} ({selectedEvent?.camera})</DialogDescription>
          </DialogHeader>
          {selectedEvent ? (
            <div className="form-stack text-sm">
              <div className="overflow-hidden rounded-xl border border-border bg-slate-950">
                <div className="camera-feed-frame">
                  <div
                    className={`camera-feed-scene ${sceneClass[selectedCamera?.scene ?? "factory"]}`}
                    role="img"
                    aria-label={`Event video clip ${selectedEvent.event} at ${selectedEvent.time}`}
                  />
                  <div className="camera-feed-topline">
                    <StatusPill tone="critical" pulse={isPlayingVideo}>
                      {isPlayingVideo ? `REC · ${selectedEvent.time}` : `Paused · ${selectedEvent.time}`}
                    </StatusPill>
                    <span className="camera-feed-time tabular-nums">
                      {videoSecond === 15
                        ? "Exact detection moment"
                        : videoSecond < 15
                          ? `-${15 - videoSecond}s before detection`
                          : `+${videoSecond - 15}s after detection`}
                    </span>
                  </div>
                  <div
                    className={`detection-outline detection-outline--${selectedCamera?.scene ?? "factory"}`}
                    aria-label="AI detection overlay"
                  >
                    <span>
                      {selectedEvent.event} ({selectedEvent.confidence}%)
                    </span>
                  </div>
                  <div className="camera-feed-caption">
                    <span className="camera-feed-caption__code">
                      {selectedEvent.cameraId} · {selectedEvent.area}
                    </span>
                    <span className="camera-feed-caption__name">{selectedEvent.camera}</span>
                  </div>
                  <span className="camera-feed-demo">EVENT CLIP</span>
                </div>
                <div className="flex items-center gap-3 px-3 py-2.5 bg-slate-900/95 text-slate-100 border-t border-slate-800">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0 text-slate-100 hover:bg-slate-800 hover:text-white"
                    aria-label={isPlayingVideo ? "Pause event video" : "Play event video"}
                    onClick={() => setIsPlayingVideo((prev) => !prev)}
                  >
                    {isPlayingVideo ? <Pause className="size-4" /> : <Play className="size-4" />}
                  </Button>
                  <div className="flex-1 min-w-0">
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={videoSecond}
                      aria-label="Video timeline at detection moment"
                      onChange={(e) => {
                        setIsPlayingVideo(false);
                        setVideoSecond(Number(e.target.value));
                      }}
                      className="w-full accent-[#2563EB] cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                      <span>-15 sec</span>
                      <span className="font-semibold text-blue-400 flex items-center gap-1">
                        <Video className="size-3" aria-hidden="true" />
                        Detection: {selectedEvent.time}
                      </span>
                      <span>+15 sec</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-border p-3 bg-muted/40">
                <div><span className="text-xs text-muted-foreground block">Detection time</span><strong>{formatEventDateTime(selectedEvent)}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Area</span><strong>{selectedEvent.area}</strong></div>
                <div><span className="text-xs text-muted-foreground block">AI Model</span><strong>{selectedEvent.model}</strong></div>
                <div><span className="text-xs text-muted-foreground block">Confidence</span><strong>{selectedEvent.confidence}%</strong></div>
              </div>
              <label className="form-field">
                <span>Operator review decision</span>
                <Select
                  value={selectedEvent.reviewStatus}
                  onValueChange={(value) => {
                    updateEventStatus(selectedEvent.id, value);
                    setNotice(`Status for ${selectedEvent.id} updated to "${value}".`);
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {reviewOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                  </SelectContent>
                </Select>
              </label>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
