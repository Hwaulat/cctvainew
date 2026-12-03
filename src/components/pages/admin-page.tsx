import { useMemo, useState } from "react";
import { ArrowRight, Check, ChevronRight, CircleUserRound, Database, Fingerprint, HardDrive, KeyRound, Server, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/search-input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";

const roles = [
  { name: "System Admin", description: "Settings, access, and all sites", initials: "SA", access: "Full", permissions: ["Manage users & roles", "Configure models & workers", "Export & delete recordings", "View all audit trails"] },
  { name: "AI Engineer", description: "Model registry and AI deployment", initials: "AI", access: "Configure", permissions: ["Register & activate models", "Adjust thresholds & area presets", "Run offline video analysis"] },
  { name: "Supervisor", description: "Event validation and area reports", initials: "SV", access: "Operations", permissions: ["Validate & close events", "Create evidence clips", "Export operational reports"] },
  { name: "Operator", description: "Live view, playback, and review", initials: "OP", access: "Monitoring", permissions: ["Monitor live cameras", "Update event review status", "Play recording timelines"] },
  { name: "Viewer / Auditor", description: "Read and audit access within scope", initials: "VA", access: "Read only", permissions: ["View overview & reports", "Read system audit trails"] },
];

export function AdminPage() {
  const { auditLog, jobs } = useAppState();
  const [auditEnabled, setAuditEnabled] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState<(typeof roles)[number] | null>(null);
  const [notice, setNotice] = useState("");

  const failedJobs = jobs.filter((job) => job.status === "Failed").length;

  const filteredAudit = useMemo(() => {
    if (!auditEnabled) return [];
    const q = search.toLowerCase();
    return auditLog.filter(
      (item) =>
        !q || `${item.person} ${item.action} ${item.detail} ${item.category}`.toLowerCase().includes(q),
    );
  }, [auditEnabled, auditLog, search]);

  const auditSort = useTableSort(
    filteredAudit,
    "time",
    {
      time: (item) => item.time,
      person: (item) => item.person,
      action: (item) => item.action,
      detail: (item) => item.detail,
      category: (item) => item.category,
    },
    "desc",
  );

  const pagination = useTablePagination(auditSort.sortedItems, 5);

  return (
    <AppShell>
      <PageHeader
        eyebrow="SYSTEM MANAGEMENT · ACCESS & AUDIT"
        title="Administration"
        description="Review role access, system capacity, and auditable activities."
        action={
          <Button variant="outline" onClick={() => setNotice(`Audit trail refreshed (${auditLog.length} entries recorded in this session).`)}>
            <Fingerprint aria-hidden="true" />Refresh Audit
          </Button>
        }
      />
      {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}

      <div className="admin-overview-grid">
        <Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><CircleUserRound aria-hidden="true" /></span><strong>{roles.length}</strong><span>Available roles</span><small>Each role restricts menus and actions</small></CardContent></Card>
        <Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><Server aria-hidden="true" /></span><strong>2 / 2</strong><span>Inference workers</span><small>Average latency 1.8 seconds</small></CardContent></Card>
        <Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><HardDrive aria-hidden="true" /></span><strong>68%</strong><span>Recording storage</span><small>Estimated 30-day retention</small></CardContent></Card>
        <Card className="admin-stat-card"><CardContent className="p-4"><span className="admin-stat-card__icon"><Database aria-hidden="true" /></span><strong>{failedJobs}</strong><span>Failed jobs today</span><small>Offline queue · sample</small></CardContent></Card>
      </div>

      <div className="admin-main-grid">
        <section className="dashboard-section">
          <SectionHeading title="Roles & Access Scope" note="Click a role to inspect conceptual permission details." />
          <div className="role-list">
            {roles.map((role) => (
              <div className="role-row" key={role.name}>
                <span className="role-avatar">{role.initials}</span>
                <span className="role-row__copy"><strong>{role.name}</strong><small>{role.description}</small></span>
                <StatusPill tone={role.access === "Full" ? "warning" : "info"}>{role.access}</StatusPill>
                <Button variant="iconView" aria-label={`View ${role.name}`} onClick={() => setSelectedRole(role)}>
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
          <Link to="/models" className="admin-config-link">
            <KeyRound aria-hidden="true" />
            <span>AI Configuration Management<small>Deployment, versions, and rollback</small></span>
            <ArrowRight aria-hidden="true" />
          </Link>
        </section>

        <section className="dashboard-section">
          <SectionHeading title="Security & Retention" note="Environment policy" />
          <Card className="security-settings-card">
            <CardContent className="p-5">
              <div className="security-setting-row"><span className="security-setting-row__icon"><ShieldCheck aria-hidden="true" /></span><span><strong>Activity audit</strong><small>Log changes and recording exports</small></span><Switch checked={auditEnabled} onCheckedChange={setAuditEnabled} aria-label="Enable activity audit" /></div>
              <div className="security-setting-row"><span className="security-setting-row__icon"><HardDrive aria-hidden="true" /></span><span><strong>Video retention</strong><small>30 days · sample policy</small></span><StatusPill tone="info">Scheduled</StatusPill></div>
              <div className="security-setting-row"><span className="security-setting-row__icon"><KeyRound aria-hidden="true" /></span><span><strong>Download scope</strong><small>Authorized users only</small></span><Check className="size-4 text-status-online" aria-label="Active" /></div>
            </CardContent>
          </Card>
          <Button variant="outline" className="mt-3" onClick={() => setNotice("Real security settings will be managed after accounts and roles are connected.")}>
            Access Settings <ArrowRight aria-hidden="true" />
          </Button>
        </section>
      </div>

      <section className="dashboard-section">
        <SectionHeading title="Audit Trail" note={`${auditLog.length} activities recorded in this session`} />
        <TableCard
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          rowsPerPage={pagination.rowsPerPage}
          onPageChange={pagination.setPage}
          onRowsPerPageChange={pagination.setRowsPerPage}
          toolbar={
            <SearchInput
              containerClassName="flex-1 min-w-[220px]"
              placeholder="Search"
              aria-label="Search audit trail"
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
                <TableHead {...auditSort.headProps("time")}>DATE</TableHead>
                <TableHead {...auditSort.headProps("person")}>USER</TableHead>
                <TableHead {...auditSort.headProps("action")}>ACTIVITY</TableHead>
                <TableHead {...auditSort.headProps("detail")}>OBJECT</TableHead>
                <TableHead {...auditSort.headProps("category")}>CATEGORY</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!auditEnabled ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    Audit is disabled in this preview session.
                  </TableCell>
                </TableRow>
              ) : pagination.pagedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    No matching audit activities found.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pagedItems.map((item, idx) => (
                  <TableRow key={`${item.time}-${item.action}-${idx}`}>
                    <TableCell className="tabular-nums">{item.time}</TableCell>
                    <TableCell><span className="table-primary">{item.person}</span></TableCell>
                    <TableCell>{item.action}</TableCell>
                    <TableCell>{item.detail}</TableCell>
                    <TableCell><StatusPill tone="neutral">{item.category}</StatusPill></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableCard>
      </section>

      <Dialog open={!!selectedRole} onOpenChange={(open) => !open && setSelectedRole(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedRole?.name}</DialogTitle>
            <DialogDescription>{selectedRole?.description} · Scope: {selectedRole?.access}</DialogDescription>
          </DialogHeader>
          {selectedRole ? (
            <ul className="space-y-2 text-sm">
              {selectedRole.permissions.map((perm) => (
                <li key={perm} className="flex items-center gap-2">
                  <Check className="size-4 text-status-online" aria-hidden="true" />
                  <span>{perm}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
