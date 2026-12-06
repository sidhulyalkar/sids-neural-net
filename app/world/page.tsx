import type {Metadata} from "next";
import {WorldHome} from "@/components/world/WorldHome";
import {getWorldContent} from "@/lib/world/content";
import { buildComparisonManifest } from "@/lib/world/wildlens/buildComparisonManifest";
import { ALPINE_CAPTURE_CATALOG } from "@/lib/world/wildlens/alpinePilot";
export const metadata:Metadata={
  title:"Sid’s iLand | Interactive World",
  description:"Explore Sid’s iLand: skiing, research, marine habitats, arcade games and hidden places.",
};
export default function WorldPage(){
  return <WorldHome content={getWorldContent()} comparisonManifest={buildComparisonManifest(ALPINE_CAPTURE_CATALOG)}/>;
}
