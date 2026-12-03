import { useMemo, useState } from "react";
import { Eye, Filter, ListFilter } from "lucide-react";

import { useAppState } from "@/components/app-state";
import { AppShell } from "@/components/app-shell";
import { CameraFeedCard, PageHeader, StatusPill } from "@/components/ops-ui";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function LivePage() {
  const { cameras } = useAppState();
  const [selectedArea, setSelectedArea] = useState("All areas");
  const [selectedStatus, setSelectedStatus] = useState("All statuses");
  const [showOverlay, setShowOverlay] = useState(true);

  const areas = useMemo(() => Array.from(new Set(cameras.map((camera) => camera.area))), [cameras]);
  const visibleCameras = cameras.filter(
    (camera) =>
      (selectedArea === "All areas" || camera.area === selectedArea) &&
      (selectedStatus === "All statuses" || camera.status === selectedStatus),
  );

  return (
    <AppShell>
      <PageHeader
        eyebrow="OPERATIONS · LIVE MONITORING"
        title="Live Monitoring"
        description="Monitor cameras and AI detection indicators across every area."
      />

      <div className="live-toolbar">
        <div className="live-toolbar__filters">
          <Select value={selectedArea} onValueChange={setSelectedArea}>
            <SelectTrigger aria-label="Filter area" className="w-[180px]">
              <Filter aria-hidden="true" className="mr-2 size-4 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All areas">All areas</SelectItem>
              {areas.map((area) => (
                <SelectItem key={area} value={area}>{area}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger aria-label="Filter camera status" className="w-[165px]">
              <ListFilter aria-hidden="true" className="mr-2 size-4 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All statuses">All statuses</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="degraded">Degraded</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="live-toolbar__options">
          <span className="live-overlay-control">
            <Eye aria-hidden="true" />
            <span>AI Overlay</span>
            <Switch checked={showOverlay} onCheckedChange={setShowOverlay} aria-label="Show AI detection overlay" />
          </span>
          <span className="flex items-center gap-2">
            <StatusPill tone="online">{cameras.filter((camera) => camera.status === "online").length} online</StatusPill>
            <StatusPill tone="warning">{cameras.filter((camera) => camera.status === "degraded").length} degraded</StatusPill>
          </span>
        </div>
      </div>

      <div className="live-summary-row">
        <span><strong>{visibleCameras.length}</strong> cameras displayed</span>
      </div>

      <div className="camera-grid camera-grid--live">
        {visibleCameras.map((camera) => (
          <CameraFeedCard key={camera.id} camera={camera} overlay={showOverlay && camera.models.length > 0} />
        ))}
      </div>
    </AppShell>
  );
}
