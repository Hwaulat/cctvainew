import { useMemo, useState, type FormEvent } from "react";
import { Eye, Pencil, Plus, RotateCcw, Trash2, UserCheck, Users, UserX } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { MetricCard, PageHeader, StatusPill } from "@/components/ops-ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PERMISSION_MENU_ITEMS, type RolePermissionRecord, type UserAccountRecord } from "@/lib/cctv-data";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function UsersPage() {
  const {
    users,
    rolePermissions,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    addRole,
    updateRole,
    deleteRole,
    setRoleModulePermission,
    recordAudit,
  } = useAppState();

  const [activeTab, setActiveTab] = useState("accounts");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Role");
  const [posFilter, setPosFilter] = useState("All Position");
  const [notice, setNotice] = useState("");

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccountRecord | null>(null);
  const [viewingUser, setViewingUser] = useState<UserAccountRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserAccountRecord | null>(null);

  // Role Permission state
  const [selectedRoleId, setSelectedRoleId] = useState<string>(rolePermissions[0]?.id ?? "");
  const [roleFormOpen, setRoleFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RolePermissionRecord | null>(null);
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<RolePermissionRecord | null>(null);
  const [roleNameInput, setRoleNameInput] = useState("");
  const [roleDescInput, setRoleDescInput] = useState("");

  // Form fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Operator");
  const [position, setPosition] = useState("Operator");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");

  const rolesList = useMemo(
    () => Array.from(new Set([...rolePermissions.map((r) => r.role), ...users.map((u) => u.role)])),
    [rolePermissions, users],
  );
  const positionsList = useMemo(() => Array.from(new Set(users.map((u) => u.position))), [users]);

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => {
      const matchText = !q || `${u.username} ${u.email}`.toLowerCase().includes(q);
      const matchRole = roleFilter === "All Role" || u.role === roleFilter;
      const matchPos = posFilter === "All Position" || u.position === posFilter;
      return matchText && matchRole && matchPos;
    });
  }, [posFilter, roleFilter, search, users]);

  const userSort = useTableSort(filteredUsers, "username", {
    status: (u) => u.status,
    username: (u) => u.username,
    role: (u) => u.role,
    position: (u) => u.position,
  });

  const pagination = useTablePagination(userSort.sortedItems, 10);

  const selectedRole = useMemo(
    () => rolePermissions.find((r) => r.id === selectedRoleId) ?? rolePermissions[0] ?? null,
    [rolePermissions, selectedRoleId],
  );

  const menuSort = useTableSort(PERMISSION_MENU_ITEMS, "name", {
    name: (m) => m.name,
  });

  const openCreateRole = () => {
    setEditingRole(null);
    setRoleNameInput("");
    setRoleDescInput("");
    setRoleFormOpen(true);
  };

  const openEditRole = (rp: RolePermissionRecord) => {
    setEditingRole(rp);
    setRoleNameInput(rp.role);
    setRoleDescInput(rp.description);
    setRoleFormOpen(true);
  };

  const handleSaveRole = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = roleNameInput.trim();
    if (!trimmed) return;
    if (editingRole) {
      updateRole(editingRole.id, trimmed, roleDescInput.trim());
      setNotice(`Role "${trimmed}" updated successfully.`);
    } else {
      addRole(trimmed, roleDescInput.trim());
      setNotice(`New role "${trimmed}" added successfully.`);
    }
    setRoleFormOpen(false);
    setEditingRole(null);
  };

  const activeCount = users.filter((u) => u.status === "Active").length;
  const inactiveCount = users.filter((u) => u.status !== "Active").length;

  const openCreateUser = () => {
    setEditingUser(null);
    setUsername("");
    setEmail("");
    setRole("Operator");
    setPosition("Operator");
    setStatus("Active");
    setFormOpen(true);
  };

  const openEditUser = (u: UserAccountRecord) => {
    setEditingUser(u);
    setUsername(u.username);
    setEmail(u.email);
    setRole(u.role);
    setPosition(u.position);
    setStatus(u.status);
    setFormOpen(true);
  };

  const handleSaveUser = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = {
      username: username.trim(),
      email: email.trim(),
      role: role.trim(),
      position: position.trim(),
      status,
    };
    if (!payload.username || !payload.email) return;

    if (editingUser) {
      updateUser(editingUser.id, payload);
      setNotice(`User "${payload.username}" updated successfully.`);
    } else {
      addUser(payload);
      setNotice(`New user "${payload.username}" created successfully.`);
    }
    setFormOpen(false);
    setEditingUser(null);
  };

  return (
    <AppShell>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
        <PageHeader
          title="Users Management"
          action={
            <TabsList className="inline-flex h-10 items-center rounded-full bg-gray-200/75 dark:bg-slate-800 p-1">
              <TabsTrigger
                value="accounts"
                className="rounded-full px-5 py-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-[#1F5AA6] dark:data-[state=active]:text-blue-400 data-[state=active]:shadow-xs"
              >
                User Account
              </TabsTrigger>
              <TabsTrigger
                value="permissions"
                className="rounded-full px-5 py-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-[#1F5AA6] dark:data-[state=active]:text-blue-400 data-[state=active]:shadow-xs"
              >
                Role Permission
              </TabsTrigger>
            </TabsList>
          }
        />

        {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}

        <TabsContent value="accounts" className="mt-0 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <MetricCard
              label="Total Users"
              value={String(users.length)}
              change="All registered accounts"
              icon={Users}
              tone="primary"
            />
            <MetricCard
              label="Active Users"
              value={String(activeCount)}
              change="Active accounts with system access"
              icon={UserCheck}
              tone="online"
            />
            <MetricCard
              label="Inactive Users"
              value={String(inactiveCount)}
              change="Temporarily deactivated accounts"
              icon={UserX}
              tone="warning"
            />
          </div>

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
                  placeholder="Search by username or email"
                  aria-label="Search by username or email"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    pagination.setPage(1);
                  }}
                  onClear={() => setSearch("")}
                />
                <Select
                  value={roleFilter}
                  onValueChange={(v) => {
                    setRoleFilter(v);
                    pagination.setPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter role" className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All Role">All Role</SelectItem>
                    {rolesList.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={posFilter}
                  onValueChange={(v) => {
                    setPosFilter(v);
                    pagination.setPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter position" className="w-[145px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All Position">All Position</SelectItem>
                    {positionsList.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="newPrimary" onClick={openCreateUser}>
                  <Plus aria-hidden="true" />
                  Create New User
                </Button>
              </>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ACTION</TableHead>
                  <TableHead {...userSort.headProps("status")}>STATUS</TableHead>
                  <TableHead {...userSort.headProps("username")}>USERNAME</TableHead>
                  <TableHead {...userSort.headProps("role")}>ROLE</TableHead>
                  <TableHead {...userSort.headProps("position")}>POSITION</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pagedItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                      No users match the filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  pagination.pagedItems.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="iconView"
                            aria-label={`Details ${u.username}`}
                            title="User details"
                            onClick={() => setViewingUser(u)}
                          >
                            <Eye aria-hidden="true" />
                          </Button>
                          <Button
                            variant="iconView"
                            aria-label={`Reset password ${u.username}`}
                            title="Reset password"
                            onClick={() => {
                              recordAudit("Reset user password", `${u.username} (${u.email})`, "Users");
                              setNotice(`Password reset link sent to ${u.email}.`);
                            }}
                          >
                            <RotateCcw aria-hidden="true" />
                          </Button>
                          <Button
                            variant="iconEdit"
                            aria-label={`Edit ${u.username}`}
                            title="Edit user"
                            onClick={() => openEditUser(u)}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <Button
                            variant="iconDelete"
                            aria-label={`Delete ${u.username}`}
                            title="Delete user"
                            onClick={() => setDeleteTarget(u)}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={u.status === "Active"}
                          aria-label={`Toggle status ${u.username}`}
                          title={u.status}
                          onCheckedChange={() => {
                            toggleUserStatus(u.id);
                            setNotice(`Status for user ${u.username} updated.`);
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950 text-[#1F5AA6] dark:text-blue-300 text-xs font-bold">
                            {getInitials(u.username)}
                          </span>
                          <div className="min-w-0">
                            <span className="table-primary block truncate">{u.username}</span>
                            <span className="table-secondary block truncate">{u.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{u.role}</TableCell>
                      <TableCell>{u.position}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableCard>
        </TabsContent>

        <TabsContent value="permissions" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-4 items-start">
            <section className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">Roles</h2>
                <Button variant="newPrimary" size="sm" onClick={openCreateRole}>
                  <Plus aria-hidden="true" />
                  Create New Role
                </Button>
              </div>
              <div className="space-y-2">
                {rolePermissions.map((rp) => {
                  const isSelected = selectedRole?.id === rp.id;
                  const count = users.filter((u) => u.role === rp.role).length;
                  return (
                    <div
                      key={rp.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedRoleId(rp.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedRoleId(rp.id);
                        }
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#1E40AF] text-white shadow-xs"
                          : "bg-slate-100/80 dark:bg-slate-800/70 text-gray-900 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{rp.role}</p>
                        <p className={`text-xs tabular-nums ${isSelected ? "text-blue-100" : "text-muted-foreground"}`}>
                          {count} users
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          aria-label={`Edit role ${rp.role}`}
                          title="Edit role"
                          onClick={() => openEditRole(rp)}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                            isSelected
                              ? "border-blue-300/60 bg-blue-800/60 text-white hover:bg-blue-700"
                              : "border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 hover:bg-gray-50"
                          }`}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete role ${rp.role}`}
                          title="Delete role"
                          onClick={() => setDeleteRoleTarget(rp)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs overflow-hidden">
              {selectedRole ? (
                <>
                  <div className="px-5 py-4 border-b border-gray-200 dark:border-slate-800">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{selectedRole.role}</h2>
                    <p className="text-xs text-muted-foreground">Manage permissions for this role</p>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead {...menuSort.headProps("name")}>Menu</TableHead>
                        <TableHead className="text-center">ALL ACCESS</TableHead>
                        <TableHead className="text-center">CREATE</TableHead>
                        <TableHead className="text-center">UPDATE</TableHead>
                        <TableHead className="text-center">DELETE</TableHead>
                        <TableHead className="text-center">ONLY VIEW</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {menuSort.sortedItems.map((menu) => {
                        const perm = selectedRole.modules[menu.name] ?? {
                          view: false,
                          create: false,
                          update: false,
                          delete: false,
                        };
                        const allChecked =
                          !menu.viewOnly && perm.view && perm.create && perm.update && perm.delete;

                        return (
                          <TableRow key={menu.name}>
                            <TableCell className="font-medium text-gray-900 dark:text-slate-100">
                              {menu.name}
                            </TableCell>
                            <TableCell className="text-center">
                              {menu.viewOnly ? (
                                <span className="text-muted-foreground">-</span>
                              ) : (
                                <input
                                  type="checkbox"
                                  checked={allChecked}
                                  aria-label={`All access ${menu.name} for ${selectedRole.role}`}
                                  onChange={(e) =>
                                    setRoleModulePermission(selectedRole.id, menu.name, "all", e.target.checked)
                                  }
                                  className="h-4 w-4 rounded accent-[#1E40AF] cursor-pointer"
                                />
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {menu.viewOnly ? (
                                <span className="text-muted-foreground">-</span>
                              ) : (
                                <input
                                  type="checkbox"
                                  checked={perm.create}
                                  aria-label={`Create ${menu.name} for ${selectedRole.role}`}
                                  onChange={(e) =>
                                    setRoleModulePermission(selectedRole.id, menu.name, "create", e.target.checked)
                                  }
                                  className="h-4 w-4 rounded accent-[#1E40AF] cursor-pointer"
                                />
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {menu.viewOnly ? (
                                <span className="text-muted-foreground">-</span>
                              ) : (
                                <input
                                  type="checkbox"
                                  checked={perm.update}
                                  aria-label={`Update ${menu.name} for ${selectedRole.role}`}
                                  onChange={(e) =>
                                    setRoleModulePermission(selectedRole.id, menu.name, "update", e.target.checked)
                                  }
                                  className="h-4 w-4 rounded accent-[#1E40AF] cursor-pointer"
                                />
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {menu.viewOnly ? (
                                <span className="text-muted-foreground">-</span>
                              ) : (
                                <input
                                  type="checkbox"
                                  checked={perm.delete}
                                  aria-label={`Delete ${menu.name} for ${selectedRole.role}`}
                                  onChange={(e) =>
                                    setRoleModulePermission(selectedRole.id, menu.name, "delete", e.target.checked)
                                  }
                                  className="h-4 w-4 rounded accent-[#1E40AF] cursor-pointer"
                                />
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <input
                                type="checkbox"
                                checked={perm.view}
                                aria-label={`Only view ${menu.name} for ${selectedRole.role}`}
                                onChange={(e) =>
                                  setRoleModulePermission(selectedRole.id, menu.name, "view", e.target.checked)
                                }
                                className="h-4 w-4 rounded accent-[#1E40AF] cursor-pointer"
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </>
              ) : (
                <p className="p-8 text-center text-sm text-muted-foreground">
                  No roles available yet. Click Create New Role to add one.
                </p>
              )}
            </section>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-[650px]">
          <DialogHeader>
            <DialogTitle>{editingUser ? `Edit User — ${editingUser.username}` : "Create New User"}</DialogTitle>
            <DialogDescription>
              {editingUser ? "Update user account information and role." : "Add a new user account to the system."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveUser} className="form-stack">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="form-field">
                <span>Username</span>
                <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g., Alex Morgan" required />
              </label>
              <label className="form-field">
                <span>Email</span>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex.morgan@company.com" required />
              </label>
              <label className="form-field">
                <span>Role</span>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {rolesList.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="form-field">
                <span>Position</span>
                <Input value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Operator" required />
              </label>
            </div>
            <label className="form-field">
              <span>Status</span>
              <Select value={status} onValueChange={(v) => setStatus(v as "Active" | "Inactive")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
              <Button type="submit" variant="newPrimary">{editingUser ? "Save Changes" : "Create User"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingUser} onOpenChange={(open) => !open && setViewingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewingUser?.username}</DialogTitle>
            <DialogDescription>{viewingUser?.email}</DialogDescription>
          </DialogHeader>
          {viewingUser ? (
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border p-3 bg-muted/40 text-sm">
              <div><span className="text-xs text-muted-foreground block">Role</span><strong>{viewingUser.role}</strong></div>
              <div>
                <span className="text-xs text-muted-foreground block">Status</span>
                <StatusPill tone={viewingUser.status === "Active" ? "online" : "neutral"}>{viewingUser.status}</StatusPill>
              </div>
              <div><span className="text-xs text-muted-foreground block">Position</span><strong>{viewingUser.position}</strong></div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user {deleteTarget?.username}?</AlertDialogTitle>
            <AlertDialogDescription>
              Account <strong>{deleteTarget?.username}</strong> ({deleteTarget?.email}) will be removed from the users list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) {
                  deleteUser(deleteTarget.id);
                  setNotice(`User "${deleteTarget.username}" deleted.`);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={roleFormOpen} onOpenChange={setRoleFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRole ? `Edit Role — ${editingRole.role}` : "Create New Role"}</DialogTitle>
            <DialogDescription>
              {editingRole ? "Update role name or description." : "Add a new role to configure menu permissions."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveRole} className="form-stack">
            <label className="form-field">
              <span>Role Name</span>
              <Input
                value={roleNameInput}
                onChange={(e) => setRoleNameInput(e.target.value)}
                placeholder="e.g., Supervisor"
                required
              />
            </label>
            <label className="form-field">
              <span>Description</span>
              <Input
                value={roleDescInput}
                onChange={(e) => setRoleDescInput(e.target.value)}
                placeholder="Summary of role responsibilities"
              />
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRoleFormOpen(false)}>Cancel</Button>
              <Button type="submit" variant="newPrimary">{editingRole ? "Save Changes" : "Create Role"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteRoleTarget} onOpenChange={(open) => !open && setDeleteRoleTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete role {deleteRoleTarget?.role}?</AlertDialogTitle>
            <AlertDialogDescription>
              Role <strong>{deleteRoleTarget?.role}</strong> and its permission settings will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleteRoleTarget) {
                  deleteRole(deleteRoleTarget.id);
                  setNotice(`Role "${deleteRoleTarget.role}" deleted.`);
                  setDeleteRoleTarget(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
