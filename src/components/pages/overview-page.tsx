import { useMemo, useState } from "react";
import { differenceInCalendarDays, eachDayOfInterval, endOfMonth, format, startOfMonth } from "date-fns";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BellRing, Camera, Cpu, ShieldAlert } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { MetricCard, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Card, CardContent } from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";

const TREND_BASE_POINTS = [
  { time: "00.00", live: 3, offline: 1 },
  { time: "02.00", live: 4, offline: 2 },
  { time: "04.00", live: 6, offline: 2 },
  { time: "06.00", live: 8, offline: 3 },
  { time: "08.00", live: 10, offline: 4 },
  { time: "10.00", live: 13, offline: 6 },
  { time: "12.00", live: 15, offline: 7 },
  { time: "14.00", live: 12, offline: 6 },
  { time: "16.00", live: 14, offline: 7 },
  { time: "18.00", live: 16, offline: 8 },
  { time: "20.00", live: 15, offline: 8 },
  { time: "22.00", live: 18, offline: 9 },
  { time: "24.00", live: 19, offline: 10 },
];

const DAILY_TREND_WAVE = [
  { live: 6, offline: 2 },
  { live: 8, offline: 3 },
  { live: 7, offline: 2 },
  { live: 10, offline: 4 },
  { live: 12, offline: 5 },
  { live: 11, offline: 4 },
  { live: 14, offline: 6 },
  { live: 13, offline: 5 },
  { live: 16, offline: 7 },
  { live: 15, offline: 6 },
  { live: 14, offline: 6 },
  { live: 17, offline: 8 },
  { live: 18, offline: 8 },
  { live: 16, offline: 7 },
  { live: 19, offline: 9 },
];

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`;
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function buildSmoothAreaPath(points: { x: number; y: number }[], baselineY: number) {
  if (points.length === 0) return "";
  const line = buildSmoothPath(points);
  const last = points[points.length - 1]!;
  const first = points[0]!;
  return `${line} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

