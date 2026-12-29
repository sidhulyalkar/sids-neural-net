import { WILDLENS_CAPTURE_CATALOG } from "./captureRoster";
// Compatibility fixture for the existing alpine-only browser and unit tests.
export const ALPINE_CAPTURE_CATALOG = WILDLENS_CAPTURE_CATALOG.filter(a =>
  a.id === "american-pika" || a.id === "snowshoe-hare");
export const ALPINE_CAPTURE_REGIONS = [{ id: "mountain", name: "Granite ridge" }];
