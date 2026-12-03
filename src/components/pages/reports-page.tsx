import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Download } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { PageHeader, ReviewBadge, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";
import { type EventRecord, type ReviewStatus } from "@/lib/cctv-data";

const reviewOptions: ReviewStatus[] = ["New", "In Review", "Confirmed", "False Positive", "Resolved"];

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

function exportReportExcel(rows: EventRecord[]) {
  const header = ["ID", "Time", "Event", "Camera Code", "Camera", "Area", "AI Model", "Confidence (%)", "Priority", "Review Status"];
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
  anchor.download = "cctv-ai-events-report.xls";
  anchor.click();
  URL.revokeObjectURL(objectUrl);
}

export function ReportsPage() {
  const { areas, events, recordAudit } = useAppState();
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("All areas");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState("");

  const filteredEvents = useMemo(() => {
    const q = search.toLowerCase();
    const fromIso = dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : null;
    const toIso = dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : fromIso;

    return events.filter((event) => {
      const eventDate = event.date ?? "2026-12-03";
      const inRange = !fromIso || !toIso || (eventDate >= fromIso && eventDate <= toIso);
      const matchArea = areaFilter === "All areas" || event.area === areaFilter;
      const matchSeverity = severityFilter === "all" || event.severity === severityFilter;
      const matchStatus = statusFilter === "all" || event.reviewStatus === statusFilter;
      const matchSearch =
        !q ||
        `${event.id} ${event.event} ${event.cameraId} ${event.camera} ${event.area} ${event.model} ${formatEventDateTime(event)}`
          .toLowerCase()
          .includes(q);
      return inRange && matchArea && matchSeverity && matchStatus && matchSearch;
    });
  }, [areaFilter, dateRange, events, search, severityFilter, statusFilter]);

  const reportSort = useTableSort(
    filteredEvents,
    "time",
    {
      time: (e) => `${e.date ?? "2026-12-03"} ${e.time}`,
      event: (e) => e.event,
      camera: (e) => `${e.cameraId} ${e.camera}`,
      area: (e) => e.area,
      model: (e) => e.model,
      confidence: (e) => e.confidence,
      severity: (e) => e.severity,
      reviewStatus: (e) => e.reviewStatus,
    },
    "desc",
  );

  const pagination = useTablePagination(reportSort.sortedItems, 10);
  const hasDateRange = Boolean(dateRange?.from);

  const handleDownload = () => {
    if (!hasDateRange) return;
    exportReportExcel(filteredEvents);
    recordAudit("Downloaded events report", `${filteredEvents.length} rows to Excel`, "Reports");
    setNotice(`${filteredEvents.length} event records exported to cctv-ai-events-report.xls.`);
  };

  return (
    <AppShell>
      <PageHeader title="Reports" />
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}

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
                containerClassName="flex-1 min-w-[200px]"
                placeholder="Search"
                aria-label="Search event reports"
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
                <SelectTrigger aria-label="Filter report area" className="w-[165px]">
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
              <Select
                value={severityFilter}
                onValueChange={(value) => {
                  setSeverityFilter(value);
                  pagination.setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter report priority" className="w-[155px]">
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
                onValueChange={(value) => {
                  setStatusFilter(value);
                  pagination.setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter report review status" className="w-[175px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {reviewOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <DateRangePicker
                value={dateRange}
                onChange={(range) => {
                  setDateRange(range);
                  pagination.setPage(1);
                }}
              />
              <Button
                variant="newPrimary"
                onClick={handleDownload}
                disabled={!hasDateRange || filteredEvents.length === 0}
                title={
                  !hasDateRange
                    ? "Select a date range first to enable Download Excel"
                    : "Download Excel"
                }
              >
                <Download aria-hidden="true" />
                Download Excel
              </Button>
            </>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead {...reportSort.headProps("time")}>DATE</TableHead>
                <TableHead {...reportSort.headProps("event")}>EVENT</TableHead>
                <TableHead {...reportSort.headProps("camera")}>CAMERA</TableHead>
                <TableHead {...reportSort.headProps("area")}>AREA</TableHead>
                <TableHead {...reportSort.headProps("model")}>AI MODEL</TableHead>
                <TableHead {...reportSort.headProps("confidence")}>CONFIDENCE</TableHead>
                <TableHead {...reportSort.headProps("severity")}>PRIORITY</TableHead>
                <TableHead {...reportSort.headProps("reviewStatus")}>REVIEW STATUS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pagedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                    No recorded events match the filter.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pagedItems.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      <span className="table-primary tabular-nums">{formatEventDateTime(event)}</span>
                    </TableCell>
                    <TableCell>
                      <span className="table-primary">{event.event}</span>
                    </TableCell>
                    <TableCell>
                      <span className="table-primary">{event.cameraId} · {event.camera}</span>
                    </TableCell>
                    <TableCell>{event.area}</TableCell>
                    <TableCell>{event.model}</TableCell>
                    <TableCell className="tabular-nums font-medium">{event.confidence}%</TableCell>
                    <TableCell>
                      <StatusPill
                        tone={
                          event.severity === "Critical" || event.severity === "High"
                            ? "critical"
                            : event.severity === "Medium"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {event.severity}
                      </StatusPill>
                    </TableCell>
                    <TableCell>
                      <ReviewBadge status={event.reviewStatus} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
      </TableCard>
    </AppShell>
  );
}