export function OverviewPage() {
  const { areas, cameras, events, jobs, models } = useAppState();
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    const today = new Date();
    return {
      from: startOfMonth(today),
      to: endOfMonth(today),
    };
  });
  const [selectedArea, setSelectedArea] = useState("All areas");
  const [prioritySearch, setPrioritySearch] = useState("");
  const [prioritySeverity, setPrioritySeverity] = useState("all");
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  const rangeLabel =
    dateRange?.from && dateRange?.to
      ? `${format(dateRange.from, "dd/MM/yyyy")} – ${format(dateRange.to, "dd/MM/yyyy")}`
      : dateRange?.from
        ? format(dateRange.from, "dd/MM/yyyy")
        : "All time";

  const areaFilteredEvents = useMemo(() => {
    const fromIso = dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : null;
    const toIso = dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : fromIso;
    return events.filter((event) => {
      const eventDate = event.date ?? "2026-12-03";
      const inRange = !fromIso || !toIso || (eventDate >= fromIso && eventDate <= toIso);
      const inArea = selectedArea === "All areas" || event.area === selectedArea;
      return inRange && inArea;
    });
  }, [dateRange, events, selectedArea]);

  const areaFilteredCameras = useMemo(
    () =>
      selectedArea === "All areas"
        ? cameras
        : cameras.filter((camera) => camera.area === selectedArea),
    [cameras, selectedArea],
  );

  const priorityEvents = useMemo(() => {
    const q = prioritySearch.toLowerCase();
    return areaFilteredEvents.filter((event) => {
      if (event.reviewStatus !== "New") return false;
      if (prioritySeverity !== "all" && event.severity !== prioritySeverity) return false;
      return !q || `${event.id} ${event.event} ${event.camera} ${event.area}`.toLowerCase().includes(q);
    });
  }, [areaFilteredEvents, prioritySearch, prioritySeverity]);

  const prioritySort = useTableSort(
    priorityEvents,
    "time",
    {
      event: (e) => e.event,
      time: (e) => `${e.camera} ${e.time}`,
      confidence: (e) => e.confidence,
      severity: (e) => e.severity,
    },
    "desc",
  );

  const priorityPagination = useTablePagination(prioritySort.sortedItems, 10);

  const onlineCount = areaFilteredCameras.filter((camera) => camera.status === "online").length;
  const offlineCount = areaFilteredCameras.filter((camera) => camera.status !== "online").length;
  const totalNewCount = areaFilteredEvents.filter((event) => event.reviewStatus === "New").length;
  const criticalCount = areaFilteredEvents.filter((event) => event.severity === "Critical" && event.reviewStatus === "New").length;
  const activeJobs = jobs.filter((job) => job.status === "Processing" || job.status === "Queued").length;
  const activeModelsCount = models.filter((model) => model.status === "Active").length;

  const trendChart = useMemo(() => {
    const ratio =
      events.length > 0 && selectedArea !== "All areas"
        ? Math.max(0.25, areaFilteredEvents.length / events.length)
        : 1;
    const width = 720;
    const height = 160;
    const padTop = 12;
    const padBottom = 12;
    const plotHeight = height - padTop - padBottom;

    const fromDate = dateRange?.from;
    const toDate = dateRange?.to ?? fromDate;
    const daySpan = fromDate && toDate ? differenceInCalendarDays(toDate, fromDate) : 0;

    let rawSeries: { label: string; tooltipTitle: string; live: number; offline: number }[];
    let xLabels: string[];

    if (!fromDate || !toDate || daySpan <= 0) {
      rawSeries = TREND_BASE_POINTS.map((pt) => ({
        label: pt.time,
        tooltipTitle: `Time ${pt.time}`,
        live: Math.max(1, Math.round(pt.live * ratio)),
        offline: Math.max(0, Math.round(pt.offline * ratio)),
      }));
      xLabels = ["00.00", "04.00", "08.00", "12.00", "16.00", "20.00", "24.00"];
    } else {
      const allDays = eachDayOfInterval({ start: fromDate, end: toDate });
      const targetCount = Math.min(allDays.length, 15);
      const sampledDays =
        allDays.length <= targetCount
          ? allDays
          : Array.from({ length: targetCount }, (_, i) => {
              const idx = Math.round((i / (targetCount - 1)) * (allDays.length - 1));
              return allDays[idx]!;
            });

      rawSeries = sampledDays.map((day, idx) => {
        const base = DAILY_TREND_WAVE[idx % DAILY_TREND_WAVE.length]!;
        const iso = format(day, "yyyy-MM-dd");
        const dayEvents = areaFilteredEvents.filter((e) => (e.date ?? "2026-12-03") === iso).length;
        const live = Math.max(1, Math.round(base.live * ratio) + dayEvents);
        const offline = Math.max(0, Math.round(base.offline * ratio) + Math.floor(dayEvents / 3));
        return {
          label: format(day, "dd MMM"),
          tooltipTitle: format(day, "dd MMMM yyyy"),
          live,
          offline,
        };
      });

      const labelCount = Math.min(7, allDays.length);
      xLabels = Array.from({ length: labelCount }, (_, i) => {
        const idx = labelCount === 1 ? 0 : Math.round((i / (labelCount - 1)) * (allDays.length - 1));
        return format(allDays[idx]!, "dd MMM");
      });
    }

    const rawMax = Math.max(...rawSeries.map((p) => p.live), 4);
    const step = rawMax <= 8 ? 2 : rawMax <= 16 ? 4 : 5;
    const yMax = Math.ceil(rawMax / step) * step;
    const yTicks = [yMax, Math.round(yMax * 0.75), Math.round(yMax * 0.5), Math.round(yMax * 0.25), 0];

    const mapped = rawSeries.map((pt, index) => {
      const xPct = rawSeries.length === 1 ? 50 : (index / (rawSeries.length - 1)) * 100;
      const x = (xPct / 100) * width;
      const yLive = padTop + plotHeight - (pt.live / yMax) * plotHeight;
      const yOffline = padTop + plotHeight - (pt.offline / yMax) * plotHeight;
      const yLivePct = (yLive / height) * 100;
      const yOfflinePct = (yOffline / height) * 100;
      return { ...pt, x, xPct, yLive, yOffline, yLivePct, yOfflinePct };
    });

    return {
      width,
      height,
      padTop,
      plotHeight,
      yMax,
      yTicks,
      xLabels,
      points: mapped,
      livePath: buildSmoothPath(mapped.map((p) => ({ x: p.x, y: p.yLive }))),
      liveAreaPath: buildSmoothAreaPath(
        mapped.map((p) => ({ x: p.x, y: p.yLive })),
        padTop + plotHeight,
      ),
      offlinePath: buildSmoothPath(mapped.map((p) => ({ x: p.x, y: p.yOffline }))),
    };
  }, [areaFilteredEvents, dateRange, events.length, selectedArea]);

  const hoveredPoint = hoveredPointIndex !== null ? trendChart.points[hoveredPointIndex] ?? null : null;

  return (
    <AppShell>
      <PageHeader
        eyebrow="OPERATIONS CENTER · DAILY OVERVIEW"
        title="Monitor situations, stay one step ahead."
        description="Summary of cameras, AI analytics, and service health by Ragdalion Technology."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Select value={selectedArea} onValueChange={setSelectedArea}>
              <SelectTrigger aria-label="Filter area" className="w-[180px]">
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
          </div>
        }
      />

      <section className="metric-grid" aria-label="Key metrics">
        <MetricCard label="Connected cameras" value={`${onlineCount} / ${areaFilteredCameras.length}`} change={`${selectedArea} · ${offlineCount} need attention`} icon={Camera} tone="online" />
        <MetricCard label="Recorded events" value={String(areaFilteredEvents.length)} change={rangeLabel} icon={BellRing} tone="warning" />
        <MetricCard label="Active models" value={String(activeModelsCount)} change={`${models.length} registered models`} icon={Cpu} tone="primary" />
        <MetricCard label="Pending review" value={String(totalNewCount)} change={`${criticalCount} critical priority · ${activeJobs} active jobs`} icon={ShieldAlert} tone="critical" />
      </section>

      <section className="dashboard-section" aria-labelledby="activity-heading">
        <Card className="chart-panel">
          <CardContent className="p-5 sm:p-6">
            <div className="chart-panel__head">
              <div>
                <p className="page-eyebrow">AI ACTIVITY · {rangeLabel.toUpperCase()}</p>
                <h2 id="activity-heading" className="chart-panel__title">Event Trends</h2>
              </div>
              <span className="chart-summary"><span className="chart-summary__dot" />{areaFilteredEvents.length} events</span>
            </div>
            <div className="chart-visual" role="img" aria-label="AI event trends chart over the selected date range">
              <div className="flex items-stretch gap-3">
                <div
                  className="flex flex-col justify-between py-2 text-right font-mono text-[11px] text-muted-foreground tabular-nums select-none min-w-[26px]"
                  aria-hidden="true"
                >
                  {trendChart.yTicks.map((tick, idx) => (
                    <span key={`${tick}-${idx}`} className="leading-none">
                      {tick}
                    </span>
                  ))}
                </div>
                <div
                  className="relative flex-1 min-w-0 border-l border-b border-gray-200/80 dark:border-slate-700/70"
                  onMouseLeave={() => setHoveredPointIndex(null)}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    if (rect.width <= 0) return;
                    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    const idx = Math.round(relX * (trendChart.points.length - 1));
                    setHoveredPointIndex(idx);
                  }}
                >
                  <svg
                    className="activity-chart"
                    viewBox={`0 0 ${trendChart.width} ${trendChart.height}`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="trendLiveGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    {trendChart.yTicks.map((tick, idx) => {
                      const y =
                        trendChart.padTop +
                        (idx / (trendChart.yTicks.length - 1)) * trendChart.plotHeight;
                      return (
                        <line
                          key={`grid-${tick}-${idx}`}
                          x1="0"
                          y1={y}
                          x2={trendChart.width}
                          y2={y}
                          vectorEffect="non-scaling-stroke"
                          className="chart-gridline"
                        />
                      );
                    })}
                    <path d={trendChart.liveAreaPath} fill="url(#trendLiveGradient)" />
                    <path
                      d={trendChart.offlinePath}
                      vectorEffect="non-scaling-stroke"
                      className="chart-line chart-line--secondary"
                    />
                    <path
                      d={trendChart.livePath}
                      vectorEffect="non-scaling-stroke"
                      className="chart-line chart-line--primary"
                    />
                  </svg>

                  {hoveredPoint ? (
                    <>
                      <div
                        className="pointer-events-none absolute top-[7.5%] bottom-[7.5%] w-px border-l border-dashed border-blue-500/60 dark:border-blue-400/60"
                        style={{ left: `${hoveredPoint.xPct}%` }}
                      />
                      <span
                        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-slate-500 ring-2 ring-white dark:ring-slate-900"
                        style={{ left: `${hoveredPoint.xPct}%`, top: `${hoveredPoint.yOfflinePct}%` }}
                      />
                      <span
                        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-[#2563EB] dark:bg-blue-400 ring-2 ring-white dark:ring-slate-900 shadow-xs"
                        style={{ left: `${hoveredPoint.xPct}%`, top: `${hoveredPoint.yLivePct}%` }}
                      />
                    </>
                  ) : null}

                  {hoveredPoint && hoveredPointIndex !== null ? (
                    <div
                      className="pointer-events-none absolute top-2 z-20 -translate-x-1/2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 px-3 py-2 text-xs shadow-lg backdrop-blur-xs"
                      style={{
                        left: `${Math.min(88, Math.max(12, (hoveredPointIndex / (trendChart.points.length - 1)) * 100))}%`,
                      }}
                    >
                      <p className="font-semibold text-gray-900 dark:text-slate-100 mb-1 tabular-nums">
                        {hoveredPoint.tooltipTitle}
                      </p>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-4">
                          <span className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300">
                            <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                            Live events
                          </span>
                          <strong className="font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                            {hoveredPoint.live}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300">
                            <span className="h-2 w-2 rounded-full bg-slate-400" />
                            Offline analysis
                          </span>
                          <strong className="font-semibold text-gray-900 dark:text-slate-100 tabular-nums">
                            {hoveredPoint.offline}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="chart-axis pl-[38px]">
                {trendChart.xLabels.map((lbl, idx) => (
                  <span key={`${lbl}-${idx}`}>{lbl}</span>
                ))}
              </div>
            </div>
            <div className="chart-footnote"><span><span className="chart-legend-dot chart-legend-dot--primary" />Live events</span><span><span className="chart-legend-dot chart-legend-dot--secondary" />Offline analysis</span></div>
          </CardContent>
        </Card>
      </section>

      <section
        className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs p-4 space-y-3"
        aria-labelledby="priority-heading"
      >
        <SectionHeading
          title="Current Priorities"
          note="Events awaiting operator review"
          action={
            <Link className="text-sm font-semibold text-[#1F5AA6] dark:text-blue-400" to="/events">
              View all <ArrowRight aria-hidden="true" className="ml-1 inline size-4" />
            </Link>
          }
        />
        <TableCard
          page={priorityPagination.page}
          totalPages={priorityPagination.totalPages}
          totalItems={priorityPagination.totalItems}
          rowsPerPage={priorityPagination.rowsPerPage}
          onPageChange={priorityPagination.setPage}
          onRowsPerPageChange={priorityPagination.setRowsPerPage}
          toolbar={
            <div className="flex flex-wrap items-center gap-2 w-full">
              <SearchInput
                containerClassName="flex-1 min-w-[160px]"
                placeholder="Search"
                aria-label="Search current priorities"
                value={prioritySearch}
                onChange={(e) => {
                  setPrioritySearch(e.target.value);
                  priorityPagination.setPage(1);
                }}
                onClear={() => setPrioritySearch("")}
              />
              <Select
                value={prioritySeverity}
                onValueChange={(value) => {
                  setPrioritySeverity(value);
                  priorityPagination.setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter priority" className="w-[155px]">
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
            </div>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead {...prioritySort.headProps("event")}>EVENT</TableHead>
                <TableHead {...prioritySort.headProps("time")}>CAMERA & TIME</TableHead>
                <TableHead {...prioritySort.headProps("confidence")}>CONFIDENCE</TableHead>
                <TableHead {...prioritySort.headProps("severity")}>PRIORITY</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {priorityPagination.pagedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                    No new events requiring review.
                  </TableCell>
                </TableRow>
              ) : (
                priorityPagination.pagedItems.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      <Link to="/events" className="table-primary hover:text-[#1F5AA6]">
                        {event.event}
                      </Link>
                      <span className="table-secondary">{event.id}</span>
                    </TableCell>
                    <TableCell>
                      <span className="table-primary">{event.camera}</span>
                      <span className="table-secondary tabular-nums">{event.time}</span>
                    </TableCell>
                    <TableCell className="tabular-nums font-medium">{event.confidence}%</TableCell>
                    <TableCell>
                      <StatusPill tone={event.severity === "Critical" ? "critical" : "warning"}>
                        {event.severity}
                      </StatusPill>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableCard>
      </section>
    </AppShell>
  );
}
