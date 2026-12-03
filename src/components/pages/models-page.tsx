import { useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { Cpu, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { PageHeader, StatusPill } from "@/components/ops-ui";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";
import { bumpVersionString, generateNextModelCode, generateNextModelVersion, type ModelRecord } from "@/lib/cctv-data";

export function ModelsPage() {
  const { models, addModel, updateModel, deleteModel, setModelStatus, bumpModelVersion } = useAppState();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [message, setMessage] = useState("");

  // Register / Edit model 12-field form
  const [registerOpen, setRegisterOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<ModelRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ModelRecord | null>(null);
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newTask, setNewTask] = useState("Object detection");
  const [labelInput, setLabelInput] = useState("");
  const [classLabels, setClassLabels] = useState<string[]>([]);
  const [newEndpoint, setNewEndpoint] = useState("");
  const [newThreshold, setNewThreshold] = useState("0.6");
  const [requireRoi, setRequireRoi] = useState<"Yes" | "No">("Yes");
  const [requireLine, setRequireLine] = useState<"Yes" | "No">("No");
  const [alertLevel, setAlertLevel] = useState<"Info" | "Warning" | "Critical">("Warning");
  const [newStatus, setNewStatus] = useState<"Active" | "Inactive">("Active");
  const [formError, setFormError] = useState("");

  const generatedModelId = useMemo(() => generateNextModelCode(models), [models]);
  const generatedVersion = useMemo(
    () => (editingModel ? bumpVersionString(editingModel.version) : generateNextModelVersion(models, newCode)),
    [editingModel, models, newCode],
  );

  const filteredModels = useMemo(() => {
    const q = search.toLowerCase();
    return models.filter((m) => {
      const matchText =
        !q ||
        `${m.modelId} ${m.name} ${m.modelCode} ${m.task} ${m.version} ${m.classes}`
          .toLowerCase()
          .includes(q);
      const matchStatus = statusFilter === "all" || m.status === statusFilter;
      return matchText && matchStatus;
    });
  }, [models, search, statusFilter]);

  const modelSort = useTableSort(filteredModels, "modelId", {
    status: (m) => m.status,
    modelId: (m) => `${m.modelId} ${m.modelCode}`,
    name: (m) => m.name,
    task: (m) => m.task,
    version: (m) => m.version,
    classes: (m) => m.classes,
    alertLevel: (m) => m.alertLevel,
    assignments: (m) => m.assignments,
  });

  const pagination = useTablePagination(modelSort.sortedItems, 10);

  const addLabelChip = () => {
    const parts = labelInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setClassLabels((current) => Array.from(new Set([...current, ...parts])));
    setLabelInput("");
  };

  const handleLabelKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addLabelChip();
    }
  };

  const resetRegisterForm = () => {
    setEditingModel(null);
    setNewName("");
    setNewCode("");
    setNewTask("Object detection");
    setLabelInput("");
    setClassLabels([]);
    setNewEndpoint("");
    setNewThreshold("0.6");
    setRequireRoi("Yes");
    setRequireLine("No");
    setAlertLevel("Warning");
    setNewStatus("Active");
    setFormError("");
  };

  const openEditModel = (model: ModelRecord) => {
    setEditingModel(model);
    setNewName(model.name);
    setNewCode(model.modelCode);
    setNewTask(model.task);
    setLabelInput("");
    setClassLabels(
      model.classes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    );
    setNewEndpoint(model.endpoint);
    setNewThreshold(String(model.threshold));
    setRequireRoi(model.requireRoi ? "Yes" : "No");
    setRequireLine(model.requireLine ? "Yes" : "No");
    setAlertLevel(model.alertLevel);
    setNewStatus(model.status);
    setFormError("");
    setRegisterOpen(true);
  };

  const handleRegister = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = newName.trim();
    const trimmedCode = newCode.trim().toUpperCase().replaceAll(/\s+/g, "_");
    const trimmedEndpoint = newEndpoint.trim();
    const pendingLabels = labelInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const allLabels = Array.from(new Set([...classLabels, ...pendingLabels]));
    const parsedThreshold = Number(newThreshold);

    if (!trimmedName) {
      setFormError("Model Name is required.");
      return;
    }
    if (models.some((m) => m.id !== editingModel?.id && m.name.toLowerCase() === trimmedName.toLowerCase())) {
      setFormError("Model Name is already in use. Please choose a unique name.");
      return;
    }
    if (!trimmedCode) {
      setFormError("Model Code is required.");
      return;
    }
    if (models.some((m) => m.id !== editingModel?.id && m.modelCode.toUpperCase() === trimmedCode)) {
      setFormError("Model Code is already in use. Use a unique code (e.g., PPE_DETECTION).");
      return;
    }
    if (allLabels.length === 0) {
      setFormError("Add at least 1 Detection Class / Label.");
      return;
    }
    if (!trimmedEndpoint) {
      setFormError("Inference Source / Endpoint is required.");
      return;
    }
    if (Number.isNaN(parsedThreshold) || parsedThreshold < 0 || parsedThreshold > 1) {
      setFormError("Default Threshold must be a number between 0 and 1.");
      return;
    }

    if (editingModel) {
      updateModel(editingModel.id, {
        name: trimmedName,
        modelCode: editingModel.assignments > 0 ? editingModel.modelCode : trimmedCode,
        task: newTask,
        version: generatedVersion,
        classes: allLabels.join(", "),
        endpoint: trimmedEndpoint,
        threshold: parsedThreshold,
        requireRoi: requireRoi === "Yes",
        requireLine: requireLine === "Yes",
        alertLevel,
        status: newStatus,
      });
      setMessage(`Model "${trimmedName}" (${editingModel.modelId}) updated to version ${generatedVersion}.`);
    } else {
      addModel({
        modelId: generatedModelId,
        name: trimmedName,
        modelCode: trimmedCode,
        task: newTask,
        version: generatedVersion,
        classes: allLabels.join(", "),
        endpoint: trimmedEndpoint,
        threshold: parsedThreshold,
        requireRoi: requireRoi === "Yes",
        requireLine: requireLine === "Yes",
        alertLevel,
        status: newStatus,
      });
      setMessage(`Model "${trimmedName}" (${generatedModelId} · ${generatedVersion}) registered as ${newStatus}.`);
    }

    resetRegisterForm();
    setRegisterOpen(false);
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="MODEL REGISTRY · CONFIGURATION"
        title="AI Models"
        description="Manage available versions, area assignments, and inference parameters."
      />
      {message ? <p className="inline-feedback" role="status">{message}</p> : null}

      <section className="dashboard-section">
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
                aria-label="Search models"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  pagination.setPage(1);
                }}
                onClear={() => setSearch("")}
              />
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  pagination.setPage(1);
                }}
              >
                <SelectTrigger className="w-[155px]" aria-label="Filter model status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>

              <Dialog
                open={registerOpen}
                onOpenChange={(open) => {
                  setRegisterOpen(open);
                  if (!open) resetRegisterForm();
                }}
              >
                <DialogTrigger asChild>
                  <Button variant="newPrimary" onClick={() => resetRegisterForm()}>
                    <Plus aria-hidden="true" />Add Model
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingModel ? `Edit AI Model · ${editingModel.modelId}` : "Register New AI Model"}</DialogTitle>
                    <DialogDescription>Complete model definition, detection classes, inference endpoint, and alert rules.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleRegister} className="form-stack">
                    {formError ? (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600" role="alert">
                        {formError}
                      </p>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="form-field">
                        <span>Model ID <small className="text-muted-foreground font-normal">(auto-generated)</small></span>
                        <Input
                          value={editingModel ? editingModel.modelId : generatedModelId}
                          readOnly
                          aria-readonly="true"
                          className="bg-gray-100 text-gray-600 font-mono cursor-not-allowed"
                        />
                      </label>
                      <label className="form-field">
                        <span>Model Name <sup className="text-red-500">*</sup></span>
                        <Input
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder='e.g., "PPE Detection" or "People Counting"'
                          required
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="form-field">
                        <span>Model Code <sup className="text-red-500">*</sup></span>
                        <Input
                          value={newCode}
                          readOnly={Boolean(editingModel && editingModel.assignments > 0)}
                          onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                          placeholder="e.g., PPE_DETECTION"
                          className={`font-mono ${editingModel && editingModel.assignments > 0 ? "bg-gray-100 text-gray-600 cursor-not-allowed" : ""}`}
                          required
                        />
                        <small className="text-[11px] font-normal text-muted-foreground">Unique system code; cannot be changed once assigned.</small>
                      </label>
                      <label className="form-field">
                        <span>Detection Type <sup className="text-red-500">*</sup></span>
                        <Select value={newTask} onValueChange={setNewTask}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Object detection">Object detection</SelectItem>
                            <SelectItem value="Counting">Counting</SelectItem>
                            <SelectItem value="Classification / Behavior">Classification / Behavior</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                    </div>

                    <div className="form-field">
                      <span>Detection Classes / Labels <sup className="text-red-500">*</sup></span>
                      <div className="flex gap-2">
                        <Input
                          value={labelInput}
                          onChange={(e) => setLabelInput(e.target.value)}
                          onKeyDown={handleLabelKeyDown}
                          placeholder="Type label (e.g., helmet, vest, smoke) and press Enter"
                        />
                        <Button type="button" variant="outline" onClick={addLabelChip}>Add</Button>
                      </div>
                      {classLabels.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {classLabels.map((label) => (
                            <span
                              key={label}
                              className="inline-flex items-center gap-1 rounded-full border border-[#1F5AA6]/30 bg-[#EFF4FB] px-2.5 py-0.5 text-xs font-medium text-[#1F5AA6]"
                            >
                              {label}
                              <button
                                type="button"
                                aria-label={`Remove ${label}`}
                                onClick={() => setClassLabels((cur) => cur.filter((x) => x !== label))}
                                className="hover:text-red-600 cursor-pointer"
                              >
                                <X className="size-3" aria-hidden="true" />
                              </button>
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="form-field">
                        <span>Model Version <small className="text-muted-foreground font-normal">(auto-generated)</small></span>
                        <Input
                          value={generatedVersion}
                          readOnly
                          aria-readonly="true"
                          className="bg-gray-100 text-gray-600 font-mono cursor-not-allowed"
                        />
                      </label>
                      <label className="form-field sm:col-span-2">
                        <span>Inference Source / Endpoint <sup className="text-red-500">*</sup></span>
                        <Input
                          value={newEndpoint}
                          onChange={(e) => setNewEndpoint(e.target.value)}
                          placeholder="http://inference:8000/ppe or /models/ppe_v1.onnx"
                          required
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="form-field">
                        <span>Default Threshold <sup className="text-red-500">*</sup></span>
                        <Input
                          type="number"
                          min={0}
                          max={1}
                          step={0.05}
                          value={newThreshold}
                          onChange={(e) => setNewThreshold(e.target.value)}
                          placeholder="0.6"
                          required
                        />
                        <small className="text-[11px] font-normal text-muted-foreground">Value between 0 and 1</small>
                      </label>
                      <label className="form-field">
                        <span>Require Detection Zone (ROI)?</span>
                        <Select value={requireRoi} onValueChange={(v) => setRequireRoi(v as "Yes" | "No")}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes">Yes</SelectItem>
                            <SelectItem value="No">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                      <label className="form-field">
                        <span>Require Counting Line?</span>
                        <Select value={requireLine} onValueChange={(v) => setRequireLine(v as "Yes" | "No")}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes">Yes</SelectItem>
                            <SelectItem value="No">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="form-field">
                        <span>Alert Level <sup className="text-red-500">*</sup></span>
                        <Select value={alertLevel} onValueChange={(v) => setAlertLevel(v as "Info" | "Warning" | "Critical")}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Info">Info</SelectItem>
                            <SelectItem value="Warning">Warning</SelectItem>
                            <SelectItem value="Critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                      </label>
                      <label className="form-field">
                        <span>Status <sup className="text-red-500">*</sup></span>
                        <Select value={newStatus} onValueChange={(v) => setNewStatus(v as "Active" | "Inactive")}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Inactive">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                        <small className="text-[11px] font-normal text-muted-foreground">Only active models appear in the camera registration form.</small>
                      </label>
                    </div>

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setRegisterOpen(false)}>Cancel</Button>
                      <Button type="submit" variant="newPrimary">{editingModel ? "Save Changes" : "Save to Registry"}</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              <Button
                type="button"
                className="bg-orange-500 hover:bg-orange-600 text-white"
                onClick={() => {
                  const first = models[0];
                  if (first) {
                    const nextVer = bumpModelVersion(first.id);
                    setMessage(
                      nextVer
                        ? `Version for ${first.name} automatically updated to ${nextVer}.`
                        : "Model version list updated.",
                    );
                  }
                }}
              >
                <RotateCcw aria-hidden="true" />Update
              </Button>
            </>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ACTION</TableHead>
                <TableHead {...modelSort.headProps("status")}>STATUS</TableHead>
                <TableHead {...modelSort.headProps("modelId")}>ID & CODE</TableHead>
                <TableHead {...modelSort.headProps("name")}>MODEL</TableHead>
                <TableHead {...modelSort.headProps("task")}>DETECTION TYPE</TableHead>
                <TableHead {...modelSort.headProps("version")}>VERSION</TableHead>
                <TableHead {...modelSort.headProps("classes")}>DETECTION CLASSES</TableHead>
                <TableHead {...modelSort.headProps("alertLevel")}>ALERT</TableHead>
                <TableHead {...modelSort.headProps("assignments")}>ASSIGNMENTS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.pagedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-10 text-center text-muted-foreground">
                    No matching models found.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pagedItems.map((model) => (
                  <TableRow key={model.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="iconEdit"
                          aria-label={`Edit ${model.name}`}
                          title={`Edit ${model.name}`}
                          onClick={() => openEditModel(model)}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="iconDelete"
                          aria-label={`Delete ${model.name}`}
                          title={`Delete ${model.name}`}
                          onClick={() => setDeleteTarget(model)}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={model.status === "Active"}
                        aria-label={`Toggle status ${model.name}`}
                        title={model.status === "Active" ? "Active" : "Inactive"}
                        onCheckedChange={(checked) => {
                          const next = checked ? "Active" : "Inactive";
                          setModelStatus(model.id, next);
                          setMessage(`Status for ${model.name} changed to ${next}.`);
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <span className="table-primary font-mono text-xs">{model.modelId}</span>
                      <span className="table-secondary font-mono">{model.modelCode}</span>
                    </TableCell>
                    <TableCell>
                      <span className="model-name-cell">
                        <span className="model-name-cell__icon"><Cpu aria-hidden="true" /></span>
                        <span className="table-primary">
                          {model.name}
                          <span className="table-secondary">Updated {model.updated}</span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell>{model.task}</TableCell>
                    <TableCell><Badge variant="secondary">{model.version}</Badge></TableCell>
                    <TableCell><span className="text-muted-foreground">{model.classes}</span></TableCell>
                    <TableCell>
                      <StatusPill tone={model.alertLevel === "Critical" ? "critical" : model.alertLevel === "Warning" ? "warning" : "info"}>
                        {model.alertLevel}
                      </StatusPill>
                    </TableCell>
                    <TableCell>{model.assignments} cameras</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableCard>
      </section>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete model {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Model {deleteTarget?.modelId} ({deleteTarget?.modelCode}) will be removed from the session registry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (deleteTarget) {
                  deleteModel(deleteTarget.id);
                  setMessage(`Model "${deleteTarget.name}" (${deleteTarget.modelId}) removed from registry.`);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete model
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
