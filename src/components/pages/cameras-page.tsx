import { useMemo, useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, Pencil, Plus, RefreshCw, Trash2, Video, Wifi, WifiOff } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { CameraFeedCard, MetricCard, PageHeader, SectionHeading, StatusPill } from "@/components/ops-ui";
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableCard, useTablePagination, useTableSort } from "@/components/ui/table-shell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateNextCameraCode, isValidHostOrIp, isValidStreamUrl, type AreaRecord, type CameraRecord } from "@/lib/cctv-data";

export function CamerasPage() {
  const { areas, cameras, models, addArea, updateArea, deleteArea, toggleAreaStatus, addCamera, updateCamera, toggleCameraRecording, cycleCameraStatus } = useAppState();
  const [activeTab, setActiveTab] = useState("areas");

  // Camera filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cameraAreaFilter, setCameraAreaFilter] = useState("All areas");

  // Area filters
  const [areaSearch, setAreaSearch] = useState("");
  const [areaStatusFilter, setAreaStatusFilter] = useState("all");

  // Add / edit camera dialog
  const [cameraOpen, setCameraOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<CameraRecord | null>(null);
  const [name, setName] = useState("");
  const [area, setArea] = useState(areas[0]?.name ?? "Main Warehouse");
  const [room, setRoom] = useState("");
  const [host, setHost] = useState("");
  const [port, setPort] = useState("554");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [streamUrl, setStreamUrl] = useState("rtsp://");
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [formError, setFormError] = useState("");

  // Add / edit area dialog
  const [areaOpen, setAreaOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<AreaRecord | null>(null);
  const [deleteAreaTarget, setDeleteAreaTarget] = useState<AreaRecord | null>(null);
  const [areaName, setAreaName] = useState("");
  const [areaCode, setAreaCode] = useState("");
  const [areaDesc, setAreaDesc] = useState("");

  const [notice, setNotice] = useState("");

  const generatedCameraCode = useMemo(() => generateNextCameraCode(cameras), [cameras]);

  const activeAreas = useMemo(
    () => areas.filter((item) => item.status === "Active"),
    [areas],
  );

  const activeModels = useMemo(
    () => models.filter((item) => item.status === "Active"),
    [models],
  );

  const areaNames = useMemo(
    () => Array.from(new Set([...(activeAreas.length ? activeAreas : areas).map((item) => item.name), area])),
    [activeAreas, areas, area],
  );

  const filteredCameras = cameras.filter((camera) => {
    const query = search.toLowerCase();
    const matchesText = !query || `${camera.name} ${camera.code} ${camera.area} ${camera.room ?? ""}`.toLowerCase().includes(query);
    const matchesStatus = statusFilter === "all" || camera.status === statusFilter;
    const matchesArea = cameraAreaFilter === "All areas" || camera.area === cameraAreaFilter;
    return matchesText && matchesStatus && matchesArea;
  });

  const filteredAreas = useMemo(() => {
    const q = areaSearch.toLowerCase();
    return areas.filter((item) => {
      const matchText = !q || `${item.name} ${item.code} ${item.description}`.toLowerCase().includes(q);
      const matchStatus = areaStatusFilter === "all" || item.status === areaStatusFilter;
      return matchText && matchStatus;
    });
  }, [areaSearch, areaStatusFilter, areas]);

  const areaSort = useTableSort(filteredAreas, "code", {
    status: (item) => item.status,
    code: (item) => item.code,
    name: (item) => item.name,
    site: (item) => item.site,
    camCount: (item) => cameras.filter((c) => c.area === item.name).length,
    description: (item) => item.description,
  });

  const areaPagination = useTablePagination(areaSort.sortedItems, 10);

  const toggleModelSelection = (modelName: string) => {
    setSelectedModels((current) =>
      current.includes(modelName)
        ? current.filter((item) => item !== modelName)
        : [...current, modelName],
    );
  };

  const resetCameraForm = () => {
    setEditingCamera(null);
    setName("");
    setRoom("");
    setHost("");
    setPort("554");
    setUsername("");
    setPassword("");
    setShowPassword(false);
    setStreamUrl("rtsp://");
    setSelectedModels([]);
    setFormError("");
  };

  const openEditCamera = (camera: CameraRecord) => {
    setEditingCamera(camera);
    setName(camera.name);
    setArea(camera.area);
    setRoom(camera.room ?? "Main Zone");
    setHost(camera.host ?? "192.168.10.10");
    setPort(String(camera.port ?? 554));
    setUsername(camera.username ?? "admin");
    setPassword("");
    setShowPassword(false);
    setStreamUrl(camera.streamUrl ?? `rtsp://192.168.10.10:554/${camera.code.toLowerCase()}`);
    setSelectedModels(camera.models);
    setFormError("");
    setCameraOpen(true);
  };

  const handleCreateCamera = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedRoom = room.trim();
    const trimmedHost = host.trim();
    const trimmedUsername = username.trim();
    const trimmedStream = streamUrl.trim();
    const parsedPort = Number(port);

    if (!trimmedName) {
      setFormError("Camera Name is required.");
      return;
    }
    if (cameras.some((c) => c.id !== editingCamera?.id && c.name.toLowerCase() === trimmedName.toLowerCase())) {
      setFormError("Camera Name is already in use. Please choose a unique name.");
      return;
    }
    if (!area) {
      setFormError("Area Name is required.");
      return;
    }
    if (!trimmedRoom) {
      setFormError("Room Name is required.");
      return;
    }
    if (!isValidHostOrIp(trimmedHost)) {
      setFormError("Invalid IP Address / Host format.");
      return;
    }
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      setFormError("Port must be a number between 1 and 65535.");
      return;
    }
    if (!trimmedUsername) {
      setFormError("Username is required.");
      return;
    }
    if (!editingCamera && !password) {
      setFormError("Password is required.");
      return;
    }
    if (!isValidStreamUrl(trimmedStream)) {
      setFormError("Stream URL must start with rtsp://, rtsps://, http://, or https://.");
      return;
    }
    if (selectedModels.length === 0) {
      setFormError("Select at least 1 active AI Model.");
      return;
    }

    if (editingCamera) {
      updateCamera(editingCamera.id, {
        name: trimmedName,
        area,
        room: trimmedRoom,
        host: trimmedHost,
        port: parsedPort,
        username: trimmedUsername,
        streamUrl: trimmedStream,
        models: selectedModels,
      });
      setNotice(`Changes to ${editingCamera.code} (${trimmedName}) saved.`);
    } else {
      addCamera({
        code: generatedCameraCode,
        name: trimmedName,
        area,
        room: trimmedRoom,
        host: trimmedHost,
        port: parsedPort,
        username: trimmedUsername,
        streamUrl: trimmedStream,
        models: selectedModels,
      });
      setNotice(`${generatedCameraCode} (${trimmedName}) added to area ${area} · ${trimmedRoom}.`);
    }

    resetCameraForm();
    setCameraOpen(false);
  };

  const openCreateArea = () => {
    setEditingArea(null);
    setAreaCode("");
    setAreaName("");
    setAreaDesc("");
    setAreaOpen(true);
  };

  const openEditArea = (item: AreaRecord) => {
    setEditingArea(item);
    setAreaCode(item.code);
    setAreaName(item.name);
    setAreaDesc(item.description);
    setAreaOpen(true);
  };

  const handleSaveArea = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = areaName.trim();
    const trimmedCode = areaCode.trim().toUpperCase();
    if (!trimmedName || !trimmedCode) return;
    if (editingArea) {
      updateArea(editingArea.id, {
        name: trimmedName,
        code: trimmedCode,
        description: areaDesc.trim(),
      });
      setNotice(`Area "${trimmedName}" (${trimmedCode}) updated successfully.`);
    } else {
      addArea({
        name: trimmedName,
        code: trimmedCode,
        description: areaDesc.trim(),
      });
      setArea(trimmedName);
      setNotice(`Area "${trimmedName}" (${trimmedCode}) added successfully.`);
    }
    setEditingArea(null);
    setAreaName("");
    setAreaCode("");
    setAreaDesc("");
    setAreaOpen(false);
  };

  return (
    <AppShell>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
        <PageHeader
          eyebrow="CONFIGURATION · VIDEO SOURCES"
          title="Areas & Cameras"
          description="Manage monitoring areas, camera locations, connection statuses, and recording."
          action={
            <TabsList className="inline-flex h-10 items-center rounded-full bg-gray-200/75 dark:bg-slate-800 p-1">
              <TabsTrigger
                value="areas"
                className="rounded-full px-5 py-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-[#1F5AA6] dark:data-[state=active]:text-blue-400 data-[state=active]:shadow-xs"
              >
                Areas
              </TabsTrigger>
              <TabsTrigger
                value="cameras"
                className="rounded-full px-5 py-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-[#1F5AA6] dark:data-[state=active]:text-blue-400 data-[state=active]:shadow-xs"
              >
                Camera List
              </TabsTrigger>
            </TabsList>
          }
        />

        {notice ? <p className="inline-feedback" role="status">{notice}</p> : null}

        <TabsContent value="cameras" className="mt-0 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <MetricCard
              label="Connected cameras"
              value={String(cameras.filter((camera) => camera.status === "online").length)}
              change={`Out of ${cameras.length} total cameras`}
              icon={Wifi}
              tone="online"
            />
            <MetricCard
              label="Recording"
              value={String(cameras.filter((camera) => camera.recording).length)}
              change="Active recording"
              icon={Video}
              tone="primary"
            />
            <MetricCard
              label="Needs attention"
              value={String(cameras.filter((camera) => camera.status !== "online").length)}
              change="Degraded or offline"
              icon={WifiOff}
              tone="warning"
            />
          </div>
          <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs p-4 space-y-4">
            <SectionHeading title="Camera List" note={`${filteredCameras.length} cameras · by Ragdalion Technology`} />
            <div className="w-full flex flex-wrap items-center gap-3">
              <SearchInput
                containerClassName="flex-1 min-w-[220px]"
                aria-label="Search cameras"
                placeholder="Search camera name, code, or area"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onClear={() => setSearch("")}
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger aria-label="Filter status" className="w-[165px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="degraded">Degraded</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                </SelectContent>
              </Select>
              <Select value={cameraAreaFilter} onValueChange={setCameraAreaFilter}>
                <SelectTrigger aria-label="Filter camera area" className="w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All areas">All areas</SelectItem>
                  {areas.map((item) => (
                    <SelectItem key={item.id} value={item.name}>{item.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog
                open={cameraOpen}
                onOpenChange={(open) => {
                  setCameraOpen(open);
                  if (!open) resetCameraForm();
                }}
              >
                <DialogTrigger asChild>
                  <Button variant="newPrimary" onClick={() => resetCameraForm()}>
                    <Plus aria-hidden="true" />Add Camera
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingCamera ? `Edit Camera · ${editingCamera.code}` : "Register New Camera"}</DialogTitle>
                    <DialogDescription>Complete device details, stream credentials, and assigned AI models.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateCamera} className="form-stack">
                    {formError ? (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600" role="alert">
                        {formError}
                      </p>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="form-field">
                        <span>Camera ID <small className="text-muted-foreground font-normal">(auto-generated)</small></span>
                        <Input
                          value={editingCamera ? editingCamera.code : generatedCameraCode}
                          readOnly
                          aria-readonly="true"
                          className="bg-gray-100 text-gray-600 font-mono cursor-not-allowed"
                        />
                      </label>
                        <label className="form-field">
                          <span>Camera Name <sup className="text-red-500">*</sup></span>
                          <Input
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="e.g., East Entrance Gate"
                            required
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="form-field">
                          <span>Area Name <sup className="text-red-500">*</sup></span>
                          <Select value={area} onValueChange={setArea}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {areaNames.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </label>
                        <label className="form-field">
                          <span>Room Name <sup className="text-red-500">*</sup></span>
                          <Input
                            value={room}
                            onChange={(event) => setRoom(event.target.value)}
                            placeholder="e.g., Aisle A2"
                            required
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label className="form-field sm:col-span-2">
                          <span>IP Address / Host <sup className="text-red-500">*</sup></span>
                          <Input
                            value={host}
                            onChange={(event) => setHost(event.target.value)}
                            placeholder="192.168.10.24 or cam-07.local"
                            required
                          />
                        </label>
                        <label className="form-field">
                          <span>Port <sup className="text-red-500">*</sup></span>
                          <Input
                            type="number"
                            min={1}
                            max={65535}
                            value={port}
                            onChange={(event) => setPort(event.target.value)}
                            placeholder="554"
                            required
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="form-field">
                          <span>Username <sup className="text-red-500">*</sup></span>
                          <Input
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            placeholder="admin"
                            autoComplete="off"
                            required
                          />
                        </label>
                      <label className="form-field">
                        <span>Password {!editingCamera ? <sup className="text-red-500">*</sup> : null} <small className="text-muted-foreground font-normal">(encrypted)</small></span>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder={editingCamera ? "Leave blank to keep unchanged" : "••••••••"}
                            autoComplete="new-password"
                            className="pr-10"
                            required={!editingCamera}
                          />
                            <button
                              type="button"
                              onClick={() => setShowPassword((v) => !v)}
                              aria-label={showPassword ? "Hide password" : "Show password"}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 cursor-pointer p-1"
                            >
                              {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                            </button>
                          </div>
                        </label>
                      </div>

                      <label className="form-field">
                        <span>Stream URL <sup className="text-red-500">*</sup></span>
                        <Input
                          value={streamUrl}
                          onChange={(event) => setStreamUrl(event.target.value)}
                          placeholder="rtsp://192.168.10.24:554/stream1"
                          required
                        />
                        <small className="text-[11px] font-normal text-muted-foreground">
                          Must start with <code>rtsp://</code>, <code>rtsps://</code>, <code>http://</code>, or <code>https://</code>
                        </small>
                      </label>

                      <div className="form-field">
                        <span>AI Models <sup className="text-red-500">*</sup> <small className="text-muted-foreground font-normal">(select at least 1 active model)</small></span>
                        {activeModels.length === 0 ? (
                          <p className="text-xs text-muted-foreground">No active AI Models available.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Select active AI models">
                            {activeModels.map((model) => {
                              const checked = selectedModels.includes(model.name);
                              return (
                                <button
                                  key={model.id}
                                  type="button"
                                  role="checkbox"
                                  aria-checked={checked}
                                  onClick={() => toggleModelSelection(model.name)}
                                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                                    checked
                                      ? "border-[#1F5AA6] bg-[#EFF4FB] text-[#1F5AA6] shadow-xs"
                                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                                  }`}
                                >
                                  <span
                                    className={`grid place-items-center w-4 h-4 rounded border ${
                                      checked
                                        ? "border-[#1F5AA6] bg-[#1F5AA6] text-white"
                                        : "border-gray-300 bg-white"
                                    }`}
                                  >
                                    {checked ? <Check className="size-3" aria-hidden="true" /> : null}
                                  </span>
                                  <span>{model.name}</span>
                                  <span className="text-[11px] opacity-70">{model.version}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setCameraOpen(false)}>Cancel</Button>
                        <Button type="submit" variant="newPrimary">{editingCamera ? "Save Changes" : "Add Camera"}</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
            </div>

            <div className="camera-grid camera-grid--directory">
              {filteredCameras.map((camera) => (
                <CameraFeedCard
                  key={camera.id}
                  camera={camera}
                  footer={
                    <>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          toggleCameraRecording(camera.id);
                          setNotice(`Recording for ${camera.code} ${camera.recording ? "paused" : "enabled"} in simulation.`);
                        }}
                      >
                        <Video className="size-3.5" aria-hidden="true" />
                        {camera.recording ? "Pause Recording" : "Enable Recording"}
                      </Button>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            cycleCameraStatus(camera.id);
                            setNotice(`Simulated status for ${camera.code} updated.`);
                          }}
                        >
                          <RefreshCw className="size-3.5" aria-hidden="true" />
                          Test Connection
                        </Button>
                        <Button
                          type="button"
                          variant="iconEdit"
                          aria-label={`Edit ${camera.code}`}
                          title={`Edit ${camera.code}`}
                          onClick={() => openEditCamera(camera)}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </>
                  }
                />
              ))}
            </div>

            {filteredCameras.length === 0 ? <div className="empty-state"><span>No cameras match your search.</span></div> : null}

            <div className="camera-source-note">
              <StatusPill tone="info">Location hierarchy</StatusPill>
              <p>by Ragdalion Technology <span>→</span> {areas.map((item) => item.name).join(" · ")}</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="areas" className="mt-4 space-y-4">
          <TableCard
            page={areaPagination.page}
            totalPages={areaPagination.totalPages}
            totalItems={areaPagination.totalItems}
            rowsPerPage={areaPagination.rowsPerPage}
            onPageChange={areaPagination.setPage}
            onRowsPerPageChange={areaPagination.setRowsPerPage}
            toolbar={
              <>
                <SearchInput
                  containerClassName="flex-1 min-w-[220px]"
                  placeholder="Search"
                  aria-label="Search areas"
                  value={areaSearch}
                  onChange={(e) => {
                    setAreaSearch(e.target.value);
                    areaPagination.setPage(1);
                  }}
                  onClear={() => setAreaSearch("")}
                />
                <Select
                  value={areaStatusFilter}
                  onValueChange={(v) => {
                    setAreaStatusFilter(v);
                    areaPagination.setPage(1);
                  }}
                >
                  <SelectTrigger className="w-[155px] bg-white" aria-label="Filter area status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <Dialog open={areaOpen} onOpenChange={setAreaOpen}>
                  <DialogTrigger asChild>
                    <Button variant="newPrimary" onClick={openCreateArea}>
                      <Plus aria-hidden="true" />Add Area
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{editingArea ? `Edit Area — ${editingArea.code}` : "Add New Area"}</DialogTitle>
                      <DialogDescription>
                        {editingArea
                          ? "Update the monitoring area code, name, or description."
                          : "New areas can be selected immediately when registering a camera."}
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveArea} className="form-stack">
                      <label className="form-field">
                        <span>Area code</span>
                        <Input
                          value={areaCode}
                          onChange={(e) => setAreaCode(e.target.value)}
                          placeholder="AR-CS2"
                          required
                        />
                      </label>
                      <label className="form-field">
                        <span>Area name</span>
                        <Input
                          value={areaName}
                          onChange={(e) => setAreaName(e.target.value)}
                          placeholder="e.g., Cold Storage"
                          required
                        />
                      </label>
                      <label className="form-field">
                        <span>Description</span>
                        <Input
                          value={areaDesc}
                          onChange={(e) => setAreaDesc(e.target.value)}
                          placeholder="Low-temperature storage zone"
                        />
                      </label>
                      <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setAreaOpen(false)}>Cancel</Button>
                        <Button type="submit" variant="newPrimary">
                          {editingArea ? "Save Changes" : "Save Area"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ACTION</TableHead>
                  <TableHead {...areaSort.headProps("status")}>STATUS</TableHead>
                  <TableHead {...areaSort.headProps("code")}>AREA CODE</TableHead>
                  <TableHead {...areaSort.headProps("name")}>AREA NAME</TableHead>
                  <TableHead {...areaSort.headProps("site")}>LOCATION</TableHead>
                  <TableHead {...areaSort.headProps("camCount")}>CAMERAS</TableHead>
                  <TableHead {...areaSort.headProps("description")}>DESCRIPTION</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {areaPagination.pagedItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                      No matching areas found.
                    </TableCell>
                  </TableRow>
                ) : (
                  areaPagination.pagedItems.map((item) => {
                    const camCount = cameras.filter((c) => c.area === item.name).length;
                    return (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Button
                              variant="iconEdit"
                              aria-label={`Edit area ${item.name}`}
                              title="Edit area"
                              onClick={() => openEditArea(item)}
                            >
                              <Pencil aria-hidden="true" />
                            </Button>
                            <Button
                              variant="iconDelete"
                              aria-label={`Delete area ${item.name}`}
                              title="Delete area"
                              onClick={() => setDeleteAreaTarget(item)}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={item.status === "Active"}
                            aria-label={`Toggle status ${item.name}`}
                            title={item.status === "Active" ? "Active" : "Inactive"}
                            onCheckedChange={() => {
                              toggleAreaStatus(item.id);
                              setNotice(`Area ${item.name} status updated.`);
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold">{item.code}</TableCell>
                        <TableCell><span className="table-primary">{item.name}</span></TableCell>
                        <TableCell>{item.site}</TableCell>
                        <TableCell className="tabular-nums">{camCount} cameras</TableCell>
                        <TableCell className="text-muted-foreground">{item.description}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableCard>
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleteAreaTarget} onOpenChange={(open) => !open && setDeleteAreaTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete area {deleteAreaTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Area <strong>{deleteAreaTarget?.code} · {deleteAreaTarget?.name}</strong> will be removed from the monitoring areas list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleteAreaTarget) {
                  deleteArea(deleteAreaTarget.id);
                  setNotice(`Area "${deleteAreaTarget.name}" (${deleteAreaTarget.code}) deleted.`);
                  setDeleteAreaTarget(null);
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
