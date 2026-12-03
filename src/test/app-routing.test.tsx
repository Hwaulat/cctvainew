import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import {
  generateNextCameraCode,
  initialCameras,
  isValidClipRange,
  isValidHostOrIp,
  isValidStreamUrl,
} from "@/lib/cctv-data";
import { routeTree } from "@/routeTree.gen";

const expectedPaths = [
  "/",
  "/live",
  "/cameras",
  "/events",
  "/models",
  "/analysis",
  "/recordings",
  "/reports",
  "/users",
  "/admin",
] as const;

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each(expectedPaths)("matches a page for %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Clip range validation", () => {
  it("accepts valid start < end ranges and rejects inverted or equal ranges", () => {
    expect(isValidClipRange("10:30", "10:35")).toBe(true);
    expect(isValidClipRange("10:35", "10:35")).toBe(false);
    expect(isValidClipRange("11:00", "10:35")).toBe(false);
  });
});

describe("Camera form validation helpers", () => {
  it("auto-generates sequential 3-digit camera codes", () => {
    expect(generateNextCameraCode(initialCameras)).toBe("CAM-007");
  });

  it("validates IPv4 addresses and hostnames", () => {
    expect(isValidHostOrIp("192.168.10.24")).toBe(true);
    expect(isValidHostOrIp("cam-07.local")).toBe(true);
    expect(isValidHostOrIp("999.999.1.1")).toBe(false);
    expect(isValidHostOrIp("")).toBe(false);
  });

  it("validates stream URL protocol prefixes", () => {
    expect(isValidStreamUrl("rtsp://192.168.1.10:554/stream1")).toBe(true);
    expect(isValidStreamUrl("rtsps://cam.example.com/live")).toBe(true);
    expect(isValidStreamUrl("https://cam.example.com/live.m3u8")).toBe(true);
    expect(isValidStreamUrl("ftp://192.168.1.10/live")).toBe(false);
  });
});
