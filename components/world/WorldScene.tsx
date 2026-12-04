"use client";

import { useEffect, useRef } from "react";
import { createWorld, type WorldRuntime } from "./worldRenderer";
import type { WildLensPort } from "@/lib/world/wildlens/contracts";
import type { RegionId, WorldCommand } from "@/lib/world/model";
import styles from "./world.module.css";

import type {Trick} from "@/lib/world/scooter/simulation";
import type { Activity, AquaticMode } from "@/lib/world/activities";
import type { TrialState } from "@/lib/world/trials";
import type { BigAirState } from "@/lib/world/bigAir";
import type {ClassicSkiSpinCommand} from "@/lib/world/ski/classicAerial";
import type { DiscGolfState,DiscShot,DiscGolfSwingStage } from "@/lib/world/discGolf";
import type { SkimHeat } from "@/lib/world/skimboarding";
import type {WorldContent} from "@/lib/world/model";
import type { GalleryPhase } from "@/lib/world/hiddenShrineGallery";

type Props = {
  activity: Activity;
  scooterRequested?:boolean;
  scooterGrindHeld?:boolean;
  scooterTrick?:{serial:number;trick:Trick};
  onScooterExit?:()=>void;
  actionSerial: number;
  challengeSerial: number;
  bigAirSerial:number;
  skiSpinSerial:number;
  skiSpinDegrees:ClassicSkiSpinCommand;
  sessionExitSerial:number;
  discGolfStartSerial:number;
  discGolfHoleIndex:number;
  discGolfShotSerial:number;
  discGolfShot:DiscShot|null;
  discGolfPreview:DiscShot|null;
  discGolfExitSerial:number;
  discGolfSwingStage:DiscGolfSwingStage;
  discGolfSwingAmount:number;
  skimCommandSerial:number;
  skimCommand:"pickup"|"drop"|"pop"|"shuvit"|"big-spin"|"three-sixty"|"wrap"|"exit"|"restart";
  skimBoardIndex:number;
  waterAction: "dive" | "deeper" | "shallower" | "surface";
  waterActionSerial: number;
  gameTitles: string[];
  publicationCards: WorldContent["publications"];
  entered: boolean;
  paused: boolean;
  wildLensCameraOpen?: boolean;
  command: WorldCommand | null;
  onReady: () => void;
  onWildLensPort?: (port: WildLensPort | null) => void;
  onError: () => void;
  onAquatic: (mode: AquaticMode) => void;
  onGalleryPhase: (phase:GalleryPhase)=>void;
  onLocation: (region: RegionId, discovery: string | null) => void;
  onInteract: (discovery: string) => void;
  onChallenge: (state:TrialState) => void;
  onBigAir: (state:BigAirState) => void;
  onDiscGolf:(game:DiscGolfState)=>void;
  onJetSkiMode:(active:boolean)=>void;
  onSkim:(heat:SkimHeat)=>void;
  onSkimNearby:(board:number|null)=>void;
};
export default function WorldScene(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const runtime = useRef<WorldRuntime | null>(null);
  const callbacks = useRef(props);
  useEffect(() => {
    callbacks.current = props;
  });
  useEffect(() => {
    let cancelled = false;
    // Separate Three's rendering backend from the geometry chunk. Import the
    // source modules so Turbopack can split them instead of one bundled barrel.
    import("three/src/renderers/WebGLRenderer.js").then(({ WebGLRenderer }) => {
      if (cancelled || !host.current) return;
      try {
        runtime.current = createWorld(host.current, {
          onReady: () => callbacks.current.onReady(),
          onScooterExit:()=>callbacks.current.onScooterExit?.(),
          onError: () => callbacks.current.onError(),
          onAquatic: (mode) => callbacks.current.onAquatic(mode),
          onGalleryPhase: (phase) => callbacks.current.onGalleryPhase(phase),
          onLocation: (r, d) => callbacks.current.onLocation(r, d),
          onInteract: (d) => callbacks.current.onInteract(d),
          onChallenge: (trial) => callbacks.current.onChallenge(trial),
          onBigAir: (flight) => callbacks.current.onBigAir(flight),
          onDiscGolf:(golf)=>callbacks.current.onDiscGolf(golf),
          onJetSkiMode:(active)=>callbacks.current.onJetSkiMode(active),
          onSkim:(heat)=>callbacks.current.onSkim(heat),
          onSkimNearby:(board)=>callbacks.current.onSkimNearby(board),
        }, WebGLRenderer, callbacks.current.gameTitles,
          callbacks.current.publicationCards);
        runtime.current.setState(callbacks.current);
        if (callbacks.current.wildLensCameraOpen) runtime.current.wildLens.enter();
        callbacks.current.onWildLensPort?.(runtime.current.wildLens);
      } catch (error) {
        console.error("[world] initialization or initial command failed",error);
        callbacks.current.onError();
      }
    }).catch((error) => {
      console.error("[world] WebGL renderer import failed",error);
      if (!cancelled) callbacks.current.onError();
    });
    return () => {
      cancelled = true;
      callbacks.current.onWildLensPort?.(null);
      runtime.current?.dispose();
      runtime.current = null;
    };
  }, []);
  useEffect(() => {
    runtime.current?.setState(props);
    // Entry occurs only after the renderer has applied the paused state.
    if (props.wildLensCameraOpen) runtime.current?.wildLens.enter();
  }, [props]);
  return <div ref={host} className={styles.scene} />;
}
