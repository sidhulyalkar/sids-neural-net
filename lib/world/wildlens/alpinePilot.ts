import { WILDLENS_PILOT_CATALOG } from "./pilotCatalog";

// Only registered, capturable species count in this pilot, not proposed encounters.
export const ALPINE_CAPTURE_CATALOG = WILDLENS_PILOT_CATALOG.filter(a =>
  a.id === "american-pika" || a.id === "snowshoe-hare");
export const ALPINE_CAPTURE_REGIONS = [{ id: "mountain", name: "Granite ridge" }];
