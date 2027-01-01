import { createAlpineWildlife } from "./worldAlpineWildlife";
import { createWildLensCapture } from "./wildlensCapture";
import type { WildLensPort } from "@/lib/world/wildlens/contracts";
import { WILDLENS_CAPTURE_CATALOG } from "@/lib/world/wildlens/captureRoster";
import {refineRideTerrain,rideTerrainHeight} from "@/lib/world/rideTerrain";
import {isSnowBank} from "@/lib/world/snowBank";
import {createCoastalRayVisual} from "./worldCoastalRayVisual";
import {shastaRampWaypoint,shastaSupport,stepShastaRamp} from "@/lib/world/shastaRamp";
import {GROVE_HALFPIPE,HALFPIPE_GRIND_END_MARGIN,groveHalfpipeSurface,captureHalfpipeStall,releaseHalfpipeStall,type HalfpipeStall} from "@/lib/world/groveHalfpipe";
import {halfpipeStallPose,skateSurfaceContact,onSkateTransition,advanceHalfpipeStance} from "./halfpipeSkateContact";
import {createGroveHalfpipe} from "./worldGroveHalfpipe";
import {createCliffBunkers} from "./worldCliffBunkers";
import {createArcadeGamePanels} from "./worldArcadeGamePanels";
import {BUNKER_VINE_SECONDS,bunkerAtDoor,bunkerAtMouth,bunkerById,bunkerVinePose,bunkerHatchNear,bunkerObstacles,bunkerStepWalk,createDiscoveryStabilizer,BUNKER_READ_DISTANCE,type BunkerId,type BunkerPose} from "@/lib/world/cliffBunkers";
import { CORAL_CAIRNS, coralCairnY, nearbyCoralCairn } from "@/lib/world/highlightCairns";
import {worldFrameDelta,advanceApproach} from "@/lib/world/frameTiming";
import {NativeScooter,canOwnScooter,scooterHandoff,scooterWorldPosition} from "@/lib/world/scooter/native";
import {NATIVE_SCOOTER_WORLD_SCALE as SCOOTER_SCALE} from "@/lib/world/scooter/geometry";
import {createNativeScooterRigPool} from "./scooter/nativeRig";
import {scooterCameraProfile} from "@/lib/world/scooter/pose";
import {scooterDrySupport} from "@/lib/world/scooter/islandCourse";
import {scooterStance,type Trick} from "@/lib/world/scooter/simulation";
import { SkiSimulation, neutral as neutralSkiInput } from "@/lib/world/ski/simulation";
import {initialClassicSkiSpin,beginClassicSkiAir,queueClassicSkiSpin,
  advanceClassicSkiSpin,classicSkiDisplayYaw,
  SKI_TRICK_HOP_SPEED, SKI_ORDINARY_HOP_SPEED, type ClassicSkiSpinCommand} from "@/lib/world/ski/classicAerial";
import { renderedSnowHeight } from "@/lib/world/ski/renderedSnow";
import { SnowTracks } from "./skiSnowTracks";
import {createSkiContact,fitSkiContact,skiFollowYaw,constrainSkiCamera} from "./worldSkiContact";
import {SkiVisualSole} from "./skiVisualSole";
import {SkiHalfpipeQualification} from "@/lib/world/ski/halfpipeQualification";
import {SkiTrickQualification} from "@/lib/world/ski/trickQualification";
import {reefCanyonConstrainSwim,reefCanyonNear} from "@/lib/world/reefCanyon";
import {worldKeyTargetAcceptable,shouldClearSwimDestination} from "@/lib/world/worldInput";
import {createMossCanyonReef} from "./worldMossCanyonReef";
import {bikeTerrainPose,wheelTerrainPose} from "@/lib/world/bikeContact";
import {ARCADE_GATE,arcadeTrailHint,arcadeTrailStage,arcadeEntranceCameraPose} from "@/lib/world/arcadeWayfinding";
import {createWorldSkimSurf} from "./worldSkimSurfGeometry";
import { desertTrackTreadBlend, desertTrackSampleAt, DESERT_GAP_DEBRIS, DESERT_JUMPS, DESERT_TRACK_LENGTH } from "@/lib/world/desertTrack";
import {insideSkatePark,skateParkZone,skateGroveStartHeading,SKATE_LOOP,GROVE_TUNNEL,SKATE_PARK_RAILS,SKATE_GROVE_FRAME_TREES,advanceRailChain,railLiftAt,insideMeadowConnector,CANYON_FLOW,type SkateRail} from "@/lib/world/skatepark";
import {beginSkateLoop,skateLoopCamera,skateLoopEntryDirection,advanceSkateLoop,skateLoopSample,type SkateLoopRide} from "@/lib/world/skateLoop";
import {beginSkateRailGap,advanceSkateRailGap,skateRailGapSample,type SkateRailGapRide} from "@/lib/world/skateRailGaps";
import {skateTunnelJumpDuration,jumpSkateTunnel,beginSkateTunnelRide,advanceSkateTunnelRide,skateTunnelSample,
 type SkateTunnelRide} from "@/lib/world/skateTunnel";
import {createWorldSkateGrove} from "./worldSkateGroveGeometry";
import {mountainHalfpipeApproachClearance} from "@/lib/world/mountainHalfpipe";
import {MYSTIC_GROVE,MYSTIC_TREES,mysticGroveDistance} from "@/lib/world/mysticGrove";
import {createMysticElectricity} from "./worldMysticElectricity";
import {createWorldMysticGroveGeometry} from "./worldMysticGroveGeometry";
import {detailCavernStone} from "./worldCavernStoneMaterial";
import {createWorldArcadeGraffiti} from "./worldArcadeGraffitiGeometry";
import {ARCADE_REAR_CAP_Z,sampleCavernArt} from "@/lib/world/arcadeCavernSurface";
import {advanceSkateLean} from "@/lib/world/skateDynamics";
import {advanceRideRecovery,findRideRecoveryPoint,
 initialRideRecovery,isRideMode,isSafeRideContact,
 airborneSupportHeight} from "@/lib/world/rideRecovery";
import {selectAssistedSkateTrick,assistedSkateSpin} from "@/lib/world/skateAssist";
import {idleSkateTrick,startSkateTrick,finishSkateTrick,setSkateGrab,skateTrickPose,flickTrick,scoreSkateGrind,scoreSkateLoop,scoreSkateTunnel,scoreSkateRailGap,queueSkateSpin,startSkateManual,stepSkateManual,finishSkateManual,type SkateTrickName,type SkateTrickState} from "@/lib/world/skateTricks";
import { JOSHUA_GATES, armJoshuaTrial, abortJoshuaTrial, tickJoshuaTrial, type TrialState } from "@/lib/world/trials";
import { createFoliageBladeGeometry, createFishGeometry, createFishBodyGeometry, createCaudalFinGeometry, createDorsalFinGeometry, createPectoralFinGeometry, createSharkGeometry, createRayWingGeometry } from "./worldFaunaGeometry";
import { createReefGarden } from "./worldReef";
import { createTechnicalGeometry } from "./worldTechnicalGeometry";
import { createBigAirBirds } from "./worldBigAirBirds";
import { createDiscGolfGeometry } from "./worldDiscGolfGeometry";
import {createJetSkiDock,type JetSkiWakePoint} from "./worldJetSkiDock";
import {jetSkiPierHeight,nearJetSkiBoarding,JET_SKI_PIER} from "@/lib/world/jetSkiPier";
import {discGolfSurfaceHeight,discGolfSurfaceIsWater} from "@/lib/world/discGolfSurface";
import {jetSkiWaterSample} from "@/lib/world/jetSkiWater";
import {jetSkiControlInput} from "@/lib/world/jetSkiControls";
import {isBoostActivity,initialRideBoost,fireRideBoost,
 activeRideBoost,RIDE_BOOST_DURATION} from "@/lib/world/rideBoost";
import {JOSHUA_GHOSTS,joshuaRacePlace,joshuaPlayerFraction} from "@/lib/world/joshuaGhostRace";
import {createRideChallengeGeometry} from "./worldRideChallengeGeometry";
import {createWorldCameraOcclusion} from "./worldCameraOcclusion";
import {northShoreLogBlocksView,resolveNorthShoreCamera} from "@/lib/world/northShoreCamera";
import {resolveBikeTerrainSightline} from "@/lib/world/terrainCameraSightline";
import {CameraVisibilityField,type CameraVolume} from "@/lib/world/cameraVisibility";
import {createJetSkiCoastGeometry} from "./worldJetSkiCourseGeometry";
import {jetSkiSectionName} from "@/lib/world/jetSkiCourse";
import {canStartWorldGame,worldGameSession,type WorldGameMode} from "@/lib/world/gameMode";
import {JET_SKI_DOCK,JET_SKI_GATES,startJetSkiRace,stepJetSkiRace,jetSkiNavigableWater,jetSkiGateDistance,jetSkiBearingToGate,jetSkiOpponentInput,jetSkiRacePlace,type JetSkiState} from "@/lib/world/jetSkiRace";
import {
  DISC_GOLF_HOLES,discGolfOpeningClearance,discGolfCourseClearance,discGolfBasketPosition,discGolfNextTarget,discGolfFacingHeading,discGolfAimedHeading,discGolfThrowCameraPose,discGolfIntroPose,discGolfThrow,stepDiscGolf,
  startDiscGolf,idleDiscGolf,type DiscGolfState,type DiscShot,
  type DiscGolfSwingStage,
} from "@/lib/world/discGolf";
import {
  BIG_AIR,bigAirBirdCallout,bigAirClearance,bigAirCrossedLip,launchBigAir,mountainJumpEligible,mountainJumpOutwardGain,shouldLaunchAuthoredSkiJump,
  advanceBigAir,mountainJumpCameraPose,armBigAir,idleBigAir,type BigAirState,
} from "@/lib/world/bigAir";
import { createMarineSchools } from "./worldSchools";
import { createWorldTridents } from "./worldTridents";
import { createShrineCoralWayfinding } from "./worldShrineCoralWayfinding";
import { shrineDiveMarkerSightlineReserved } from "@/lib/world/shrineCoralWayfinding";
import { createHiddenShrineGallery } from "./worldHiddenShrineGallery";
import {galleryPreparationPoint} from "@/lib/world/galleryPhotoStreaming";
import {restoreGallerySwimPose,type GallerySwimPose} from "@/lib/world/galleryReturn";
import { createWorldPaperGallery } from "./worldPaperGallery";
import { SHRINE_GALLERY, GALLERY_VIEWING, galleryConstrainMove, galleryStepWalk, galleryWalkable, shrineReachable, galleryPhotoSlots, galleryPhotoViewpoint, galleryFocusedViewpoint, galleryFocusedFov, galleryPhotoClearance, type GalleryPhase } from "@/lib/world/hiddenShrineGallery";
import { nearbyUnderwaterTrident } from "@/lib/world/artifacts";
import { createFieldEncounters } from "./fieldEncounters";
import { createHabitats } from "./worldHabitats";
import { createSkimWake } from "./worldSkimWake";
import { createNorthShoreLife } from "./worldNorthShoreLife";
import {createRayPassage} from "./worldRayPassage";
import {createSouthChannelLife} from "./worldSouthChannelLife";
import {createSouthCoastalEcology} from "./worldSouthCoastalEcology";
import {southCoastEntry,SOUTH_ENTRY_SURFACE_Y} from "@/lib/world/southCoastAccess";
import {constrainSouthRockMove,southRockClearance} from "@/lib/world/southChannelCollision";
import { ringSurface, ribbon } from "./worldGeometry";
import { drainagePoints, downstreamPoints, waterfallProfile, waterfallCrownRings } from "@/lib/world/hydrology";
import {diveOrbit,oceanOpacity,SOUTH_PEAK_Z} from "@/lib/world/swimView";
import {advanceSwimDepth,swimStepBlocked} from "@/lib/world/swimDepth";
import { biomeAt, BIOME_COLORS, smooth as biomeSmooth } from "@/lib/world/biomes";
import { backsideLogs,timberTop,timberExit,timberLanding,timberTransfer,stepAirborne, rampSurface, sportClearance, activityLanding, BOULDER_HOLDS, effectiveActivity, FALLEN_LOGS, grindStyleForApproach, groundHeight, nearestGrind, nextHold, onSnow, rampImpulseCrossing, RIDE_RAMPS, stepSwim, stepTravel, terrainContact, type Activity, type AquaticMode, type GrindStyle, type GrindRail, type Travel } from "@/lib/world/activities";
import { LAND_WILDLIFE, LAND_WILDLIFE_COLORS } from "@/lib/world/ecology";
import {stepCritterLocomotion} from "@/lib/world/landWildlifeMotion";
import { SHASTA_CHARACTER } from "@/lib/world/shastaCharacter";
import { FrameSampler, QualityController, PhaseSampler, wildlifePoseDue, type FramePhase } from "@/lib/world/performance";
import {
  SKIM_BOARDS, boardPoint, beachBlend, northShoreZ, skimBeachClearance, nearbySkimBoard,
  idleSkimHeat, pickupSkimBoard, startSkimRide, stepSkimHeat, skimAction,
  skimWaterHeight, skimWaveAt, skimBreakAmountAt, skimBoardContact,
  skimTrickForKey, type SkimHeat, type SkimTrick,
} from "@/lib/world/skimboarding";
import { shastaDetour, initialChaseState, stepChase, gaitBlendForSpeed, smoothAngle, smoothPoint, smoothingAlpha, steerShastaVelocity } from "@/lib/world/shastaMotion";
import {idleFetchRunRoute,stepFetchRunRoute,steerFetchRun} from "@/lib/world/shastaFetchRun";
import {advanceShastaStride,shastaGaitPose,shastaStraightLeg} from "@/lib/world/shastaGait";
import {shastaCameraShot,stepShastaCameraAnchor,type ShastaCameraAnchor} from "@/lib/world/shastaCamera";
import {idleShastaSnowPlay,queueShastaSnowPlay,stepShastaSnowPlay,shastaSnowPose} from "@/lib/world/shastaPersonality";
import {idleDiscGolfFetch,startDiscGolfFetch,stepDiscGolfFetch,discGolfFetchCameraPhase,discGolfHandoffTarget} from "@/lib/world/discGolfFetch";
import * as THREE from "three/src/Three.Core.js";
import worldStyles from "./world.module.css";
import {createMobileJoysticks} from "./worldMobileJoysticks";
import type { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js";
import {
  ARCADE_CAVE,
  arcadeAccessTerrainMask,
  arcadeCaveFloorHeight,
  arcadeInside,
  shastaWaitsAtArcadeEntrance,
  paperCaveFloorHeight,
  paperCaveInside,
  paperCaveHalfWidth,
  paperMuseumRoomIndex,
  PAPER_CAVE,
  caveObstacles,
  caveHalfWidth,
  mountainSurfaceHeight,
  nextCaveLayer,
  supportLayerAtPoint,
  constrainMove,
  distance,
  MEMORY_POINTS,
  WILDLIFE_DISCOVERIES,
  SEA_SURFACE,
  coastlineX,
  eastCoastlineX,
  isWater,
  maxDiveDepth,
  nearestRegion,
  nearbyDiscovery,
  regionLanding,
  REGIONS,
  SECRET,
  SPAWN,
  seaFloorHeight,
  southernChannelFloorHeight,
  terrainHeight,
  waterZone,
  worldFloorHeight,
  WORLD_BOUNDS,
  type CaveLayer,
  type Obstacle,
  type Point,
  type RegionId,
  type WorldCommand,
} from "@/lib/world/model";

type Callbacks = {
  onScooterExit?:()=>void;
  onReady: () => void;
  onError: () => void;
  onAquatic: (mode: AquaticMode) => void;
  onLocation: (r: RegionId, d: string | null) => void;
  onInteract: (d: string) => void;
  onChallenge: (trial:TrialState) => void;
  onBigAir: (flight:BigAirState) => void;
  onDiscGolf:(game:DiscGolfState)=>void;
  onJetSkiMode:(active:boolean)=>void;
  onGalleryPhase:(phase:GalleryPhase)=>void;
  onBunker?:(state:BunkerState|null)=>void;

  onSkim:(heat:SkimHeat)=>void;
  onSkimNearby:(board:number|null)=>void;
};
type State = {
  activity: Activity;
  scooterRequested?:boolean;
  scooterGrindHeld?:boolean;
  scooterTrick?:{serial:number;trick:Trick};
  actionSerial: number;
  challengeSerial: number;
  bigAirSerial: number;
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
  skimCommand:"pickup"|"drop"|"pop"|SkimTrick|"exit"|"restart";
  skimBoardIndex:number;
  waterAction: "dive" | "deeper" | "shallower" | "surface";
  waterActionSerial: number;
  bunkerAction?: {kind:"descend"|"ascend";id:string}|null;
  bunkerActionSerial?: number;
  entered: boolean;
  paused: boolean;
  command: WorldCommand | null;
};
export type BunkerState={id:BunkerId;phase:"down"|"inside"|"up"};
export type WorldRuntime = {
  wildLens: WildLensPort;
  setState: (state: State) => void;
  dispose: () => void;
};
const UP = new THREE.Vector3(0, 1, 0);

/** All art is deterministic procedural geometry; no model, texture, physics, or postprocessing downloads. */
export function createWorld(
  host: HTMLElement,
  callbacks: Callbacks,
  Renderer: typeof WebGLRenderer,
  gameTitles: string[],
  publicationCards: {id:string;title:string;year:number|null;href:string}[],
): WorldRuntime {
  const renderer = new Renderer({
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const dprCeiling = Math.min(window.devicePixelRatio || 1, 1.5);
  let dpr = dprCeiling;
  let adaptiveShadows = true;
  renderer.setPixelRatio(dpr);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute(
    "aria-label",
    "Explore Sid’s world. Use arrows or WASD to move, Shift to sprint, Space for your land activity, V to dive or surface, Q and E for dive depth, drag to look, Enter to discover, and M for the menu.",
  );
  host.appendChild(canvas);
  const mobileJoysticks=createMobileJoysticks(host.parentElement??host);
  canvas.dataset.mobileJoysticks=String(mobileJoysticks.enabled);
  const rideHud=document.createElement("div");
  rideHud.className=worldStyles.rideBoostHud;
  rideHud.setAttribute("aria-label","Land sports target boost");
  rideHud.style.display="none";
  host.appendChild(rideHud);
  const skateHud=document.createElement("div");
  skateHud.setAttribute("aria-label","Skateboarding tricks and line score");
  skateHud.setAttribute("role","status");
  skateHud.style.cssText="display:none;position:absolute;bottom:48px;left:50%;transform:translateX(-50%);z-index:7;pointer-events:none;max-width:94%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:7px 13px;border-radius:10px;background:#12242bd9;color:#eef7f4;border:1px solid #bed9cc70;font:600 12px/1.3 system-ui,sans-serif;text-align:center";
  host.appendChild(skateHud);
  const arcadeTrailHud=document.createElement("div");
  arcadeTrailHud.setAttribute("role","status");
  arcadeTrailHud.setAttribute("aria-label","Arcade Cavern trail guidance");
  arcadeTrailHud.style.cssText="display:none;position:absolute;left:24px;top:91px;max-width:min(350px,calc(100% - 48px));z-index:6;pointer-events:none;padding:8px 13px;border-radius:10px;background:#17252add;color:#f4d29d;border:1px solid #ecb56a8a;box-shadow:0 6px 20px #0d181c55;text-align:center;font:650 11px/1.4 system-ui,sans-serif;letter-spacing:.055em";
  host.appendChild(arcadeTrailHud);
  const shrineHint=document.createElement("div");
  shrineHint.setAttribute("role","status");
  shrineHint.setAttribute("aria-label","Hidden shrine swimming guidance");
  shrineHint.style.cssText=arcadeTrailHud.style.cssText;
  shrineHint.style.top="134px";
  shrineHint.hidden=true;
  host.appendChild(shrineHint);
  // A short teal veil makes the instant, collision-safe gallery teleport feel
  // like resurfacing into the ocean rather than a hard camera cut. It never
  // captures input or causes a separate WebGL render.
  const galleryReturnVeil=document.createElement("div");
  galleryReturnVeil.setAttribute("aria-hidden","true");
  galleryReturnVeil.style.cssText="position:absolute;inset:0;z-index:8;pointer-events:none;opacity:0;background:linear-gradient(165deg,#0b4049f0,#031d28f5);transition:opacity 320ms ease-out";
  host.appendChild(galleryReturnVeil);
  // Darkness at a cliff bunker's mouth: the view fades while stepping in or out.
  const bunkerVeil=document.createElement("div");
  bunkerVeil.setAttribute("aria-hidden","true");
  bunkerVeil.style.cssText="position:absolute;inset:0;z-index:8;pointer-events:none;opacity:0;background:#07090a;transition:opacity 380ms ease-out";
  host.appendChild(bunkerVeil);
  const bunkerReducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  // A brief, non-blocking landing card is more rewarding than a permanent
  // dashboard. The island stays visible while the completed move is named.
  const skateResult=document.createElement("div");
  skateResult.setAttribute("role","status");
  skateResult.setAttribute("aria-live","polite");
  skateResult.setAttribute("aria-label","Completed skateboard trick");
  skateResult.style.cssText="display:none;position:absolute;top:19%;left:50%;transform:translate(-50%,0);opacity:0;z-index:8;pointer-events:none;box-sizing:border-box;max-width:84%;min-width:185px;padding:11px 21px 12px;border:1px solid #e7f5e88f;border-radius:15px;background:linear-gradient(135deg,#132f35e8,#24565ad6);box-shadow:0 8px 26px #021e2844;color:#f8fbf3;text-align:center;backdrop-filter:blur(8px);font-family:system-ui,sans-serif";
  const skateResultName=document.createElement("div");
  skateResultName.style.cssText="font-size:clamp(17px,2.6vw,24px);font-weight:800;letter-spacing:.025em;line-height:1.15";
  const skateResultDetail=document.createElement("div");
  skateResultDetail.style.cssText="font-size:12px;font-weight:650;letter-spacing:.12em;margin-top:5px;color:#d1e6d5";
  skateResult.append(skateResultName,skateResultDetail);host.appendChild(skateResult);
  const skateResultReducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skateTouch=document.createElement("div");
  skateTouch.setAttribute("aria-label","Skateboarding touch tricks");
  skateTouch.style.cssText="display:none;position:absolute;right:14px;bottom:66px;z-index:9;gap:7px";
  host.appendChild(skateTouch);
  const skateTrickButton=document.createElement("button");
  skateTrickButton.type="button";
  skateTrickButton.textContent="✦ TRICK";
  skateTrickButton.setAttribute("aria-label","Do an assisted skate trick");
  skateTrickButton.style.cssText="border:1px solid #d9ebdccc;border-radius:13px;background:#21515ce8;color:#fff;padding:14px 17px;font:750 14px system-ui,sans-serif;box-shadow:0 3px 12px #09273266;touch-action:manipulation";
  skateTrickButton.addEventListener("click",()=>{
    performAction();
    if(state.entered&&!state.paused)canvas.focus({preventScroll:true});
  });
  skateTouch.appendChild(skateTrickButton);
  const rideReticle=document.createElement("div");
  rideReticle.className=worldStyles.rideBoostReticle;
  rideReticle.setAttribute("aria-hidden","true");
  rideReticle.style.display="none";host.appendChild(rideReticle);
  const rideAnnounce=document.createElement("span");
  rideAnnounce.style.cssText="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  rideAnnounce.setAttribute("role","status");rideAnnounce.setAttribute("aria-live","polite");
  host.appendChild(rideAnnounce);
  const jetHud=document.createElement('div');
  jetHud.setAttribute('aria-label','Jet ski race status');
  jetHud.className=worldStyles.jetSkiHud;
  jetHud.style.display="none";
  host.appendChild(jetHud);
  const jetHudReadout=document.createElement("span");jetHud.appendChild(jetHudReadout);
  const jetTurboBar=document.createElement("div");
  jetTurboBar.setAttribute("role","progressbar");
  jetTurboBar.setAttribute("aria-label","Jet ski boost charge");
  jetTurboBar.setAttribute("aria-valuemin","0");
  jetTurboBar.setAttribute("aria-valuemax","100");
  jetTurboBar.style.cssText="display:none;height:5px;background:#ffffff44;border-radius:3px;margin-top:5px;overflow:hidden";
  const jetTurboFill=document.createElement("div");
  jetTurboFill.style.cssText="height:100%;width:100%;background:#91edcb;transition:width .1s linear";
  jetTurboBar.appendChild(jetTurboFill);jetHud.appendChild(jetTurboBar);
  const jetAnnounce=document.createElement('div');
  jetAnnounce.setAttribute('aria-live','polite');
  jetAnnounce.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  host.appendChild(jetAnnounce);
  const jetNotice=document.createElement("div");
  jetNotice.setAttribute("role","status");
  jetNotice.style.cssText="display:none;position:absolute;top:18%;left:50%;transform:translateX(-50%);z-index:8;pointer-events:none;max-width:88%;padding:9px 17px;border-radius:12px;background:#153947b8;border:1px solid #ffffff55;color:white;text-align:center;font:700 18px/1.4 system-ui,sans-serif;text-shadow:0 1px 3px #10252f";
  host.appendChild(jetNotice);
  // Native DOM controls keep touch input separate from the world canvas and
  // never steal pointer drags used by exploration.
  const jetTouchEnabled=window.matchMedia("(pointer: coarse)").matches;
  const jetTouch=document.createElement("div");
  jetTouch.setAttribute("aria-label","Jet ski touch controls");
  jetTouch.className=worldStyles.jetSkiTouchControls;
  jetTouch.style.display="none";
  const jetTouchInput={throttle:0,steer:0,brake:false};
  const makeJetButton=(label:string)=>{
    const button=document.createElement("button");
    button.type="button";button.textContent=label;
    button.className=worldStyles.jetSkiTouchButton;
    jetTouch.appendChild(button);return button;
  };
  const jetBoardButton=makeJetButton("Ride");
  const jetLeftButton=makeJetButton("←");
  const jetThrottleButton=makeJetButton("Throttle");
  const jetBrakeButton=makeJetButton("Reverse / Brake");
  const jetBoostButton=makeJetButton("BOOST");
  const jetBoostState={active:false};
  const jetRightButton=makeJetButton("→");
  const jetDockButton=makeJetButton("Dock");
  const jetRetryButton=makeJetButton("Retry");
  const driveButtons=[jetLeftButton,jetThrottleButton,jetBrakeButton,
    jetBoostButton,jetRightButton,jetDockButton,jetRetryButton];
  for(const [i,button] of [jetLeftButton,jetThrottleButton,jetRightButton,
    jetBrakeButton,jetBoostButton,jetDockButton,jetRetryButton].entries()){
    button.style.order=String(i+1);
  }
  const holdJetButton=(button:HTMLButtonElement,press:()=>void,release:()=>void)=>{
    button.addEventListener("pointerdown",e=>{
      e.preventDefault();e.stopPropagation();press();
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener("pointerup",release);
    button.addEventListener("pointercancel",release);
    button.addEventListener("lostpointercapture",release);
    // Space/Enter must behave as hold controls for keyboard and switch users.
    button.addEventListener("keydown",e=>{
      if((e.key===" "||e.key==="Enter")&&!e.repeat){
        e.preventDefault();press();
      }
    });
    button.addEventListener("keyup",e=>{
      if(e.key===" "||e.key==="Enter"){e.preventDefault();release();}
    });
    button.addEventListener("blur",release);
  };
  holdJetButton(jetLeftButton,()=>{jetTouchInput.steer=-1;},()=>{jetTouchInput.steer=0;});
  holdJetButton(jetRightButton,()=>{jetTouchInput.steer=1;},()=>{jetTouchInput.steer=0;});
  holdJetButton(jetThrottleButton,()=>{jetTouchInput.throttle=1;},()=>{jetTouchInput.throttle=0;});
  holdJetButton(jetBoostButton,()=>{jetBoostState.active=true;},()=>{jetBoostState.active=false;});
  holdJetButton(jetBrakeButton,()=>{jetTouchInput.throttle=-1;jetTouchInput.brake=true;},
    ()=>{jetTouchInput.throttle=0;jetTouchInput.brake=false;});
  jetBoardButton.addEventListener("click",()=>openJetChooser());
  jetDockButton.addEventListener("click",()=>stopJetSki());
  jetRetryButton.addEventListener("click",()=>restartJetSki());
  host.appendChild(jetTouch);
  const jetChooser=document.createElement("div");
  jetChooser.setAttribute("role","dialog");
  jetChooser.setAttribute("aria-modal","true");
  jetChooser.setAttribute("aria-label","Choose a jet ski");
  jetChooser.className=worldStyles.jetSkiChooser;
  jetChooser.hidden=true;
  const jetChooserTitle=document.createElement("h2");
  jetChooserTitle.textContent="Choose your ride";
  jetChooserTitle.className=worldStyles.jetSkiChooserTitle;
  jetChooser.appendChild(jetChooserTitle);
  const jetChooserHint=document.createElement("p");
  jetChooserHint.textContent="Choose the experience you want on the water.";
  jetChooserHint.className=worldStyles.jetSkiChooserHint;
  jetChooser.appendChild(jetChooserHint);
  const jetChoicesGrid=document.createElement("div");
  jetChoicesGrid.className=worldStyles.jetSkiChoiceGrid;
  jetChooser.appendChild(jetChoicesGrid);
  const jetChoiceButtons:[HTMLButtonElement,string][]=[];
  for(const [label,detail,id] of [
    ["Touring","Relaxed speed · easy turning","touring"],
    ["Sport","Balanced acceleration and handling","sport"],
    ["Race","Highest speed · sharper challenge","race"],
    ["Free ride","Explore the coastline without a race","free"],
  ]){
    const button=document.createElement("button");
    button.type="button";
    button.dataset.kind=id;
    button.className=worldStyles.jetSkiChoice;
    const headline=document.createElement("strong");
    headline.textContent=label;
    const hint=document.createElement("small");
    hint.textContent=detail;
    button.append(headline,hint);
    button.addEventListener("click",()=>chooseJetSki(id));
    jetChoicesGrid.appendChild(button);
    jetChoiceButtons.push([button,id]);
  }
  const cancelJetChooserButton=document.createElement("button");
  cancelJetChooserButton.type="button";cancelJetChooserButton.textContent="Stay on pier";
  cancelJetChooserButton.className=worldStyles.jetSkiChooserCancel;
  cancelJetChooserButton.addEventListener("click",()=>closeJetChooser());
  jetChooser.appendChild(cancelJetChooserButton);
  jetChooser.addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();closeJetChooser();}
    if(event.key==="Tab"){
      const buttons=[...jetChoiceButtons.map(pair=>pair[0]),cancelJetChooserButton];
      const index=buttons.indexOf(document.activeElement as HTMLButtonElement);
      if(index===buttons.length-1&&!event.shiftKey){event.preventDefault();buttons[0].focus();}
      else if(index===0&&event.shiftKey){event.preventDefault();buttons.at(-1)?.focus();}
    }
  });
  host.appendChild(jetChooser);
  const scene = new THREE.Scene();
  // A world-space elastic guide follows the same facing and pull as the shot.
  const slingPositions=new Float32Array(9);
  const slingGeometry=new THREE.BufferGeometry();
  slingGeometry.setAttribute("position",new THREE.BufferAttribute(slingPositions,3));
  const slingMaterial=new THREE.LineBasicMaterial({color:0xffdea0,transparent:true,opacity:.9});
  const slingGuide=new THREE.Line(slingGeometry,slingMaterial);
  slingGuide.frustumCulled=false;slingGuide.visible=false;scene.add(slingGuide);
  scene.background = new THREE.Color("#67b7ef");
  scene.fog = new THREE.Fog("#c4e2f1", 85, 270);
  const camera = new THREE.PerspectiveCamera(47, 1, 0.15, 360);
  camera.position.set(42, 36, 86);
  const look = new THREE.Vector3(-12, 6, -12);
  camera.lookAt(look);
  scene.add(new THREE.HemisphereLight("#d9edff", "#a48c64", 2.0));
  const sun = new THREE.DirectionalLight("#fff0cf", 2.8);
  sun.position.set(-40, 65, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -50,
    right: 50,
    top: 50,
    bottom: -50,
    near: 1,
    far: 160,
  });
  sun.shadow.normalBias = 0.1;
  sun.shadow.bias = -0.0003;
  scene.add(sun);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const geo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.add(g);
    return g;
  };
  const mat = (
    color: string,
    extra: THREE.MeshStandardMaterialParameters = {},
  ) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: 1,
      flatShading: true,
      ...extra,
    });
    materials.add(m);
    return m;
  };
  const trunkMat = mat("#975334");
  const leafMat = mat("#ffffff");
  const rockMat = mat("#b4b6a4");
  const neuralMat = mat("#549889", {
    emissive: "#296759",
    emissiveIntensity: 0.5,
  });
  const lightMat = mat("#e5d7a1", {
    emissive: "#e0c583",
    emissiveIntensity: 0.35,
  });
  const cone = geo(new THREE.ConeGeometry(1, 1, 7));
  const cylinder = geo(new THREE.CylinderGeometry(0.62, 1, 1, 7));
  const rockGeo = geo(new THREE.IcosahedronGeometry(1, 0));
  const boxGeo = geo(new THREE.BoxGeometry(1, 1, 1));
  let seed = 219;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const dummy = new THREE.Object3D();
  type Instance = {
    x: number;
    y: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    ry?: number;
    q?: THREE.Quaternion;
    color?: string;
  };
  function instances(
    g: THREE.BufferGeometry,
    m: THREE.Material,
    points: Instance[],
    shadow = true,
    parent: THREE.Object3D = scene,
  ) {
    const mesh = new THREE.InstancedMesh(g, m, points.length);
    points.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.rotation.set(0, p.ry ?? 0, 0);
      if (p.q) dummy.quaternion.copy(p.q);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (p.color) mesh.setColorAt(i, new THREE.Color(p.color));
    });
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    mesh.computeBoundingSphere();
    parent.add(mesh);
    return mesh;
  }
  function segment(
    a: THREE.Vector3,
    b: THREE.Vector3,
    radius: number,
  ): Instance {
    const mid = a.clone().add(b).multiplyScalar(0.5),
      direction = b.clone().sub(a);
    return {
      x: mid.x,
      y: mid.y,
      z: mid.z,
      sx: radius,
      sy: direction.length(),
      sz: radius,
      q: new THREE.Quaternion().setFromUnitVectors(UP, direction.normalize()),
    };
  }
  function mesh(
    g: THREE.BufferGeometry,
    m: THREE.Material,
    p: number[],
    s: number[],
    parent: THREE.Object3D = scene,
  ) {
    const object = new THREE.Mesh(g, m);
    object.position.set(p[0], p[1], p[2]);
    object.scale.set(s[0], s[1], s[2]);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  // One continuous finite surface covers land, shoreline and the underwater shelf.
  const terrainWidth = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
  const terrainDepth = WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ;
  const terrain = geo(new THREE.PlaneGeometry(terrainWidth, terrainDepth, 142, 132));
  terrain.rotateX(-Math.PI / 2);
  terrain.translate(
    (WORLD_BOUNDS.minX + WORLD_BOUNDS.maxX) / 2,
    0,
    (WORLD_BOUNDS.minZ + WORLD_BOUNDS.maxZ) / 2,
  );
  const originalCount=terrain.attributes.position.count;
  const refined=refineRideTerrain(terrain.attributes.position.array,terrain.getIndex()!.array);
  const pos=new THREE.Float32BufferAttribute(refined.xyz,3);
  terrain.setAttribute("position",pos);
  terrain.setIndex(refined.indices);
  terrain.deleteAttribute("normal");
  terrain.deleteAttribute("uv");
  const colors: number[] = [];
  const naturalColors: number[] = [];
  const snowColor = new THREE.Color(), natural = new THREE.Color();
  const palette = (Object.keys(BIOME_COLORS) as (keyof typeof BIOME_COLORS)[])
    .map(id=>({id,color:new THREE.Color(BIOME_COLORS[id])}));
  const pigment = new THREE.Color(), rock = new THREE.Color();
  const granite = new THREE.Color("#a79c7c"), talus = new THREE.Color("#8a8468");
  const pathTone = new THREE.Color("#b6a684"), sandTone = new THREE.Color("#e6c797");
  const treadTone = new THREE.Color("#9c7951"), caveTone = new THREE.Color("#626766");
  function tintTerrain(tone:THREE.Color,amount:number){
    snowColor.lerp(tone,amount);
    natural.lerp(tone,amount);
  }
  function terrainBases(x:number,z:number){
    const biome = biomeAt({x,z});
    // Mix both bases before applying paths. Subtracting undiluted snow
    // after tinting used to leave dark channels on high-elevation trails.
    snowColor.setRGB(0,0,0);
    natural.setRGB(0,0,0);
    for(const {id,color} of palette){
      const weight=biome.weights[id];
      if(!weight) continue;
      pigment.copy(color).multiplyScalar(weight);
      snowColor.add(pigment);
      natural.add(id==="alpine"
        ? rock.copy(granite).lerp(talus,biome.substrate.rock).multiplyScalar(weight)
        : pigment);
    }
    return biome;
  }
  function lineDistance(x: number, z: number, a: Point, b: Point) {
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const t = THREE.MathUtils.clamp(
      ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz),
      0,
      1,
    );
    return Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    const wet = isWater({ x, z });
    const y = rideTerrainHeight(x,z);
    pos.setY(i, y);
    const trail = Math.min(
      ...REGIONS.slice(1).map((r) =>
        lineDistance(x, z, REGIONS[0].point, r.point),
      ),
    );
    const biome=terrainBases(x,z);
    if(!wet){
      const path=Math.max(1-biomeSmooth(.8,2.4,trail),
        1-biomeSmooth(3,5,distance({x,z},REGIONS[0].point)));
      tintTerrain(pathTone,.5*path*(1-biome.weights.alpine)*(1-biome.substrate.rock));
    }
    const beach=beachBlend(x,z);
    if(beach>0)tintTerrain(sandTone,beach*.94);
    if(!wet)tintTerrain(treadTone,desertTrackTreadBlend({x,z})*.82);
    const approach=arcadeAccessTerrainMask(x,z);
    if(approach>0)tintTerrain(caveTone,Math.min(.62,approach*.62));
    // Keep the random sequence for trees and wildlife independent of refinement.
    const shade=i<originalCount?1+(random()-.5)*(.12-.09*biome.weights.alpine):1;
    snowColor.multiplyScalar(shade);
    natural.multiplyScalar(shade);
    colors.push(snowColor.r,snowColor.g,snowColor.b);
    naturalColors.push(natural.r, natural.g, natural.b);
  }
  terrain.setAttribute("color", new THREE.Float32BufferAttribute(naturalColors, 3));
  const terrainColorAttr = terrain.getAttribute("color") as THREE.BufferAttribute;
  const terrainSnowColors = new Float32Array(colors);
  const terrainNaturalColors = new Float32Array(naturalColors);
  let terrainSnowBlend = 0;
  // A real seabed aperture sits beneath the wooden shrine. Remove only the
  // intersecting indexed triangles; elsewhere the original sea floor is intact.
  const seabedIndices=terrain.getIndex();
  if(seabedIndices){
    const keep:number[]=[];
    const opening=SHRINE_GALLERY.entrance;
    for(let i=0;i<seabedIndices.count;i+=3){
      const a=seabedIndices.getX(i),b=seabedIndices.getX(i+1),c=seabedIndices.getX(i+2);
      const cx=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3;
      const cz=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;
      if(Math.hypot(cx-opening.x,cz-opening.z)>1.65)keep.push(a,b,c);
    }
    terrain.setIndex(keep);
  }
  terrain.computeVertexNormals();
  const ground = mesh(
    terrain,
    mat("#ffffff", { vertexColors: true, flatShading: false, roughness: 0.92 }),
    [0, 0, 0],
    [1, 1, 1],
  );
  ground.castShadow = false;
  // Soft north/south shoreline aprons join the finite island terrain to the
  // existing ocean plane. The outside racing channel starts beyond these
  // slopes; no exploration bounds, caves or ecology rules are expanded.
  for(const side of [-1,1]){
    const edgeZ=side>0?WORLD_BOUNDS.maxZ:WORLD_BOUNDS.minZ;
    // The southern sea floor extends all the way to the -166 swim boundary,
    // across the island width. The northern shore retains its old budget.
    const depth=side<0?70:20;
    const apron=geo(new THREE.PlaneGeometry(
      side<0?terrainWidth:102,depth,side<0?128:64,side<0?70:18));
    apron.rotateX(-Math.PI/2);
    apron.translate(side<0?(WORLD_BOUNDS.minX+WORLD_BOUNDS.maxX)/2:12,
      0,edgeZ+side*depth/2);
    const vertices=apron.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i),z=vertices.getZ(i);
      const u=THREE.MathUtils.clamp(side*(z-edgeZ)/depth,0,1);
      const blend=u*u*(3-2*u);
      const shoreY=worldFloorHeight(x,edgeZ);
      const seabed=SEA_SURFACE-3.7+Math.sin(x*.12)*.2;
      vertices.setY(i,side<0?southernChannelFloorHeight(x,z):
       shoreY*(1-blend)+seabed*blend);
    }
    apron.computeVertexNormals();
    const cap=mesh(apron,mat("#7b8272",{roughness:.98}),
      [0,0,0],[1,1,1]);
    cap.castShadow=false;
    if(side<0)cap.name="southern-swimmable-seabed";
  }

  // Fine-grained shore skin masks the ~1m polygonal edge of the island grid.
  // This inherits the SAME navigation and marine-floor heights.
  const shorePositions:number[]=[],shoreColors:number[]=[],shoreIndices:number[]=[];
  const shoreXDiv=100,shoreZDiv=28,beachSand=new THREE.Color("#e7cfa6"),
    wetTone=new THREE.Color("#b8b4a1");
  for(let j=0;j<=shoreZDiv;j++)for(let i=0;i<=shoreXDiv;i++){
    const x=-31+62*i/shoreXDiv,offshore=-11+23*j/shoreZDiv;
    const z=northShoreZ(x)+offshore;
    shorePositions.push(x,worldFloorHeight(x,z)+.027,z);
    const biome=biomeAt({x,z}),color=new THREE.Color("#000000");
    for(const [id,weight] of Object.entries(biome.weights))
      color.add(new THREE.Color(BIOME_COLORS[id as keyof typeof BIOME_COLORS]).multiplyScalar(weight));
    const sideFade=THREE.MathUtils.smoothstep(31-Math.abs(x),0,6);
    const edgeFade=Math.min(THREE.MathUtils.smoothstep(offshore+11,0,3),
      THREE.MathUtils.smoothstep(12-offshore,0,5));
    const sand=beachSand.clone().lerp(wetTone,
      THREE.MathUtils.smoothstep(offshore,-3,5)*.33);
    color.lerp(sand,sideFade*edgeFade*Math.min(1,beachBlend(x,z)));
    shoreColors.push(color.r,color.g,color.b);
    if(i<shoreXDiv&&j<shoreZDiv){
      const a=j*(shoreXDiv+1)+i,b=a+shoreXDiv+1;
      shoreIndices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const shoreGroundGeometry=geo(new THREE.BufferGeometry());
  shoreGroundGeometry.setAttribute("position",new THREE.Float32BufferAttribute(shorePositions,3));
  shoreGroundGeometry.setAttribute("color",new THREE.Float32BufferAttribute(shoreColors,3));
  shoreGroundGeometry.setIndex(shoreIndices);shoreGroundGeometry.computeVertexNormals();
  const shoreGround=mesh(shoreGroundGeometry,
    mat("#ffffff",{vertexColors:true,roughness:.94,side:THREE.DoubleSide}),
    [0,0,0],[1,1,1]);
  shoreGround.castShadow=false;shoreGround.receiveShadow=true;
  // Ocean and a few quiet, moving tide lines.
  const waterMaterial = mat("#218ba8", {
    roughness: 0.38,
    metalness: 0.12,
    transparent: true,
    opacity: 0.76,
    side: THREE.DoubleSide,
  });
  const water = mesh(
    geo(new THREE.PlaneGeometry(540, 420, 96, 72)),
    waterMaterial,
    [-80, SEA_SURFACE, -90],
    [1, 1, 1],
  );
  water.rotation.x = -Math.PI / 2;
  water.castShadow = false;
  const oceanPositions=water.geometry.attributes.position;
  // This plane never translates in X/Z. Cache its water/land mask once and
  // reuse one point object for wave sampling: the denser surface must not
  // allocate thousands of transient objects or recheck coastlines each tick.
  const oceanWet=new Uint8Array(oceanPositions.count);
  const oceanPoint={x:0,z:0};
  for(let i=0;i<oceanPositions.count;i++){
    oceanPoint.x=water.position.x+oceanPositions.getX(i);
    oceanPoint.z=water.position.z-oceanPositions.getY(i);
    oceanWet[i]=jetSkiNavigableWater(oceanPoint)||isWater(oceanPoint)?1:0;
  }
  let oceanWaveLast=-Infinity,oceanWaveActive=false;
  function updateRaceOceanWaves(time:number,racing:boolean){
    if(racing&&time-oceanWaveLast<.065)return;
    if(!racing&&!oceanWaveActive)return;
    oceanWaveLast=time;oceanWaveActive=racing;
    // Ocean PlaneGeometry is rotated -90deg about X; local +Z is world Y.
    // Race visuals sample the same world-space field as the watercraft hull.
    for(let i=0;i<oceanPositions.count;i++){
      oceanPoint.x=water.position.x+oceanPositions.getX(i);
      oceanPoint.z=water.position.z-oceanPositions.getY(i);
      oceanPositions.setZ(i,racing&&oceanWet[i]?
        jetSkiWaterSample(oceanPoint,time).height:0);
    }
    oceanPositions.needsUpdate=true;
    water.geometry.computeVertexNormals();
  }
  const waves: Instance[] = [];
  for (let i = 0; i < 100; i++)
    waves.push({
      x: -40 - random() * 130,
      y: -1.34,
      z: -110 + random() * 170,
      sx: 1 + random() * 6,
      sy: 0.018,
      sz: 0.1 + random() * 0.1,
    });
  const tides = instances(boxGeo, mat("#a4ccca"), waves, false);

  // A single instanced foam ribbon follows the same mathematical coastline used
  // by movement and swimming transitions, so the visible shore and gameplay shore
  // cannot drift apart.
  const shoreFoamPieces: Instance[] = [];
  for (let z = WORLD_BOUNDS.minZ + 8; z <= WORLD_BOUNDS.maxZ - 3; z += 2.4) {
    for (const side of ["west", "east"] as const) {
      const coast = side === "west" ? coastlineX : eastCoastlineX;
      const x = coast(z) + (side === "west" ? -0.42 : 0.42);
      const tangentX = coast(z + 0.7) - coast(z - 0.7);
      shoreFoamPieces.push({
        x,
        y: SEA_SURFACE + 0.035,
        z,
        sx: 0.16,
        sy: 0.025,
        sz: 1.35,
        ry: Math.atan2(tangentX, 1.4),
      });
    }
  }
  const shoreFoamMat = mat("#d9f1ee", {
    transparent: true,
    opacity: 0.62,
    emissive: "#8ebfbd",
    emissiveIntensity: 0.08,
  });
  const shoreFoam = instances(boxGeo, shoreFoamMat, shoreFoamPieces, false);
  // A continuous shoreline replaces the dashed cuboids previously seen from
  // the north-shore camera. Adjacent translucent wet sand grades into the
  // baked terrain color, without changing walking or swimming boundaries.
  function northBand(inside:number,outside:number,wetSand:boolean,material:THREE.Material){
    const geom=geo(new THREE.BufferGeometry()),points:number[]=[],faces:number[]=[];
    const divisions=96;
    for(let i=0;i<=divisions;i++){
      const x=-29+58*i/divisions,shore=northShoreZ(x);
      for(const offset of [inside,outside]){
        const z=shore+offset;
        const y=wetSand?terrainHeight(x,z)+.045:SEA_SURFACE+.09;
        points.push(x,y,z);
      }
      if(i<divisions){
        const a=i*2;faces.push(a,a+1,a+2,a+1,a+3,a+2);
      }
    }
    geom.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
    geom.setIndex(faces);geom.computeVertexNormals();
    const obj=mesh(geom,material,[0,0,0],[1,1,1]);
    obj.castShadow=false;obj.receiveShadow=false;
    return obj;
  }
  const northWetSand=northBand(-3.6,-.85,true,mat("#7dada5",{
    transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide,
  }));
  const northFoamSeam=northBand(.09,.37,false,mat("#f6f8e9",{
    transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide,
  }));
  const skimSurf=createWorldSkimSurf(scene,SEA_SURFACE,p=>worldFloorHeight(p.x,p.z));
  const skimWake=createSkimWake(scene);
  const shoreLife=createNorthShoreLife(scene);
  // Clear near-shore water by reducing opacity of the existing ocean surface
  // locally in the view (the far ocean keeps its original treatment).
  // Sand remains visible because the floor is the real sculpted terrain mesh.

  const skimShape=new THREE.Shape();
  skimShape.moveTo(0,-.97);
  skimShape.bezierCurveTo(-.48,-.85,-.57,-.25,-.51,.1);
  skimShape.bezierCurveTo(-.44,.7,-.21,.95,0,.99);
  skimShape.bezierCurveTo(.21,.95,.44,.7,.51,.1);
  skimShape.bezierCurveTo(.57,-.25,.48,-.85,0,-.97);
  const skimDeckGeometry=geo(new THREE.ExtrudeGeometry(skimShape,{
    depth:.06,steps:1,bevelEnabled:true,bevelThickness:.018,bevelSize:.024,bevelSegments:1,curveSegments:9,
  }));
  const skimDeckMaterials=SKIM_BOARDS.map(b=>mat(b.color,{roughness:.67}));
  const skimDarkMaterial=mat("#25272b",{roughness:.89,side:THREE.DoubleSide});
  // Clip the actual tapered board outline for the dark lower half. A simple
  // black rectangle obscured the rail profile and looked glued to the sand.
  const deckOutline=skimShape.getPoints(46);
  const cutoff=-.12;
  const darkOutline:THREE.Vector2[]=[];
  for(let i=0;i<deckOutline.length;i++){
    const a=deckOutline[i],b=deckOutline[(i+1)%deckOutline.length];
    if(a.y<=cutoff)darkOutline.push(a);
    if((a.y<=cutoff)!==(b.y<=cutoff)){
      const t=(cutoff-a.y)/(b.y-a.y);
      darkOutline.push(new THREE.Vector2(a.x+(b.x-a.x)*t,cutoff));
    }
  }
  const darkShape=new THREE.Shape();
  darkOutline.forEach((p,i)=>i===0?darkShape.moveTo(p.x,p.y):
    darkShape.lineTo(p.x,p.y));
  darkShape.closePath();
  const skimTailGeometry=geo(new THREE.ShapeGeometry(darkShape));
  const skimTails:THREE.Mesh[]=[];
  const skimProps=SKIM_BOARDS.map((_,index)=>{
    const p=boardPoint(index),y=terrainHeight(p.x,p.z)+.9;
    const prop=mesh(skimDeckGeometry,skimDeckMaterials[index],[p.x,y,p.z],[1,1,1]);
    prop.rotation.z=(index-1)*.065;
    prop.rotation.y=(index-1)*.16;
    prop.userData.skimBoardIndex=index;
    if(index!==1){
      const front=mesh(skimTailGeometry,skimDarkMaterial,[0,0,.105],[1,1,1],prop);
      front.castShadow=false;
      const back=mesh(skimTailGeometry,skimDarkMaterial,[0,0,-.045],[1,1,1],prop);
      back.castShadow=false;
      skimTails[index]=front;
      // The dark reverse panel stays parented to the planted deck, so it
      // disappears together with the selected board during pickup.
    }
    return prop;
  });

  // Far granite silhouettes echo the playable ridge without competing with it.
  const peaks: Instance[] = [],
    snow: Instance[] = [];
  for (let i = 0; i < 15; i++) {
    const x = -58 + i * 11,
      z = SOUTH_PEAK_Z - random() * 24,
      h = 28 + random() * 38;
    peaks.push({
      x,
      y: h / 2 - 4,
      z,
      sx: 18 + random() * 12,
      sy: h,
      sz: 18 + random() * 9,
      ry: i * 0.8,
    });
    snow.push({
      x,
      y: h - 4 - h * 0.17 + 0.1,
      z,
      sx: peaks[i].sx * 0.348,
      sy: h * 0.345,
      sz: peaks[i].sz * 0.348,
      ry: i * 0.8,
    });
  }
  instances(cone, mat("#738e90"), peaks, false);
  instances(cone, mat("#e2e7d6"), snow, false);
  const boulders: Instance[] = [];
  for (let i = 0; i < 95; i++) {
    const x = -34 + random() * 75,
      z = -43 + random() * 79;
    if (
      sportClearance({x,z}) || skimBeachClearance({x,z}) ||
      discGolfOpeningClearance({x,z},3) || discGolfCourseClearance({x,z},2.7) ||
      BOULDER_HOLDS.some(h => distance(h, { x, z }) < 5) ||
      REGIONS.some((r) => distance(r.point, { x, z }) < 7) ||
      MEMORY_POINTS.some((m) => distance(m.point, { x, z }) < 4)
    )
      continue;
    const s = 0.3 + random() * 2.2;
    boulders.push({
      x,
      y: terrainHeight(x, z) + s * 0.3,
      z,
      sx: s,
      sy: s * 0.7,
      sz: s * 1.2,
      ry: random() * 6,
    });
  }
  // Authored climbable ledges use the same footprint and top height as navigation.
  const climbRocks: THREE.Mesh[] = [];
  const ledgeGeometry = geo(new THREE.CylinderGeometry(1, 1.15, 1, 8));
  const climbMarkerParts:Instance[]=[];
  const desertLedgeMat = mat("#c4b299");
  for (const hold of BOULDER_HOLDS) {
    const y = terrainHeight(hold.x, hold.z);
    climbRocks.push(mesh(ledgeGeometry, biomeAt(hold).weights.desert > 0.4 ? desertLedgeMat : rockMat, [hold.x, y + hold.height / 2, hold.z], [hold.radius, hold.height, hold.radius]));
    climbMarkerParts.push({x:hold.x,y:y+hold.height+.03,z:hold.z,sx:.35,sy:.04,sz:.35});
  }
  instances(boxGeo,mat("#e7b574"),climbMarkerParts).name="climbing-hold-markers";
  // Decorative boulders are low enough to step over; tree trunks have collision.
  instances(rockGeo, rockMat, boulders);
  const trunks: Instance[] = [],
    branches: Instance[] = [],
    crowns: Instance[] = [],
    roots: Instance[] = [];
  const obstacles: Obstacle[] = [];
  // World-coordinate ellipsoids, derived from actual rendered tree parts.
  // Unlike the trunk-only 2D collision list, these describe leaf crowns.
  const cameraCanopies:CameraVolume[]=[];
  const trees = [
    { x: -10, z: 6, h: 24, r: 1.4 },
    // Keep the large grove tree away from the new western scrub return.
    { x: 3, z: 1, h: 27, r: 1.5 },
    { x: -5, z: -7, h: 29, r: 1.7 },
    { x: 17, z: 15, h: 20, r: 1.1 },
    { x: -13, z: 23, h: 21, r: 1.2 },
    // These boundary specimens use EXACTLY the same trunk/roots, canopy
    // culling and actual collision obstacles as the rest of the island.
    ...SKATE_GROVE_FRAME_TREES.filter(tree=>!isWater(tree)&&
      !discGolfOpeningClearance(tree,2)&&!discGolfCourseClearance(tree,2)),
  ];
  for (let i = 0; i < 27; i++) {
    const x = -25 + random() * 71,
      z = -40 + random() * 80;
    if (
      sportClearance({x,z}) || skimBeachClearance({x,z}) || discGolfOpeningClearance({x,z},2) ||
      discGolfCourseClearance({x,z},2) ||
      biomeAt({x,z}).weights.redwood < .25 ||
      x < -17 || z < -15 ||
      BOULDER_HOLDS.some(h => distance(h, { x, z }) < 6) ||
      REGIONS.some((r) => distance(r.point, { x, z }) < 9) ||
      (x > 35 && x < 54 && z > -12 && z < 22) ||
      distance({ x, z }, SPAWN) < 8 ||
      distance({ x, z }, SECRET) < 5
    )
      continue;
    trees.push({ x, z, h: 10 + random() * 13, r: 0.55 + random() * 0.5 });
  }
  trees.forEach(({ x, z, h, r }, index) => {
    const y = terrainHeight(x, z);
    obstacles.push({ x, z, radius: r, topY:y+h*1.05 });
    cameraCanopies.push({x,y:y+h*.45,z,rx:r+.3,ry:h*.45,rz:r+.3});
    trunks.push({
      x,
      y: y + h * 0.45,
      z,
      sx: r,
      sy: h * 0.9,
      sz: r,
      ry: random() * 6,
    });
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 0.4 + index;
      const end = new THREE.Vector3(
        x + Math.cos(a) * r * 3,
        terrainHeight(x + Math.cos(a) * r * 3, z + Math.sin(a) * r * 3) + 0.08,
        z + Math.sin(a) * r * 3,
      );
      roots.push(segment(new THREE.Vector3(x, y + 0.65, z), end, r * 0.3));
    }
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4 + index,
        height = h * (0.51 + j * 0.05);
      const reach = r * (3.3 - j * 0.22);
      const end = new THREE.Vector3(
        x + Math.cos(a) * reach,
        y + height + 1.1,
        z + Math.sin(a) * reach,
      );
      branches.push(
        segment(new THREE.Vector3(x, y + height, z), end, r * 0.19),
      );
      crowns.push({
        x: end.x,
        y: end.y + 1.4,
        z: end.z,
        sx: reach * 0.8,
        sy: h * 0.12,
        sz: reach * 0.75,
        ry: a,
        color: index % 3 ? "#50806b" : "#668968",
      });
    }
    crowns.push({
      x,
      y: y + h * 0.91,
      z,
      sx: r * 1.7,
      sy: h * 0.15,
      sz: r * 1.8,
      color: "#5e846e",
    });
  });
  for(const leaf of crowns)cameraCanopies.push({
    x:leaf.x,y:leaf.y,z:leaf.z,
    rx:leaf.sx+0.35,ry:leaf.sy*.58+0.25,rz:leaf.sz+0.35,
  });
  instances(cylinder, trunkMat, [...trunks, ...branches, ...roots]);
  instances(cone, leafMat, crowns);

  // A denser alpine tree run leaves readable lanes between collidable trunks.
  const skiTrunks: Instance[] = [], skiCrowns: Instance[] = [];
  for (let i = 0; i < 68; i++) {
    const x = -25 + random() * 62;
    const z = -84 + random() * 49;
    const laneCenter = 7 + Math.sin((z + 60) * 0.13) * 7;
    const inArcadeCaveCorridor =
      Math.abs(x - ARCADE_CAVE.entrance.x) <
        caveHalfWidth(z) + 3.6 &&
      z > ARCADE_CAVE.entrance.z - 8 &&
      z < ARCADE_CAVE.wall.z + 4;
    if (
      sportClearance({x,z}) ||
      discGolfOpeningClearance({x,z},2) ||
      discGolfCourseClearance({x,z},2) ||
      Math.abs(x - laneCenter) < 3.4 ||
      distance({ x, z }, REGIONS[1].point) < 7 ||
      RIDE_RAMPS.some(r => distance({ x, z }, r.point) < 5) ||
      inArcadeCaveCorridor
    ) continue;
    const y = terrainHeight(x, z);
    if (y < 7.5) continue;
    const h = 8 + random() * 8;
    const r = 0.38 + random() * 0.25;
    obstacles.push({ x, z, radius: r + 0.08, topY:y+h*1.1 });
    cameraCanopies.push({x,y:y+h*.44,z,rx:r+.2,ry:h*.44,rz:r+.2});
    skiTrunks.push({ x, y: y + h * 0.44, z, sx: r, sy: h * 0.88, sz: r });
    for (let layer = 0; layer < 3; layer++) {
      const width = 2.3 - layer * 0.45;
      skiCrowns.push({
        x,
        y: y + h * (0.52 + layer * 0.15),
        z,
        sx: width,
        sy: h * 0.3,
        sz: width,
        ry: i * 0.7 + layer,
        color: layer === 2 ? "#4e6f63" : "#405f55",
      });
    }
  }
  for(const leaf of skiCrowns)cameraCanopies.push({
    x:leaf.x,y:leaf.y,z:leaf.z,
    rx:leaf.sx+.3,ry:leaf.sy*.58+.3,rz:leaf.sz+.3,
  });
  instances(cylinder, mat("#6f4936"), skiTrunks);
  instances(cone, leafMat, skiCrowns);

  // Fallen redwoods double as visible obstacles to jump and deterministic grind rails.
  const fallenLogVisuals: Instance[] = [];
  const rideableTimbers: Instance[] = [];
  for (const log of FALLEN_LOGS) {
    const a = new THREE.Vector3(log.a.x, terrainHeight(log.a.x, log.a.z) + log.lift, log.a.z);
    const b = new THREE.Vector3(log.b.x, terrainHeight(log.b.x, log.b.z) + log.lift, log.b.z);
    if(backsideLogs.some(item=>item.id===log.id)){
      a.y=timberTop(log,0)-log.radius;
      b.y=timberTop(log,1)-log.radius;
      rideableTimbers.push(segment(a, b, log.radius));
      // Two sleepers bed the raised end into the descending snow.
      for(const t of [.62,.88]){
        const seat=a.clone().lerp(b,t);
        seat.y-=log.radius;
        const across=new THREE.Vector3(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(log.radius*1.8);
        fallenLogVisuals.push(segment(seat.clone().sub(across),seat.clone().add(across),log.radius*.64));
      }
    } else {
      fallenLogVisuals.push(segment(a, b, log.radius));
    }
  }
  instances(cylinder, mat("#744530"), fallenLogVisuals);

  // Retain a full-width crest through the landing zone. Subtle bands along
  // the grain give the worn upper bark a different finish from the sides.
  const timberGeometry = geo(new THREE.CylinderGeometry(1, 1, 1, 14));
  const normals = timberGeometry.getAttribute("normal");
  const barkColors: number[] = [];
  const bark = new THREE.Color();
  for (let i = 0; i < normals.count; i++) {
    const endGrain = Math.abs(normals.getY(i)) > .9;
    bark.set(endGrain ? "#b28a65" : "#79533e");
    if (!endGrain) bark.multiplyScalar(.94 + .13 * Math.cos(5 * Math.atan2(normals.getX(i), normals.getZ(i))));
    barkColors.push(bark.r, bark.g, bark.b);
  }
  timberGeometry.setAttribute("color", new THREE.Float32BufferAttribute(barkColors, 3));
  const timberMaterial = mat("#ffffff");
  timberMaterial.vertexColors = true;
  instances(timberGeometry, timberMaterial, rideableTimbers);

  // Timber kickers use the same positions/headings as the launch mechanic.
  // Individual planks plus two stringers read as a built feature instead of a
  // floating brown slab, while remaining only two instanced draw calls.
  const rampPlanks: Instance[] = [], rampStringers: Instance[] = [];
  for (const ramp of RIDE_RAMPS) {
    // Joshua basin uses a molded earthen lip; no timber planks above the tread.
    if (ramp.id.startsWith("desert-")) continue;
    if(isSnowBank(ramp))continue; // Sculpted into the indexed ground.
    const headingLength = Math.hypot(ramp.heading.x, ramp.heading.z);
    const forward = {
      x: ramp.heading.x / headingLength,
      z: ramp.heading.z / headingLength,
    };
    const right = { x: forward.z, z: -forward.x };
    const yaw = Math.atan2(forward.x, forward.z);
    const entryY = terrainHeight(ramp.point.x-forward.x*3.5,ramp.point.z-forward.z*3.5)+.12;
    const lipY = terrainHeight(ramp.point.x,ramp.point.z)+.84;
    const pitch = -Math.atan2(lipY-entryY,3.5);
    const plankQ = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(pitch, yaw, 0, "YXZ"),
    );
    for (let plank = 0; plank < 8; plank++) {
      const t = plank / 7;
      const along = -3.5 + t * 3.5;
      rampPlanks.push({
        x: ramp.point.x + forward.x * along,
        y: rampSurface(ramp,{x:ramp.point.x+forward.x*along,z:ramp.point.z+forward.z*along}) ?? entryY+(lipY-entryY)*t,
        z: ramp.point.z + forward.z * along,
        sx: 2.55,
        sy: 0.11,
        sz: 0.48,
        q: plankQ,
      });
    }
    for (const side of [-1, 1]) {
      const start = new THREE.Vector3(
        ramp.point.x - forward.x * 3.5 + right.x * side * 0.92,
        entryY-.05,
        ramp.point.z - forward.z * 3.5 + right.z * side * 0.92,
      );
      const end = new THREE.Vector3(
        ramp.point.x + right.x * side * 0.92,
        lipY-.05,
        ramp.point.z + right.z * side * 0.92,
      );
      rampStringers.push(segment(start, end, 0.08));
    }
  }
  instances(boxGeo, mat("#815536"), rampPlanks);
  instances(cylinder, mat("#5e3b28"), rampStringers);
  // Natural redwood skate grove: single authoritative riding heightfield.
  // Static procedural wood art is isolated and fully disposable.
  const skateGrove=createWorldSkateGrove(scene,groundHeight,true);
  canvas.dataset.groveStaticPoolSavings=String(skateGrove.batching.before-skateGrove.batching.after);
  const groveHalfpipe=createGroveHalfpipe(scene);
  canvas.dataset.mountainHalfpipe="absent";
  canvas.dataset.glacierCave="absent";
  canvas.dataset.mountainHalfpipeTriangles="0";
  // Small grasses share one geometry and one draw call.
  const grasses: Instance[] = [];
  for (let i = 0; i < 750; i++) {
    const x = -28 + random() * 74,
      z = -39 + random() * 77;
    if (
      discGolfCourseClearance({x,z}) ||
      random() < biomeAt({x,z}).weights.desert || sportClearance({x,z}) ||
      skimBeachClearance({x,z}) ||
      REGIONS.some((r) => lineDistance(x, z, REGIONS[0].point, r.point) < 2.7)
    )
      continue;
    const h = 0.15 + random() * 0.45;
    grasses.push({
      x,
      y: terrainHeight(x, z) + h * 0.4,
      z,
      sx: 0.18,
      sy: h,
      sz: 0.18,
      ry: random() * 6,
    });
  }
  const grassMesh = instances(cone, mat("#8ca474"), grasses, false);
  // Coastal scrub replaces trees on the exposed bluffs. Species are documented in Field notes.
  const coyote: Instance[] = [], sage: Instance[] = [], stems: Instance[] = [], poppies: Instance[] = [];
  for (let i = 0; i < 160; i++) {
    const x = -33 + random() * 14, z = -25 + random() * 58;
    if (discGolfCourseClearance({x,z},1.2) ||
        REGIONS.some(r => distance(r.point, { x, z }) < 4) || MEMORY_POINTS.some(m => distance(m.point, { x, z }) < 3) ||
        REGIONS.slice(1).some(r => lineDistance(x, z, REGIONS[0].point, r.point) < 2)) continue;
    const y = terrainHeight(x, z), size = 0.4 + random() * 0.6;
    if (i % 2) coyote.push({ x, y: y + size * 0.45, z, sx: size, sy: size * 0.65, sz: size * 0.8 });
    else for (let k = 0; k < 4; k++) sage.push({ x: x + Math.cos(k * 1.6) * 0.22, y: y + size * 0.5, z: z + Math.sin(k * 1.6) * 0.22, sx: size * 0.28, sy: size, sz: size * 0.28 });
  }
  for (let i = 0; i < 140; i++) {
    const x = -30 + random() * 13, z = 9 + random() * 23;
    if (discGolfCourseClearance({x,z}) ||
        MEMORY_POINTS.some(m => distance(m.point, { x, z }) < 2) || distance(REGIONS[3].point, { x, z }) < 3) continue;
    const y = terrainHeight(x, z), h = 0.2 + random() * 0.2;
    stems.push({ x, y: y + h / 2, z, sx: 0.025, sy: h, sz: 0.025 });
    poppies.push({ x, y: y + h, z, sx: 0.12, sy: 0.13, sz: 0.12 });
  }
  instances(rockGeo, mat("#687b3d"), coyote, false);
  instances(cone, mat("#9da68b"), sage, false);
  instances(cylinder, mat("#779174"), stems, false);
  const poppyCup = geo(new THREE.ConeGeometry(1, 1, 4, 1, true));
  poppyCup.rotateX(Math.PI);
  instances(poppyCup, mat("#ffa82e", { side: THREE.DoubleSide }), poppies, false);
  // Dendrites grow naturally out of the eastern grove. Quiet, sparse, no bloom pass.
  const dendrites: Instance[] = [],
    synapses: Instance[] = [];
  const mysticTips:THREE.Vector3[][]=[];
  let activeMysticTips:THREE.Vector3[]=[];
  function branch(
    origin: THREE.Vector3,
    length: number,
    angle: number,
    depth: number,
  ) {
    const end = origin
      .clone()
      .add(
        new THREE.Vector3(
          Math.cos(angle) * length * 0.55,
          length * 0.75,
          Math.sin(angle) * length * 0.55,
        ),
      );
    dendrites.push(segment(origin, end, 0.08 + depth * 0.04));
    if (depth === 0) {
      activeMysticTips.push(end.clone());
      synapses.push({
        x: end.x,
        y: end.y,
        z: end.z,
        sx: 0.16,
        sy: 0.16,
        sz: 0.16,
      });
      return;
    }
    branch(end, length * 0.69, angle + 0.95, depth - 1);
    branch(end, length * 0.69, angle - 1.4, depth - 1);
  }
  // Existing neural trees now occupy the northern shoreline clearing.
  // Every tree root follows the same visible ground as the explorer.
  for(const [i,site] of MYSTIC_TREES.entries()){
    activeMysticTips=[];
    branch(new THREE.Vector3(site.x,terrainHeight(site.x,site.z),site.z),
      4.5,i*1.6,3);
    mysticTips.push(activeMysticTips);
  }
  instances(cylinder, neuralMat, dendrites);
  instances(rockGeo, lightMat, synapses, false);
  // The electrical endpoints are actual branch tips, not floating towers.
  const mysticLinks:[THREE.Vector3,THREE.Vector3][]=[];
  for(let i=0;i<mysticTips.length;i++){
    const a=mysticTips[i],b=mysticTips[(i+1)%mysticTips.length];
    let best=Infinity,from=a[0],to=b[0];
    for(const p of a)for(const q of b){
      const d=p.distanceToSquared(q);
      if(d<best){best=d;from=p;to=q;}
    }
    if(from&&to)mysticLinks.push([from,to]);
  }
  const mysticElectricity=createMysticElectricity(scene,mysticLinks);
  let lastMysticPulseLink=-99;
  const mysticForest=createWorldMysticGroveGeometry(scene,terrainPoint=>
    terrainHeight(terrainPoint.x,terrainPoint.z),mysticTips);
  const mysticReducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  canvas.dataset.mysticGrovePosition=
    MYSTIC_GROVE.center.x+","+MYSTIC_GROVE.center.z;
  canvas.dataset.mysticGroveTrees=String(MYSTIC_TREES.length);
  canvas.dataset.mysticGroveArcs=String(mysticElectricity.count);
  canvas.dataset.mysticGroveDetailDrawCalls=String(mysticForest.diagnostics.drawCalls);
  canvas.dataset.mysticGroveDetailTriangles=String(mysticForest.diagnostics.triangles);
  canvas.dataset.mysticGroveFronds=String(mysticForest.diagnostics.fronds);
  canvas.dataset.mysticGroveQuartz=String(mysticForest.diagnostics.spores);
  const particles = new Float32Array(90 * 3);
  for(let i=0;i<90;i++){
    let x=MYSTIC_GROVE.center.x,z=MYSTIC_GROVE.center.z;
    for(let attempt=0;attempt<12;attempt++){
      const trialX=MYSTIC_GROVE.center.x+(random()-.5)*17;
      const trialZ=MYSTIC_GROVE.center.z+(random()-.5)*17;
      if(!isWater({x:trialX,z:trialZ})&&
        !skimBeachClearance({x:trialX,z:trialZ})){
        x=trialX;z=trialZ;break;
      }
    }
    particles.set([x,terrainHeight(x,z)+.7+random()*7,z],i*3);
  }
  const particleGeo = geo(new THREE.BufferGeometry());
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particles, 3));
  const particleMat = new THREE.PointsMaterial({
    color: "#d4f9cb",
    size: 0.1,
    transparent: true,
    opacity: 0.65,
  });
  materials.add(particleMat);
  const fireflies = new THREE.Points(particleGeo, particleMat);
  scene.add(fireflies);
  // Natural trail cairns replace the old rectangular waypoint pillars. Invisible
  // hit volumes preserve the same pointer/discovery semantics without advertising UI
  // geometry inside the landscape.
  const markerData = [
    ...REGIONS.map((r) => ({ id: r.id, point: r.point })),
    ...MEMORY_POINTS.map((m) => ({ id: m.id, point: m.point })),
    ...WILDLIFE_DISCOVERIES.map(m=>({id:m.id,point:m.point})),
  ];
  const markerObjects: THREE.Mesh[] = [];
  const hiddenShrineGallery=createHiddenShrineGallery(scene);
  canvas.dataset.hiddenGalleryPhotos=String(hiddenShrineGallery.photoCount);
  canvas.dataset.hiddenGalleryAtlasEdge=String(hiddenShrineGallery.atlasEdgePixels());
  canvas.dataset.hiddenGalleryVersion="submerged-stone-shrine-v1";
  const cairnPieces: Instance[] = [], markerHitVolumes: Instance[] = [];
  const markerIds: string[] = [];
  const markerHitMat = mat("#ffffff", {
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  markerHitMat.colorWrite = false;
  markerData.forEach((m, i) => {
    const x = m.point.x,
      z = m.point.z,
      // Keep the marker and its hit target on the same bed as the visitor.
      y = rideTerrainHeight(x, z),
      scale = i < REGIONS.length ? 1 : 0.72,
      twist = i * 0.83;
    // The beach already has three upright skimboards as its landmarks.
    // Keep North shore discoverable without building a gray stone pile
    // directly in front of the turquoise board and Shasta.
    if(m.id!=="north-shore")cairnPieces.push(
      { x, y: y + 0.18 * scale, z, sx: 0.62 * scale, sy: 0.28 * scale, sz: 0.52 * scale, ry: twist },
      { x: x + 0.05 * scale, y: y + 0.47 * scale, z: z - 0.02 * scale, sx: 0.46 * scale, sy: 0.23 * scale, sz: 0.4 * scale, ry: twist + 0.7 },
      { x: x - 0.04 * scale, y: y + 0.7 * scale, z: z + 0.03 * scale, sx: 0.31 * scale, sy: 0.19 * scale, sz: 0.29 * scale, ry: twist + 1.4 },
    );
    markerHitVolumes.push({
      x,
      y: y + 0.52 * scale,
      z,
      sx: 1.25 * scale,
      sy: 1.35 * scale,
      sz: 1.1 * scale,
    });
    markerIds.push(m.id);
  });
  const markerHitMesh = instances(boxGeo, markerHitMat, markerHitVolumes, false);
  // Raycaster tests explicitly supplied meshes even when they are not drawn.
  markerHitMesh.visible = false;
  markerHitMesh.userData.discoveryByInstance = markerIds;
  markerObjects.push(markerHitMesh);
  instances(rockGeo, mat("#8d9185"), cairnPieces, false);
  // Low, coral-encrusted underwater cairns: one colored instance pool, no colliders.
  const coralStone:Instance[]=[],coralPlates:Instance[]=[],coralTips:Instance[]=[];
  for(const c of CORAL_CAIRNS){
    const {x,z}=c.point,y=coralCairnY(c.point);
    for(let i=0;i<3;i++)coralStone.push({x:x+i*.04,y:y+.22+i*.32,z,
      sx:.75-i*.17,sy:.25,sz:.58-i*.12,ry:i*.8});
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      coralPlates.push({x:x+Math.cos(a)*.42,y:y+.35+i*.09,z:z+Math.sin(a)*.42,
        sx:.28,sy:.055,sz:.23,ry:a});
      coralTips.push({x:x+Math.cos(a)*.3,y:y+.91+i*.035,z:z+Math.sin(a)*.3,
        sx:.07,sy:.20,sz:.07});
    }
  }
  instances(rockGeo,mat("#ffffff"),[
    ...coralStone.map(p=>({...p,color:"#718780"})),
    ...coralPlates.map(p=>({...p,color:"#b99782"})),
    ...coralTips.map(p=>({...p,color:"#c8b998"})),
  ],false);
  const habitats = createHabitats(scene, obstacles);
  const alpineWildlife=createAlpineWildlife(scene);
  const visitors=createFieldEncounters(scene);
  canvas.dataset.alpineWildlife=String(alpineWildlife.count);
  canvas.dataset.joshuaTrees=String(habitats.joshuaTreeCount);
  // Low rock clusters and climb ledges can obstruct a low camera even
  // without vegetation. Include their render-authored extents as well.
  const cameraRocks:CameraVolume[]=[
    ...boulders.map(o=>({
      x:o.x,y:o.y,z:o.z,rx:o.sx+.2,ry:o.sy*.6+.2,rz:o.sz+.2,
    })),
    ...BOULDER_HOLDS.map(h=>({
      x:h.x,y:terrainHeight(h.x,h.z)+h.height*.5,z:h.z,
      rx:h.radius+.2,ry:h.height*.55+.2,rz:h.radius+.2,
    })),
  ];
   canvas.dataset.discGolfCameraVolumes=String(
    cameraCanopies.length+habitats.cameraOccluders.length+cameraRocks.length);
  const technicalFeatures = createTechnicalGeometry(scene);
  const flyingBirds=createBigAirBirds(scene);
  const discGolfObjects=createDiscGolfGeometry(scene);
  const jetskiVisual=createJetSkiDock(scene);
  const jetskiCoast=createJetSkiCoastGeometry(scene);
  const rideVisual=createRideChallengeGeometry(scene);
  canvas.dataset.jetSkiRocks=String(jetskiCoast.rockCount);
  canvas.dataset.jetSkiArches=String(jetskiCoast.archCount);
  canvas.dataset.discGolfHoles=String(DISC_GOLF_HOLES.length);
  canvas.dataset.bigAirBirds=String(flyingBirds.count);
  canvas.dataset.technicalFeatures = "3-gardens-3-beams";
  // Deep fallen-Joshua debris catches riders who underjump, but airborne
  // riders pass above it without an infinite-height 2D collision column.
  const groundedObstacles: Obstacle[] = [...obstacles, ...DESERT_GAP_DEBRIS];
  // Explorer root carries world/terrain orientation. bodyRoot carries the human pose
  // independently so swimming and bike seating do not rotate/offset the equipment.
  const sceneryCamera=createWorldCameraOcclusion(scene);
  // One solve against the union is essential. Solving authored foliage and
  // rendered scenery in sequence can produce a pose that clears one field
  // while moving directly behind an obstacle in the other.
  const cameraVisibility=new CameraVisibilityField([
    ...cameraCanopies,...habitats.cameraOccluders,...cameraRocks,
    ...sceneryCamera.volumes,
  ]);
  canvas.dataset.discGolfRenderedVolumes=String(sceneryCamera.count);
  const explorer = new THREE.Group();explorer.name="Explorer avatar";
  const bodyRoot = new THREE.Group();
  explorer.add(bodyRoot);
  scene.add(explorer);
  const jacket = mat("#d09a4f"),
    dark = mat("#233f48"),
    skin = mat("#b58668"),
    pack = mat("#48685e");
  mesh(cylinder, jacket, [0, 1.1, 0], [0.34, 0.69, 0.28], bodyRoot);
  mesh(rockGeo, skin, [0, 1.69, 0], [0.27, 0.31, 0.26], bodyRoot);
  mesh(cylinder, dark, [0, 1.93, 0], [0.29, 0.13, 0.28], bodyRoot);
  mesh(boxGeo, pack, [0, 1.16, -0.27], [0.48, 0.54, 0.25], bodyRoot);
  const legs = [-1, 1].map((side) =>
    mesh(boxGeo, dark, [side * 0.16, 0.39, 0], [0.19, 0.72, 0.23], bodyRoot),
  );
  const arms = [-1, 1].map((side) =>
    mesh(cylinder, jacket, [side * 0.38, 1.03, 0], [0.12, 0.6, 0.12], bodyRoot),
  );
  // Lightweight snorkel kit appears only in water so swimming reads immediately.
  const snorkel = new THREE.Group();
  bodyRoot.add(snorkel);
  const maskGlass = mat("#b7e5eb", { transparent: true, opacity: 0.72, roughness: 0.2 });
  const snorkelRubber = mat("#20373c");
  mesh(boxGeo, maskGlass, [0, 1.7, 0.24], [0.42, 0.18, 0.05], snorkel);
  const snorkelTube = mesh(cylinder, snorkelRubber, [0.31, 1.8, 0.16], [0.035, 0.5, 0.035], snorkel);
  snorkelTube.rotation.z = -0.08;
  const snorkelTop = mesh(cylinder, snorkelRubber, [0.31, 2.04, 0.12], [0.035, 0.18, 0.035], snorkel);
  snorkelTop.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    const fin = mesh(boxGeo, dark, [side * 0.17, -0.01, 0.35], [0.18, 0.07, 0.62], snorkel);
    fin.rotation.x = -0.12;
  }
  snorkel.visible = false;
  // Moss Canyon now lives below the western kelp shelf; its 3D collision\n  // and reef meshes share one authored model instead of above-ground rocks.\n  // Inspect actual generated collision footprints, not just analytic regions.
  // Browser QA can assert each starting throw and putting green is usable.
  const blockedGolfEnds=DISC_GOLF_HOLES.flatMap((h,index)=>{
    const blocked=(p:{x:number;z:number})=>obstacles.some(o=>
      Math.hypot(p.x-o.x,p.z-o.z)<o.radius+1.5);
    return [
      ...(blocked(h.tee)?[`hole-${index+1}-tee`]:[]),
      ...(blocked(h.target)?[`hole-${index+1}-green`]:[]),
    ];
  });
  canvas.dataset.discGolfLayoutClear=String(blockedGolfEnds.length===0);
  canvas.dataset.discGolfLayoutIssues=blockedGolfEnds.join(",");
  const fallsY = waterfallProfile().floorY;
  const waterRibbonMat=mat("#9dc6c5",{transparent:true,opacity:.7,roughness:.35,side:THREE.DoubleSide});
  const melt=drainagePoints();
  const upper=melt.map(p=>new THREE.Vector3(p.x,p.y,p.z));
  const lip=upper[upper.length-1];
  mesh(geo(ribbon(upper,upper.map((_,i)=>.6+1.6*i/(upper.length-1)))),waterRibbonMat,[0,0,0],[1,1,1]);
  const basin=mesh(geo(new THREE.CircleGeometry(2,20)),waterRibbonMat,[upper[0].x,upper[0].y,upper[0].z],[1,1,1]);basin.rotation.x=-Math.PI/2;
  const fallRings=Array.from({length:13},(_,i)=>{const t=i/12;return [new THREE.Vector3(-21.2-Math.sin(t*4)*.12,lip.y+(fallsY+.1-lip.y)*t,-30+t*.8),new THREE.Vector3(-18.8+Math.sin(t*6)*.18,lip.y+(fallsY+.1-lip.y)*t,-30+t*.8)];});
  const waterfall=mesh(geo(ringSurface(fallRings)),waterRibbonMat,[0,0,0],[1,1,1]);waterfall.castShadow=false;
  // The foundation and shell span all three rooms as continuous surfaces,
  // preventing z-fighting across thresholds.
  const paperRings=Array.from({length:1+Math.abs(PAPER_CAVE.backZ-PAPER_CAVE.z)},(_,i)=>{
    const z=PAPER_CAVE.z-i,w=paperCaveHalfWidth(z),floor=paperCaveFloorHeight({x:-20,z});
    const roofLimit=Math.min(
      mountainSurfaceHeight(-20,z),
      mountainSurfaceHeight(-20-w*.6,z),
      mountainSurfaceHeight(-20+w*.6,z),
    )-.28;
    const roof=Math.min(floor+4.4,roofLimit);
    const shoulder=floor+(roof-floor)*.66;
    return [
      new THREE.Vector3(-20-w,floor,z),
      new THREE.Vector3(-20-w,shoulder,z),
      new THREE.Vector3(-20-w*.625,roof-.18,z),
      new THREE.Vector3(-20,roof,z),
      new THREE.Vector3(-20+w*.625,roof-.18,z),
      new THREE.Vector3(-20+w,shoulder,z),
      new THREE.Vector3(-20+w,floor,z),
    ];
  });
  mesh(geo(ringSurface(paperRings)),mat("#465958",{side:THREE.DoubleSide}),[0,0,0],[1,1,1]);
  const paperBackFloor=paperCaveFloorHeight({x:-20,z:PAPER_CAVE.backZ});
  mesh(boxGeo,mat("#43504e"),
    [-20,paperBackFloor+2.15,PAPER_CAVE.backZ-.25],
    [paperCaveHalfWidth(PAPER_CAVE.backZ)*2,4.3,.5]);
  // Seal the stone foundation *under* both side walls, rather than ending
  // 12cm short and exposing a cyan water/terrain slit at every wall-floor
  // join. This is one continuous floor, with no coplanar bridge patches.
  const paperFloorRings=paperRings.map(ring=>{
    const z=ring[0].z,w=paperCaveHalfWidth(z)+.08,
      y=paperCaveFloorHeight({x:-20,z})-.08;
    return [new THREE.Vector3(-20-w,y,z),new THREE.Vector3(-20+w,y,z)];
  });
  mesh(geo(ringSurface(paperFloorRings)),
    mat("#555a52",{side:THREE.DoubleSide}),[0,0,0],[1,1,1]);
  // Raised, warm limestone baseboards hide the wall joint while retaining
  // two non-coplanar bands and just two extra static draw calls.
  for(const side of [-1,1]){
    const skirtingRings=paperRings.map(ring=>{
      const z=ring[0].z,w=paperCaveHalfWidth(z),
        y=paperCaveFloorHeight({x:-20,z});
      return [
        new THREE.Vector3(-20+side*(w-.32),y+.025,z),
        new THREE.Vector3(-20+side*(w+.045),y+.27,z),
      ];
    });
    mesh(geo(ringSurface(skirtingRings)),
      mat("#857967",{side:THREE.DoubleSide,roughness:.94}),
      [0,0,0],[1,1,1]);
  }
  // Cave solids are active only on an underground navigation layer. Projecting
  // them into global x/z collision is what previously made the roof unwalkable.
  const caveSolids=caveObstacles();
  const paperRockRings = waterfallCrownRings().map(ring => ring.map(p => new THREE.Vector3(p.x, p.y, p.z)));
  // Close the rock above and beside the mouth without closing the passage.
  const paperRockSkin = [...paperRockRings, paperRings[0]];
  mesh(geo(ringSurface(paperRockSkin)),mat("#78867a",{side:THREE.DoubleSide}),[0,0,0],[1,1,1]);
  // Real carved arches partition the exhibit without closing the broad
  // central doors or introducing another coplanar stone floor.
  const museumArchBlocks:Instance[]=[];
  const museumGoldInlays:Instance[]=[];
  for(const z of PAPER_CAVE.thresholds){
    const y=paperCaveFloorHeight({x:PAPER_CAVE.x,z});
    const w=paperCaveHalfWidth(z);
    for(const side of [-1,1]){
      museumArchBlocks.push({
        x:PAPER_CAVE.x+side*(w-.72),y:y+1.73,z,
        sx:.62,sy:3.44,sz:.64,
      });
      museumGoldInlays.push({
        x:PAPER_CAVE.x+side*(w-.72),y:y+2.85,z:z+.35,
        sx:.45,sy:.10,sz:.055,
      });
    }
    museumArchBlocks.push({
      x:PAPER_CAVE.x,y:y+3.67,z,
      sx:2*w-.5,sy:.45,sz:.70,
    });
    museumGoldInlays.push({
      x:PAPER_CAVE.x,y:y+3.50,z:z+.36,
      sx:2*w-1.1,sy:.055,sz:.045,
    });
  }
  instances(boxGeo,mat("#6b685d"),museumArchBlocks,false);
  instances(boxGeo,mat("#cfad7b"),museumGoldInlays,false);
  const paperGallery=createWorldPaperGallery(scene,publicationCards);
  markerObjects.push(...paperGallery.targets);
  canvas.dataset.paperGalleryCount=String(paperGallery.count);
  canvas.dataset.paperGalleryRooms=String(paperGallery.roomCount);
  const paperLight=new THREE.PointLight("#e7c395",2.6,11,2);
  paperLight.position.set(-20,paperCaveFloorHeight({x:-20,z:-34})+3.2,-34);
  scene.add(paperLight);
  const museumRoomLights=PAPER_CAVE.chambers.slice(1).map(room=>{
    const point=new THREE.PointLight("#e7c395",2.2,11,2);
    point.position.set(PAPER_CAVE.x,
      paperCaveFloorHeight({x:PAPER_CAVE.x,z:room.centerZ})+3,
      room.centerZ);
    scene.add(point);
    return point;
  });
  const pool=mesh(geo(new THREE.CircleGeometry(3.7,24)),waterRibbonMat,[-20,fallsY+.08,-27],[1,1,1]);pool.rotation.x=-Math.PI/2;
  const lower=downstreamPoints().map(p=>new THREE.Vector3(p.x,p.y,p.z));
  mesh(geo(ribbon(lower,lower.map(()=>1.2))),waterRibbonMat,[0,0,0],[1,1,1]);
  const fallingWater=instances(boxGeo,mat("#efffff",{transparent:true,opacity:.45}),Array.from({length:24},(_,i)=>({x:-21+(i%5)*.45,y:fallsY+.3+(i/24)*(lip.y-fallsY-.5),z:-29.55,sx:.025,sy:.3,sz:.025})),false);
  const splash=mesh(geo(new THREE.TorusGeometry(1.2,.04,4,20)),mat("#d6f6ec"),[-20,fallsY+.15,-29],[1,1,1]);splash.rotation.x=-Math.PI/2;
  canvas.dataset.waterSource="snowmelt";
  // The arcade now lives inside a real tunnel on the backside of Granite Ridge.
  // Menu travel lands outside the entrance; the player must walk uphill into the
  // mountain before the carved games become selectable.
  const arcade = ARCADE_CAVE.entrance;
  const arcadeY = arcadeCaveFloorHeight(arcade);
  const arcadeWall = ARCADE_CAVE.wall;
  const arcadeWallY = arcadeCaveFloorHeight(arcadeWall);
  // The cave is true layered negative space: its floor and interior shell live
  // below the untouched mountain support surface instead of replacing it.
  const caveFloorY = arcadeCaveFloorHeight({x:16,z:-78});
  const shellRings = Array.from({length:17},(_,i)=>{
    const z=arcade.z+i/16*ARCADE_CAVE.tunnelDepth,w=caveHalfWidth(z);
    const floor=arcadeCaveFloorHeight({x:16,z});
    const roofLimit=mountainSurfaceHeight(16,z)-.3;
    const roof=Math.min(floor+6.05,roofLimit);
    const jitter=Math.sin(i*1.7)*.08;
    const shoulder=floor+(roof-floor)*.58;
    return [
      new THREE.Vector3(16-w,floor-.08,z),
      new THREE.Vector3(16-w-.15,shoulder,z),
      new THREE.Vector3(16-w*.72,roof-.28+jitter,z),
      new THREE.Vector3(16,roof+jitter,z),
      new THREE.Vector3(16+w*.72,roof-.22,z),
      new THREE.Vector3(16+w+.15,shoulder,z),
      new THREE.Vector3(16+w,floor-.08,z),
    ];
  });
  mesh(geo(ringSurface(shellRings)),detailCavernStone(mat("#b5aca0",{side:THREE.DoubleSide,flatShading:false})),[0,0,0],[1,1,1]);
  // Portal collar: one carved-rock headwall assembly seals the seam where
  // the tunnel shell meets the heightfield mountain. The inner ring is the
  // shell's own arch profile, proud of the slope; the mid ring flares out
  // and back into the mountain; the outer ring is buried below the terrain
  // surface at every point, so the overlap is solid from every angle —
  // no patch slabs, no see-through seams, no sky through the hillside.
  // (The old grey shoulder ribbons sampled the terrain at two points and
  // cut straight across it, which is exactly where the gaps showed.)
  const archProfile=shellRings[0];
  const collarRing=(xScale:number,yScale:number,z:number,bury:boolean)=>
    archProfile.map((pt)=>{
      const x=16+(pt.x-16)*xScale;
      let y=arcadeY+(pt.y-arcadeY)*yScale;
      if(bury)y=Math.min(y,terrainHeight(x,z)-.35);
      return new THREE.Vector3(x,Math.max(y,arcadeY-.55),z);
    });
  const portalCollar=mesh(geo(ringSurface([
    collarRing(1.02,1.02,arcade.z-.55,false),
    collarRing(1.38,1.34,arcade.z+1.6,false),
    collarRing(1.85,1.7,arcade.z+3.4,true),
  ])),detailCavernStone(mat("#8d8a76",{side:THREE.DoubleSide,flatShading:true})),[0,0,0],[1,1,1]);
  portalCollar.name="arcade-portal-collar";
  portalCollar.castShadow=portalCollar.receiveShadow=true;
  canvas.dataset.arcadePortalCollar="sealed";
  const arcadeFloorRings=shellRings.map(ring=>{
    const z=ring[0].z,w=caveHalfWidth(z)-.14,y=arcadeCaveFloorHeight({x:16,z})-.08;
    return [new THREE.Vector3(16-w,y,z),new THREE.Vector3(16+w,y,z)];
  });
  mesh(geo(ringSurface(arcadeFloorRings)),detailCavernStone(mat("#a49c8b",{side:THREE.DoubleSide})),[0,0,0],[1,1,1]);
  // The former box baffle and its collision obstacles are removed. The
  // continuous centerline now provides a clear view of the rear chamber.
  const arcadeBasalt=mat("#343e43",{roughness:.97});
  const arcadeEmber=mat("#f4bf70",{
    emissive:"#f2a63d",emissiveIntensity:1.9,roughness:.42,
  });
  const arcadeGlacial=mat("#89c9c7",{
    emissive:"#4baca7",emissiveIntensity:1.0,roughness:.5,
  });
  // Lightweight carved sign on the SOUTH face of the mouth. Everything
  // starts above player height, so there is no arch collision or visual wall
  // hiding the entrance. Use the same pixel alphabet as the game-wall art.
  const signY=arcadeCaveFloorHeight(ARCADE_CAVE.entrance)+4.85;
  const signZ=arcade.z-.85;
  mesh(boxGeo,arcadeBasalt,
    [ARCADE_GATE.sign.x,signY,signZ],[3.55,.85,.18]);
  // Brackets bolt the sign to the portal collar behind it: mounted, not floating.
  for(const dx of [-1.3,1.3])
    mesh(boxGeo,arcadeBasalt,[ARCADE_GATE.sign.x+dx,signY,signZ+.55],[.12,.12,1.15]);
  const arcadeWord="ARCADE";
  const signFont:Record<string,string[]>={
    A:["010","101","111","101","101"],
    R:["110","101","110","101","101"],
    C:["111","100","100","100","111"],
    D:["110","101","101","101","110"],
    E:["111","100","110","100","111"],
  };
  const signPixels:Instance[]=[];
  const pixelSize=.105;
  const signWidth=arcadeWord.length*4*pixelSize;
  [...arcadeWord].forEach((letter,col)=>{
    signFont[letter]?.forEach((bits,row)=>{
      [...bits].forEach((bit,k)=>{
        if(bit!=="1")return;
        signPixels.push({
          x:ARCADE_GATE.sign.x+signWidth*.5-
            (col*4+k+.5)*pixelSize,
          y:signY+.23-row*pixelSize,
          z:signZ-.12,sx:pixelSize*.82,sy:pixelSize*.82,sz:.035,
        });
      });
    });
  });
  const arcadeSign=instances(boxGeo,arcadeEmber,signPixels,false);
  arcadeSign.name="arcade-cavern-readable-sign";
  // No fake black-void mouth: the real shell interior shows through the
  // collar arch, lit by a warm throat light so the passage has depth and
  // shape from outside. Ember studs trace the arch rim.
  const throatLight=new THREE.PointLight("#ffb46b",6,13,1.8);
  throatLight.position.set(16,arcadeY+3.4,arcade.z+2.6);
  scene.add(throatLight);
  const archStuds:Instance[]=archProfile.map((pt)=>({
    x:16+(pt.x-16)*1.04,y:arcadeY+(pt.y-arcadeY)*1.04,z:arcade.z-.68,
    sx:.15,sy:.15,sz:.08,
  }));
  const archTrim=instances(boxGeo,arcadeEmber,archStuds,false);
  archTrim.name="arcade-portal-arch-trim";
  canvas.dataset.arcadePortalVisual="open-arch-collar";
  canvas.dataset.arcadeWayfinding="cave-mouth-sign";
  canvas.dataset.arcadeTrailMarkers="0";
  canvas.dataset.arcadeWayfindingSign=arcadeWord;

  // A clean centerline of understated teal studs guides visitors to the
  // actual game portals. No more arrows steering into a dead-end baffle.
  // Visual only: no collision and no additional light sources.
  const arcadeWalkRoute=[
    {x:16.0,z:-80.65},{x:16.0,z:-75.1},
    {x:16.0,z:-70.7},{x:16.0,z:-66.65},
  ];
  const arcadeWalkInlays:Instance[]=[];
  for(let i=0;i<arcadeWalkRoute.length-1;i++){
    const a=arcadeWalkRoute[i],b=arcadeWalkRoute[i+1];
    for(let j=0;j<8;j++){
      const t=j/8;
      const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
      const y=arcadeCaveFloorHeight({x,z})+.075;
      arcadeWalkInlays.push({
        x,y,z,sx:.15,sy:.016,sz:.095,
        ry:-Math.atan2(b.x-a.x,b.z-a.z),
      });
    }
  }
  const arcadeTrailFloor=instances(boxGeo,arcadeGlacial,arcadeWalkInlays,false);
  arcadeTrailFloor.name="arcade-cavern-clear-center-teal-route";

  // Games room: game covers, nature photographs and Shasta projected onto the
  // exact angular arcade cave shell. Art has no collider or raycast targets.
  const arcadeGraffiti=createWorldArcadeGraffiti(scene,{
    CanvasTexture:THREE.CanvasTexture,
    BufferGeometry:THREE.BufferGeometry,
    Float32BufferAttribute:THREE.Float32BufferAttribute,
    MeshStandardMaterial:THREE.MeshStandardMaterial,
    Color:THREE.Color,
    DoubleSide:THREE.DoubleSide,
    Mesh:THREE.Mesh,
    Group:THREE.Group,
    SRGBColorSpace:THREE.SRGBColorSpace,
    RepeatWrapping:THREE.RepeatWrapping,
    LinearMipmapLinearFilter:THREE.LinearMipmapLinearFilter,
    TextureLoader:THREE.TextureLoader,
  },(count,detail)=>{
    canvas.dataset.arcadeAuthoredMuralsReady=String(count);
    if(detail){
      const attr=detail.kind==="shasta-gallery"?"arcadeShastaPhotos":
       detail.kind==="nature-gallery"?"arcadeNaturePhotos":
       detail.kind==="feature-gallery"?"arcadeFeaturePhotos":
       detail.kind==="game-plaques"?"arcadeGamePlaquesReady":
       "arcadeGamePosters";
      canvas.dataset[attr]=String(detail.photoCount);
    }
  });
  canvas.dataset.arcadeGraffitiVersion="asset-first-v3";
  canvas.dataset.arcadeGraffitiMurals=String(arcadeGraffiti.diagnostics.murals);
  canvas.dataset.arcadeGraffitiDrawCalls=String(arcadeGraffiti.diagnostics.drawCalls);
  canvas.dataset.arcadeGraffitiTriangles=String(arcadeGraffiti.diagnostics.triangles);
  // Description boards beside each arcade game bay, written from the games' READMEs.
  const gamePanels=createArcadeGamePanels(scene);
  const gamePanelTargets=new Set<THREE.Object3D>(gamePanels.targets);
  markerObjects.push(...gamePanels.targets);
  canvas.dataset.arcadeGamePanels=String(gamePanels.slots.length);
  // Hidden cliff bunkers on the west coast: the Listening Room (music) and the Locker Room (sports).
  const cliffBunkers=createCliffBunkers(scene,window.matchMedia("(max-width: 767px)").matches,{
    onPostersReady:loaded=>{canvas.dataset.bunkerPostersLoaded=String(loaded);},
    onBannersReady:loaded=>{canvas.dataset.bunkerBannersLoaded=String(loaded);},
  });
  const bunkerTargets=new Set<THREE.Object3D>(cliffBunkers.targets);
  markerObjects.push(...cliffBunkers.targets);
  canvas.dataset.bunkers=String(cliffBunkers.diagnostics.bunkers);
  canvas.dataset.bunkerPosters=String(cliffBunkers.diagnostics.posters);
  canvas.dataset.bunkerLockers=String(cliffBunkers.diagnostics.lockers);
  canvas.dataset.bunkerBanners=String(cliffBunkers.diagnostics.banners);
  canvas.dataset.cliffTriangles=String(cliffBunkers.diagnostics.cliffTriangles);
  // A single small hanging lantern provides the cave's warm interior light.
  const lanternFloor = arcadeCaveFloorHeight(ARCADE_CAVE.lantern);
  const lanternY = lanternFloor + ARCADE_CAVE.ceilingClearance - 0.85;
  const lanternChain = segment(
    new THREE.Vector3(ARCADE_CAVE.lantern.x, lanternY + 0.95, ARCADE_CAVE.lantern.z),
    new THREE.Vector3(ARCADE_CAVE.lantern.x, lanternY + 0.28, ARCADE_CAVE.lantern.z),
    0.026,
  );
  const chainMesh = mesh(
    cylinder,
    mat("#3d3730"),
    [lanternChain.x, lanternChain.y, lanternChain.z],
    [lanternChain.sx, lanternChain.sy, lanternChain.sz],
  );
  chainMesh.quaternion.copy(lanternChain.q!);
  const lanternMetal = mat("#5a4631", { roughness: 0.9 });
  const lanternGlow = mat("#ffd08a", {
    emissive: "#f3a43b",
    emissiveIntensity: 2.2,
    transparent: true,
    opacity: 0.9,
    roughness: 0.24,
  });
  mesh(
    cylinder,
    lanternMetal,
    [ARCADE_CAVE.lantern.x, lanternY + 0.19, ARCADE_CAVE.lantern.z],
    [0.19, 0.08, 0.19],
  );
  mesh(
    cylinder,
    lanternMetal,
    [ARCADE_CAVE.lantern.x, lanternY - 0.19, ARCADE_CAVE.lantern.z],
    [0.2, 0.08, 0.2],
  );
  mesh(
    cylinder,
    lanternGlow,
    [ARCADE_CAVE.lantern.x, lanternY, ARCADE_CAVE.lantern.z],
    [0.11, 0.31, 0.11],
  );
  const lanternCage: Instance[] = [];
  for (const [dx, dz] of [
    [-0.13, -0.13],
    [-0.13, 0.13],
    [0.13, -0.13],
    [0.13, 0.13],
  ] as const)
    lanternCage.push({
      x: ARCADE_CAVE.lantern.x + dx,
      y: lanternY,
      z: ARCADE_CAVE.lantern.z + dz,
      sx: 0.018,
      sy: 0.38,
      sz: 0.018,
    });
  instances(cylinder, lanternMetal, lanternCage, false);
  const caveLight = new THREE.PointLight("#ffcb83", 9, 14, 1.8);
  caveLight.position.set(ARCADE_CAVE.lantern.x, lanternY - 0.05, ARCADE_CAVE.lantern.z);
  scene.add(caveLight);

  // Gallery lights must be physically fixed into real rock faces.
  // Derive each fixture position from the same 17-ring cave sampler used
  // for the murals. A freehand (x,y,z) cylinder could float in open air.
  // Restrained cyan and rose accent sources lift painted colors while
  // leaving the basalt dark. No additional shadow maps are allocated.
  for(const accent of [
    {surface:"left" as const,z:-68.35,color:"#72d1d6",power:3.0},
    {surface:"right" as const,z:-68.35,color:"#dca3c8",power:2.8},
  ]){
    const rock=sampleCavernArt(accent.surface,accent.z,.5,.47,.095);
    if(!rock)throw Error("Arcade accent lamp outside the cave shell");
    const p=rock.position,n=rock.normal;
    const beacon=mesh(cylinder,mat(accent.color,{
      emissive:accent.color,emissiveIntensity:1.35,roughness:.48,
    }),[p.x,p.y,p.z],[.065,.19,.065]);
    beacon.name="arcade-rock-mounted-neon-source-"+accent.surface;
    beacon.castShadow=false;
    const light=new THREE.PointLight(accent.color,accent.power,10,2);
    light.position.set(p.x+n.x*.42,p.y+n.y*.42,p.z+n.z*.42);
    light.castShadow=false;
    scene.add(light);
  }
  canvas.dataset.arcadeAccentLights="2";

  // A real cave-profile stone cap sits behind the three carved game targets.
  // Unlike the old 12.8m grey BoxGeometry, this follows the actual roof arch
  // and closes the tunnel invisibly behind the art and clickable niches.
  // Its silhouette is shared with the cave shell, not an invented rectangle.
  const rearProfile=shellRings[shellRings.length-1];
  const rearOutline=new THREE.Shape();
  rearOutline.moveTo(rearProfile[0].x,rearProfile[0].y);
  for(let i=1;i<rearProfile.length;i++)
    rearOutline.lineTo(rearProfile[i].x,rearProfile[i].y);
  rearOutline.closePath();
  const rearCap=mesh(
    geo(new THREE.ShapeGeometry(rearOutline)),
    mat("#2f302f",{side:THREE.DoubleSide,roughness:1}),
    [0,0,ARCADE_REAR_CAP_Z],[1,1,1]
  );
  rearCap.name="arcade-carved-rock-rear-cap";
  canvas.dataset.arcadeArchitecture="open-stone-cap-v3";
  // Three existing game hit areas remain at their established positions.
  const carvingBandMaterial = mat("#11191b", {
    transparent: true,
    opacity: 0.001,
    depthWrite: false,
    roughness: 1,
  });
  const panelY = arcadeWallY + 2.35;
  const gameNiches = [
    {x:10.35,z:-67,yaw:Math.PI/2}, {x:16,z:-63.45,yaw:0}, {x:21.65,z:-67,yaw:-Math.PI/2},
  ];
  const carvingBands: Instance[] = gameNiches.map(p=>({x:p.x,y:panelY,z:p.z,sx:3.6,sy:2.65,sz:.13,ry:p.yaw}));
  const carvingBandMesh = instances(boxGeo, carvingBandMaterial, carvingBands, false);
  carvingBandMesh.userData.discoveryByInstance = ["game:0", "game:1", "game:2"];
  markerObjects.push(carvingBandMesh);

  const carvingTitles = (gameTitles.length ? gameTitles : ["Stretchicorn", "uniRico", "Unicorn Stampede"]).slice(0, 3);
  canvas.dataset.carvedGames = String(carvingTitles.length);
  canvas.dataset.caveStyle = "backside-mountain-tunnel";
  canvas.dataset.caveLantern = "true";
  canvas.dataset.caveGamePanels = String(carvingBands.length);
  canvas.dataset.caveSealed = "true";
  canvas.dataset.caveVegetationClear = "true";
  canvas.dataset.caveTerrainCarved = "true";
  canvas.dataset.caveSurfaceWalkable = "true";
  canvas.dataset.caveLayeredSupport = "true";
  canvas.dataset.rainforestPersistent = "true";
  // The three invisible target volumes remain the only click/gaze inputs.
  // Pixel-glyph texts and abstract cube runes were removed completely.
  // Each bay now gets a photo-backed cover on the rock from the mural
  // renderer; there is no duplicate mesh representing a physical cabinet.
  carvingBandMesh.visible=false;

  // No arcade cabinet is duplicated here; the mountain wall itself is the portfolio/game interface.

  // Sport equipment stays lightweight but uses recognizable proportions and materials.
  const board = new THREE.Group(), bike = new THREE.Group(), skis = new THREE.Group();
  explorer.add(board, bike, skis);
  const skimEquipment=new THREE.Group();
  explorer.add(skimEquipment);
  const riddenGeometry=geo(skimDeckGeometry.clone());
  riddenGeometry.rotateX(-Math.PI/2);riddenGeometry.rotateY(Math.PI);
  const riddenTailGeometry=geo(skimTailGeometry.clone());
  riddenTailGeometry.rotateX(-Math.PI/2);riddenTailGeometry.rotateY(Math.PI);
  const skimDeck=mesh(riddenGeometry,skimDeckMaterials[0],[0,0,0],[1,1,1],skimEquipment);
  // The nose points along the explorer's +Z motion (the planted boards are
  // vertical but the ridden board lies flat, nose toward the break).
  const rideTail=mesh(riddenTailGeometry,skimDarkMaterial,[0,.079,0],[1,1,1],skimDeck);
  rideTail.castShadow=false;
  skimEquipment.visible=false;
  const skimFootProbe=new THREE.Vector3();
  let skimPosePitch=0,skimPoseRoll=0;
  const bikeSeatLocal = { y: 1.45, z: -0.42 };
  const riderHipLocal = { y: 0.73, z: 0 };
  const bikeBodyLean = 0.16;
  const rubber = mat("#20282b"),
    metal = mat("#b7c3c5"),
    charcoal = mat("#303638"),
    forkGold = mat("#c69b38"),
    boardDeck = mat("#334047"),
    boardEdge = mat("#c07b3d"),
    skiMat = mat("#38586f");

  // Skateboard: concave deck silhouette, trucks and four distinct wheels.
  mesh(boxGeo, boardEdge, [0, 0.08, 0], [0.6, 0.08, 1.94], board);
  mesh(boxGeo, boardDeck, [0, 0.15, 0], [0.56, 0.035, 1.86], board);
  mesh(boxGeo, mat("#171d1f"), [0, 0.172, 0], [0.5, 0.012, 1.72], board);
  for (const end of [-1, 1]) {
    const kick = mesh(boxGeo, boardEdge, [0, 0.2, end * 1.04], [0.52, 0.08, 0.34], board);
    kick.rotation.x = -end * 0.28;
    const axle = mesh(cylinder, metal, [0, 0.02, end * 0.63], [0.035, 0.62, 0.035], board);
    axle.rotation.z = Math.PI / 2;
  }
  const wheelGeo = geo(new THREE.TorusGeometry(0.43, 0.075, 5, 12));
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    const wheel = mesh(wheelGeo, rubber, [side * 0.33, -0.02, end * 0.63], [0.22, 0.22, 0.22], board);
    wheel.rotation.y = Math.PI / 2;
  }

  // Stumpjumper-inspired trail bike: charcoal frame, large tires and gold fork/dropper accents.
  const bikeWheels = [-1, 1].map(end => {
    const wheel = mesh(wheelGeo, rubber, [0, 0.5, end * 0.96], [1.16, 1.16, 1.16], bike);
    wheel.rotation.y = Math.PI / 2;
    const rim = mesh(wheelGeo, metal, [0, 0.5, end * 0.96], [0.94, 0.94, 0.94], bike);
    rim.rotation.y = Math.PI / 2;
    return wheel;
  });
  const framePoints = [
    [0, 0.5, -0.96], [0, 0.56, -0.08], [0, 1.22, -0.4],
    [0, 1.12, 0.56], [0, 0.5, 0.96],
  ];
  for (const [a, b] of [[0,1],[1,2],[2,0],[2,3],[3,1]]) {
    const part = segment(new THREE.Vector3(...framePoints[a]), new THREE.Vector3(...framePoints[b]), 0.055);
    const tube = mesh(cylinder, charcoal, [part.x, part.y, part.z], [part.sx, part.sy, part.sz], bike);
    tube.quaternion.copy(part.q!);
  }
  for (const side of [-1, 1]) {
    const fork = segment(
      new THREE.Vector3(side * 0.08, 1.12, 0.56),
      new THREE.Vector3(side * 0.08, 0.5, 0.96),
      0.035,
    );
    const tube = mesh(cylinder, forkGold, [fork.x, fork.y, fork.z], [fork.sx, fork.sy, fork.sz], bike);
    tube.quaternion.copy(fork.q!);
  }
  mesh(cylinder, forkGold, [0, 1.27, -0.4], [0.045, 0.34, 0.045], bike);
  mesh(boxGeo, rubber, [0, 1.45, -0.42], [0.34, 0.09, 0.42], bike);
  mesh(boxGeo, metal, [0, 1.34, 0.62], [0.86, 0.055, 0.075], bike);
  mesh(cylinder, metal, [0, 0.55, -0.08], [0.04, 0.46, 0.04], bike).rotation.z = Math.PI / 2;
  // Rear suspension, linkage and drivetrain give the silhouette a modern trail-bike read.
  const shock = segment(
    new THREE.Vector3(0, 1.16, -0.28),
    new THREE.Vector3(0, 0.72, 0.04),
    0.045,
  );
  const shockMesh = mesh(cylinder, forkGold, [shock.x, shock.y, shock.z], [shock.sx, shock.sy, shock.sz], bike);
  shockMesh.quaternion.copy(shock.q!);
  const chainStay = segment(
    new THREE.Vector3(0, 0.55, -0.08),
    new THREE.Vector3(0, 0.5, -0.96),
    0.035,
  );
  const chainStayMesh = mesh(cylinder, charcoal, [chainStay.x, chainStay.y, chainStay.z], [chainStay.sx, chainStay.sy, chainStay.sz], bike);
  chainStayMesh.quaternion.copy(chainStay.q!);
  const chainring = mesh(geo(new THREE.TorusGeometry(0.18, 0.025, 5, 14)), metal, [0, 0.56, -0.08], [1, 1, 1], bike);
  chainring.rotation.y = Math.PI / 2;
  for (const side of [-1, 1])
    mesh(boxGeo, rubber, [side * 0.28, 0.55, -0.08], [0.28, 0.035, 0.12], bike);
  for (const end of [-1, 1]) {
    const rotor = mesh(geo(new THREE.TorusGeometry(0.23, 0.018, 4, 14)), metal, [0, 0.5, end * 0.96], [1, 1, 1], bike);
    rotor.rotation.y = Math.PI / 2;
  }

  // Skis read as separate planks with upturned tips and poles.
  const skiPlanks:THREE.Group[]=[];
  const skiBases:THREE.Mesh[]=[];
  const skiTips:THREE.Mesh[]=[];
  const skiSoleVisuals:SkiVisualSole[]=[];
  const skiSoleMeshes:THREE.Mesh[]=[];
  for (const side of [-1, 1]) {
    const plank=new THREE.Group();
    skis.add(plank);skiPlanks.push(plank);
    plank.position.x=side*.23;
    skiBases.push(mesh(boxGeo, skiMat, [0, 0.02, 0], [0.19, 0.065, 2.55], plank));
    const tip = mesh(boxGeo, skiMat, [0, 0.12, 1.36], [0.19, 0.06, 0.24], plank);
    tip.rotation.x = -0.42;
    skiTips.push(tip);
    const sole=new SkiVisualSole();skiSoleVisuals.push(sole);
    const skin=new THREE.Mesh(sole.geometry,skiMat);
    skin.castShadow=true;skin.receiveShadow=true;skin.visible=false;
    plank.add(skin);skiSoleMeshes.push(skin);
    mesh(boxGeo,charcoal,[0,.105,0],[.17,.13,.34],plank);
    mesh(cylinder, metal, [side * 0.61, 0.6, 0], [0.024, 1.15, 0.024], skis);
  }
  const skiFocus=new THREE.Vector3(),skiFootFocus=new THREE.Vector3();
  const bikeCameraFocus=new THREE.Vector3(),bikeScreenProbe=new THREE.Vector3();
  const skiProbe=new THREE.Vector3(),skiInverse=new THREE.Quaternion();
  const skiContacts=[createSkiContact(),createSkiContact()];
  const skiAnkle=new THREE.Vector3(),skiHip=new THREE.Vector3(),skiKnee=new THREE.Vector3(),skiBoneDirection=new THREE.Vector3();
  // The classic ski mode is authoritative. Deprecated V3 flags and query params cannot re-enable it.
  const skiPresentation=false;
  const skiKnees=legs.map(()=>mesh(boxGeo,dark,[0,0,0],[.19,.36,.23],bodyRoot));
  skiKnees.forEach(k=>{k.visible=false});
  const skiV3Enabled = false;
  let ride: SkiSimulation | null = null;
  let skiHalfpipe=new SkiHalfpipeQualification();
  let skiTricks=new SkiTrickQualification();
  let skiTrickNoticeUntil=0;
  // A successful *player-executed* aerial rotation deserves quiet feedback.
  // Never show a badge for an assisted animation or an incomplete landing.
  const skiTrickNotice=document.createElement("div");
  skiTrickNotice.setAttribute("role","status");
  skiTrickNotice.setAttribute("aria-live","polite");
  skiTrickNotice.setAttribute("aria-label","Landed skiing trick");
  skiTrickNotice.style.cssText="display:none;position:absolute;top:19%;left:50%;transform:translateX(-50%);z-index:8;pointer-events:none;max-width:86%;padding:9px 16px;border-radius:13px;background:#143443df;border:1px solid #e8f5f3a8;color:#fff;text-align:center;font:750 17px/1.3 system-ui,sans-serif;text-shadow:0 1px 2px #0b2535";
  host.appendChild(skiTrickNotice);
  let rideSnow: ReturnType<typeof renderedSnowHeight> | null = null;
  let runoutComplete=false;
  const skiCollision=(from:THREE.Vector3,to:THREE.Vector3)=>{
    const solids=ride?.phase==="air"?obstacles.filter(o=>o.topY===undefined||to.y<=o.topY+.45):groundedObstacles;
    return constrainMove(from,to,solids);
  };
  let tracks: SnowTracks | null = null;
  let tapTicks = 0;
  const skiInput = {...neutralSkiInput};
  const readSkiInput = () => {
    skiInput.jump = keys.has(" ") || tapTicks > 0;
    if(tapTicks > 0) tapTicks--;
    return skiInput;
  };
  function onSkiFace() {
    return skiV3Enabled && state.activity === "ski" && aquatic === "land" &&
      caveLayer === "surface" && galleryPhase === "outside" && bigAir.phase === "idle" &&
      !grind && !climb && !jetSki && !jetChoosing && discGolf.phase === "off" &&
      skimHeat.phase === "off" && (mountainHalfpipeApproachClearance(player) || (!!ride && !runoutComplete));
  }
  const skiAirRotation=new THREE.Quaternion();
  const skiAirBones=[...legs,...skiKnees].map(()=>({position:new THREE.Vector3(),rotation:new THREE.Quaternion(),scale:new THREE.Vector3()}));
  let skiPoseReady=false;

  const chalk = mesh(rockGeo, mat("#c4836d"), [0, 0.83, -0.35], [0.2, 0.2, 0.14], bodyRoot);
  board.visible = bike.visible = skis.visible = chalk.visible = false;
  // Shasta is defined from Sid's supplied photo set rather than a generic husky palette.
  // Keep the character-specific appearance data in shastaCharacter.ts so geometry,
  // texture blocking and future model upgrades share one source of truth.
  const shasta = new THREE.Group();shasta.name="Shasta avatar";
  shasta.rotation.order = "YXZ";
  scene.add(shasta);
  // Root follows ground, while the full-body pose rotates around Shasta's
  // approximate center of mass instead of spinning about his paws.
  const shastaPose=new THREE.Group(),shastaArt=new THREE.Group();
  shastaPose.position.y=.79;shastaArt.position.y=-.79;
  shastaPose.add(shastaArt);shasta.add(shastaPose);
  const shastaPalette = SHASTA_CHARACTER.palette;
  const shastaBodyGeo = geo(
    new THREE.SphereGeometry(
      1,
      SHASTA_CHARACTER.rendering.bodySegments,
      SHASTA_CHARACTER.rendering.bodyRings,
    ),
  );
  const shastaRockMat = mat(shastaPalette.creamWhite, {
    flatShading: false,
    roughness: 0.94,
  });
  const p = SHASTA_CHARACTER.proportions;
  const coat = SHASTA_CHARACTER.coat;
  const face = SHASTA_CHARACTER.face;

  const shastaRockParts: Instance[] = [
    // Cream-white base coat and underside.
    { x: 0, y: 0.78, z: -0.08, sx: p.torso.x, sy: p.torso.y, sz: p.torso.z, color: shastaPalette.creamWhite },
    { x: 0, y: 0.87, z: 0.43, sx: p.chest.x, sy: p.chest.y, sz: p.chest.z, color: shastaPalette.brightWhite },
    { x: 0, y: 1.08, z: 0.49, sx: 0.33, sy: 0.39, sz: 0.33, color: shastaPalette.brightWhite },
    { x: 0, y: 1.28, z: 0.59, sx: p.neck.x, sy: p.neck.y, sz: p.neck.z, color: shastaPalette.creamWhite },
    { x: 0, y: 1.43, z: 0.73, sx: p.head.x, sy: p.head.y, sz: p.head.z, color: shastaPalette.creamWhite },
    { x: 0, y: 1.36, z: 0.995, sx: p.muzzle.x, sy: p.muzzle.y, sz: p.muzzle.z, color: shastaPalette.brightWhite },

    // Shasta's warm saddle is concentrated along the upper back rather than
    // forming a dark generic husky mask across the whole body.
    { x: coat.saddleCenter.x, y: coat.saddleCenter.y, z: coat.saddleCenter.z, sx: coat.saddleCenter.sx, sy: coat.saddleCenter.sy, sz: coat.saddleCenter.sz, color: shastaPalette.warmTan },
    { x: coat.saddleSpine.x, y: coat.saddleSpine.y, z: coat.saddleSpine.z, sx: coat.saddleSpine.sx, sy: coat.saddleSpine.sy, sz: coat.saddleSpine.sz, color: shastaPalette.sable },
    { x: coat.shoulderTan.x, y: coat.shoulderTan.y, z: coat.shoulderTan.z, sx: coat.shoulderTan.sx, sy: coat.shoulderTan.sy, sz: coat.shoulderTan.sz, color: shastaPalette.lightTan },
    { x: 0, y: 0.91, z: -0.63, sx: 0.27, sy: 0.21, sz: 0.3, color: shastaPalette.lightTan },

    // Keep the forehead volume clean. Shasta's subtle tan facial coloration is
    // not modeled as extra geometry, which would incorrectly change his skull silhouette.
    { x: 0, y: face.noseY, z: face.noseZ, sx: 0.105, sy: 0.075, sz: 0.075, color: shastaPalette.pinkBrownNose },
  ];

  for (const side of [-1, 1]) {
    // Flat almond-shaped eye sockets sit on the curved head, not floating
    // spherical amber beads projecting past it. Low-key rims preserve the
    // familiar alert husky expression without large whites or bulky brows.
    shastaRockParts.push(
      { x: side * face.cheekX, y: face.cheekY, z: face.cheekZ, sx: p.cheek.x, sy: p.cheek.y, sz: p.cheek.z, color: shastaPalette.brightWhite },
      { x: side * face.eyeX, y: face.eyeY, z: face.rimZ,
        sx: face.rimRadius.x, sy: face.rimRadius.y, sz: face.rimRadius.z, color: shastaPalette.eyeRim },
      { x: side * face.eyeX, y: face.eyeY, z: face.irisZ,
        sx: face.irisRadius.x, sy: face.irisRadius.y, sz: face.irisRadius.z, color: shastaPalette.amberEye },
      { x: side * face.eyeX, y: face.eyeY, z: face.pupilZ,
        sx: face.pupilRadius.x, sy: face.pupilRadius.y, sz: face.pupilRadius.z, color: shastaPalette.pupil },
    );
  }

  // Observed relaxed panting and bright alert expression, with an actual
  // small mouth/tongue rather than a permanently expressionless snout.
  const shastaMouthIndex=shastaRockParts.length;
  shastaRockParts.push({x:0,y:1.267,z:1.16,
    sx:.116,sy:.043,sz:.07,color:"#51433e"});
  const shastaTongueIndex=shastaRockParts.length;
  shastaRockParts.push({x:0,y:1.235,z:1.205,
    sx:.058,sy:.023,sz:.082,color:"#c58b89"});
  const shastaHeadIndices=[
    4,5,10,11,12,13,14,15,16,17,18,shastaMouthIndex,shastaTongueIndex,
  ];
  // Four compact, rounded paws only. No toe lobes, hock spheres or knee
  // blobs: the clean low-poly silhouette matches the simple leg columns.
  const pawInstanceIndices:number[]=[];
  for(const side of [-1,1])for(const fore of [-1,1]){
    pawInstanceIndices.push(shastaRockParts.length);
    shastaRockParts.push({
      x:side*.2,y:.06,z:fore*.44+.018,
      sx:p.paw.x,sy:p.paw.y,sz:p.paw.z,
      color:shastaPalette.brightWhite,
    });
  }
  const shastaRockMesh = instances(shastaBodyGeo, shastaRockMat, shastaRockParts, true, shastaArt);

  const shastaEarParts: Instance[] = [];
  for (const side of [-1, 1]) {
    shastaEarParts.push(
      {
        x: side * 0.18,
        y: 1.82,
        z: 0.69,
        sx: p.ear.x,
        sy: p.ear.y,
        sz: p.ear.z,
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -side * 0.075)),
        color: shastaPalette.warmTan,
      },
      {
        x: side * 0.18,
        y: 1.81,
        z: 0.73,
        sx: 0.062,
        sy: 0.235,
        sz: 0.072,
        color: shastaPalette.innerEar,
      },
    );
  }
  const shastaEarMesh=instances(cone,mat(shastaPalette.creamWhite),
    shastaEarParts,true,shastaArt);
  const shastaHeadPivot=new THREE.Vector3(0,1.25,.58);
  const shastaHeadPos=new THREE.Vector3(),shastaHeadQuat=new THREE.Quaternion(),
    shastaEarQuat=new THREE.Quaternion();

  const shastaCylinderParts:Instance[]=[];
  const shastaLegs:{
    x:number;z:number;legIndex:number;pawIndex:number;
  }[]=[];
  let legIndex=0;
  for(const side of [-1,1])for(const fore of [-1,1]){
    const index=shastaCylinderParts.length;
    // Same lateral scale as the compact paw, visually one continuous limb.
    shastaCylinderParts.push({
      x:side*.2,y:.4,z:fore*.44,
      sx:p.paw.x,sy:.75,sz:.086,
      color:fore>0?shastaPalette.creamWhite:shastaPalette.brightWhite,
    });
    shastaLegs.push({
      x:side*.2,z:fore*.44,legIndex:index,
      pawIndex:pawInstanceIndices[legIndex],
    });
    legIndex++;
  }

  // Warm tail base transitions into Shasta's broad cream-white plume.
  shastaCylinderParts.push({
    x: 0,
    y: 1.0,
    z: -0.73,
    sx: 0.11,
    sy: 0.33,
    sz: 0.11,
    q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.62, 0, 0)),
    color: shastaPalette.warmTan,
  });
  const shastaLimbUp=new THREE.Vector3(0,1,0);
  const shastaLimbDir=new THREE.Vector3();
  const shastaCylinderMesh = instances(
    cylinder,
    mat(shastaPalette.creamWhite),
    shastaCylinderParts,
    true,
    shastaArt,
  );

  // Photo-matched tail: six hidden control points drive one continuous plume
  // that drops behind the hips, broadens through the middle, then curls softly
  // outward. Vertex colors transition from Shasta's warm tail base into his
  // cream-white plume without adding another draw call.
  const shastaTail = new THREE.Group();
  shastaTail.position.set(0, 1.0, -0.72);
  shastaArt.add(shastaTail);
  const tailPivotY = 1.0;
  const tailPivotZ = -0.72;
  const tailCurve = new THREE.CatmullRomCurve3(
    SHASTA_CHARACTER.tail.plume.map(
      (part) =>
        new THREE.Vector3(
          part.x,
          part.y - tailPivotY,
          part.z - tailPivotZ,
        ),
    ),
    false,
    "centripetal",
  );
  const tailTubularSegments = 20;
  const tailRadialSegments = 7;
  const tailGeometry = geo(
    new THREE.TubeGeometry(
      tailCurve,
      tailTubularSegments,
      0.17,
      tailRadialSegments,
      false,
    ),
  );
  const tailPosition = tailGeometry.getAttribute("position") as THREE.BufferAttribute;
  const tailColors = new Float32Array(tailPosition.count * 3);
  const tailBaseColor = new THREE.Color(shastaPalette.warmTan);
  const tailMidColor = new THREE.Color(shastaPalette.creamWhite);
  const tailTipColor = new THREE.Color(shastaPalette.brightWhite);
  const tailCenter = new THREE.Vector3();
  const tailVertex = new THREE.Vector3();
  const verticesPerTailRing = tailRadialSegments + 1;
  for (let ring = 0; ring <= tailTubularSegments; ring++) {
    const t = ring / tailTubularSegments;
    tailCurve.getPointAt(t, tailCenter);
    // Broadest around the middle of the plume; narrower at the rump and tip.
    const plumeScale = 0.78 + Math.sin(Math.PI * t) * 0.38;
    const color =
      t < 0.45
        ? tailBaseColor.clone().lerp(tailMidColor, t / 0.45)
        : tailMidColor.clone().lerp(tailTipColor, (t - 0.45) / 0.55);
    for (let radial = 0; radial <= tailRadialSegments; radial++) {
      const index = ring * verticesPerTailRing + radial;
      tailVertex.fromBufferAttribute(tailPosition, index);
      tailVertex.sub(tailCenter).multiplyScalar(plumeScale).add(tailCenter);
      tailPosition.setXYZ(index, tailVertex.x, tailVertex.y, tailVertex.z);
      tailColors[index * 3] = color.r;
      tailColors[index * 3 + 1] = color.g;
      tailColors[index * 3 + 2] = color.b;
    }
  }
  tailPosition.needsUpdate = true;
  tailGeometry.setAttribute("color", new THREE.BufferAttribute(tailColors, 3));
  tailGeometry.computeVertexNormals();
  const shastaTailMesh = mesh(
    tailGeometry,
    mat("#ffffff", { vertexColors: true }),
    [0, 0, 0],
    [1, 1, 1],
    shastaTail,
  );
  shastaTailMesh.castShadow = false;
  // The tubular tail is open at both ends, so the white end-cap was
  // literally missing despite the plume having white vertex colors.
  // Close it with an overlapping ellipsoid that follows the tail pivot.
  const tailTipPoint=tailCurve.getPointAt(1);
  const tailTipTangent=tailCurve.getTangentAt(.995).normalize();
  const shastaTailTip=mesh(
    shastaBodyGeo,mat(shastaPalette.brightWhite,{roughness:.94}),
    [tailTipPoint.x+tailTipTangent.x*.064,
      tailTipPoint.y+tailTipTangent.y*.064,
      tailTipPoint.z+tailTipTangent.z*.064],
    [.143,.194,.143],shastaTail,
  );
  shastaTailTip.quaternion.setFromUnitVectors(
    new THREE.Vector3(0,1,0),tailTipTangent,
  );
  shastaTailTip.castShadow=false;
  canvas.dataset.shastaTailTip="closed-white";
  shastaTail.rotation.z = SHASTA_CHARACTER.tail.restAngleZ;
  shastaTail.rotation.y = SHASTA_CHARACTER.tail.restAngleY;

  // Ground-level snow scatter reuses one tiny instanced draw call. Puffs are
  // only visible during the alpine zoom/run/roll event, never during fetch.
  const snowPuffGeo=geo(new THREE.IcosahedronGeometry(1,0));
  const snowPuffMat=mat("#eff8f6",{transparent:true,opacity:.66,depthWrite:false});
  const snowPuffs=instances(snowPuffGeo,snowPuffMat,
    Array.from({length:12},()=>({x:0,y:-100,z:0,sx:.1,sy:.06,sz:.1})),false);
  snowPuffs.frustumCulled=false;
  snowPuffs.visible=false;
  // Default World Mode shows Shasta without accessories so his natural coat and
  // body silhouette remain unobstructed.

  canvas.dataset.shastaSex = SHASTA_CHARACTER.identity.sex;
  canvas.dataset.shastaProfile = `${SHASTA_CHARACTER.identity.type}:${SHASTA_CHARACTER.identity.build}`;
  canvas.dataset.shastaTailParts = String(SHASTA_CHARACTER.tail.plume.length);
  canvas.dataset.shastaEye = shastaPalette.amberEye;
  canvas.dataset.shastaNose = shastaPalette.pinkBrownNose;
  canvas.dataset.shastaProfileVersion = SHASTA_CHARACTER.rendering.profileVersion;
  canvas.dataset.shastaTailStyle = SHASTA_CHARACTER.rendering.tailStyle;
  canvas.dataset.shastaHarness = String(SHASTA_CHARACTER.accessories.harnessInWorld);
  // Lightweight exact-build browser audit contract; no debug teleport paths.
  canvas.dataset.desertLapLength = DESERT_TRACK_LENGTH.toFixed(3);
  canvas.dataset.desertGapCount = String(DESERT_JUMPS.filter(j=>j.kind==="gap").length);
  canvas.dataset.desertBypasses = "2";

  // A barely visible paw-print detour; the dog heads here when you approach.
  const prints: Instance[] = [];
  for (let i = 0; i < 14; i++) {
    const x = 8 + i * 0.7,
      z = 19 + i * 0.22;
    prints.push({
      x,
      y: terrainHeight(x, z) + 0.035,
      z,
      sx: 0.08,
      sy: 0.025,
      sz: 0.13,
    });
  }
  instances(rockGeo, mat("#718266"), prints, false);

  // Land wildlife shares a small anatomical vocabulary instead of one generic
  // body + stick-tail silhouette. Heads, ears/crests and tail families are still
  // instanced across all animals so realism costs only a few draw calls.
  type CritterState = {
    kind: typeof LAND_WILDLIFE[number]["kind"];
    home: Point;
    point: Point;
    phase: number;
    heading: number;
    roam: number;
    speed: number;
    panicUntil:number;
    fleeFrom:Point|null;
    bodyScale: { x: number; y: number; z: number };
    headScale: { x: number; y: number; z: number };
    headForward: number;
    headLift: number;
    earScale: { x: number; y: number; z: number } | null;
    tailStyle: "plume" | "thin" | "puff" | "feather";
    tailLength: number;
    tailRadius: number;
  };
  const critters: CritterState[] = LAND_WILDLIFE.map((animal, i) => {
    const shape =
      animal.kind === "lizard"
        ? {
            bodyScale: { x: 0.11, y: 0.065, z: 0.34 },
            headScale: { x: 0.095, y: 0.07, z: 0.14 },
            headForward: 0.3,
            headLift: 0.015,
            earScale: null,
            tailStyle: "thin" as const,
            tailLength: 0.62,
            tailRadius: 0.024,
          }
        : animal.kind === "mouse"
          ? {
              bodyScale: { x: 0.12, y: 0.105, z: 0.19 },
              headScale: { x: 0.1, y: 0.095, z: 0.12 },
              headForward: 0.17,
              headLift: 0.035,
              earScale: { x: 0.045, y: 0.07, z: 0.04 },
              tailStyle: "thin" as const,
              tailLength: 0.46,
              tailRadius: 0.015,
            }
          : animal.kind === "woodrat"
            ? {
                bodyScale: { x: 0.17, y: 0.145, z: 0.25 },
                headScale: { x: 0.125, y: 0.12, z: 0.145 },
                headForward: 0.22,
                headLift: 0.045,
                earScale: { x: 0.052, y: 0.078, z: 0.046 },
                tailStyle: "thin" as const,
                tailLength: 0.52,
                tailRadius: 0.019,
              }
            : animal.kind === "rabbit"
              ? {
                  bodyScale: { x: 0.23, y: 0.27, z: 0.34 },
                  headScale: { x: 0.15, y: 0.17, z: 0.17 },
                  headForward: 0.3,
                  headLift: 0.12,
                  earScale: { x: 0.055, y: 0.28, z: 0.052 },
                  tailStyle: "puff" as const,
                  tailLength: 0.15,
                  tailRadius: 0.1,
                }
              : animal.kind === "quail"
                ? {
                    bodyScale: { x: 0.19, y: 0.2, z: 0.27 },
                    headScale: { x: 0.12, y: 0.13, z: 0.14 },
                    headForward: 0.22,
                    headLift: 0.1,
                    earScale: { x: 0.028, y: 0.15, z: 0.025 },
                    tailStyle: "feather" as const,
                    tailLength: 0.24,
                    tailRadius: 0.055,
                  }
                : {
                    bodyScale: { x: 0.18, y: 0.18, z: 0.29 },
                    headScale: { x: 0.125, y: 0.14, z: 0.155 },
                    headForward: 0.24,
                    headLift: 0.09,
                    earScale: { x: 0.048, y: 0.125, z: 0.043 },
                    tailStyle: "plume" as const,
                    tailLength: 0.64,
                    tailRadius: 0.115,
                  };
    return {
      kind: animal.kind,
      home: { ...animal.point },
      point: { ...animal.point },
      phase: i * 1.47 + random() * Math.PI,
      heading: random() * Math.PI * 2,
      roam: animal.roam,
      speed: animal.speed,
      panicUntil:0,
      fleeFrom:null,
      ...shape,
    };
  });
  const wildlifeMat = mat("#ffffff", { flatShading: false, roughness: 0.96 });
  const critterBodies = instances(
    shastaBodyGeo,
    wildlifeMat,
    critters.map((critter) => ({
      x: critter.point.x,
      y: terrainHeight(critter.point.x, critter.point.z) + critter.bodyScale.y,
      z: critter.point.z,
      sx: critter.bodyScale.x,
      sy: critter.bodyScale.y,
      sz: critter.bodyScale.z,
      color: LAND_WILDLIFE_COLORS[critter.kind],
    })),
    false,
  );
  const critterHeads = instances(
    shastaBodyGeo,
    wildlifeMat,
    critters.map((critter) => ({
      x: critter.point.x,
      y: terrainHeight(critter.point.x, critter.point.z) + critter.bodyScale.y + critter.headLift,
      z: critter.point.z,
      sx: critter.headScale.x,
      sy: critter.headScale.y,
      sz: critter.headScale.z,
      color: LAND_WILDLIFE_COLORS[critter.kind],
    })),
    false,
  );

  type CritterEarPart = { critterIndex: number; side: number; crest: boolean };
  const critterEarParts: CritterEarPart[] = [];
  critters.forEach((critter, critterIndex) => {
    if (!critter.earScale) return;
    if (critter.kind === "quail") {
      critterEarParts.push({ critterIndex, side: 0, crest: true });
    } else {
      critterEarParts.push(
        { critterIndex, side: -1, crest: false },
        { critterIndex, side: 1, crest: false },
      );
    }
  });
  const critterEarIndicesByCritter: number[][] = critters.map(() => []);
  critterEarParts.forEach((part, index) =>
    critterEarIndicesByCritter[part.critterIndex].push(index),
  );
  const critterEars = instances(
    cone,
    wildlifeMat,
    critterEarParts.map(({ critterIndex }) => {
      const critter = critters[critterIndex];
      const ear = critter.earScale!;
      return {
        x: critter.point.x,
        y: terrainHeight(critter.point.x, critter.point.z) + 0.4,
        z: critter.point.z,
        sx: ear.x,
        sy: ear.y,
        sz: ear.z,
        color: LAND_WILDLIFE_COLORS[critter.kind],
      };
    }),
    false,
  );

  type CritterEyePart = { critterIndex: number; side: -1 | 1 };
  const critterEyeParts: CritterEyePart[] = critters.flatMap((_, critterIndex) => [
    { critterIndex, side: -1 },
    { critterIndex, side: 1 },
  ]);
  const critterEyeIndicesByCritter: number[][] = critters.map(() => []);
  critterEyeParts.forEach((part, index) =>
    critterEyeIndicesByCritter[part.critterIndex].push(index),
  );
  const critterEyes = instances(
    shastaBodyGeo,
    mat("#201b17", { flatShading: false, roughness: 0.48 }),
    critterEyeParts.map(({ critterIndex }) => {
      const critter = critters[critterIndex];
      return {
        x: critter.point.x,
        y: terrainHeight(critter.point.x, critter.point.z) + 0.2,
        z: critter.point.z,
        sx: Math.max(0.012, critter.headScale.x * 0.12),
        sy: Math.max(0.012, critter.headScale.y * 0.11),
        sz: Math.max(0.009, critter.headScale.z * 0.08),
      };
    }),
    false,
  );

  const critterMuzzleColors: Record<typeof critters[number]["kind"], string> = {
    squirrel: "#a98a70",
    mouse: "#a59a8e",
    woodrat: "#91877c",
    lizard: "#829069",
    rabbit: "#c8baa4",
    quail: "#c79b52",
  };
  const critterMuzzleIndices = critters
    .map((critter, critterIndex) => ({ critter, critterIndex }))
    .filter(({ critter }) => critter.kind !== "quail")
    .map(({ critterIndex }) => critterIndex);
  const critterMuzzleInstanceByCritter = new Map<number, number>();
  critterMuzzleIndices.forEach((critterIndex, instanceIndex) =>
    critterMuzzleInstanceByCritter.set(critterIndex, instanceIndex),
  );
  const critterMuzzles = instances(
    shastaBodyGeo,
    mat("#ffffff", { flatShading: false, roughness: 0.96 }),
    critterMuzzleIndices.map((critterIndex) => {
      const critter = critters[critterIndex];
      return {
        x: critter.point.x,
        y: terrainHeight(critter.point.x, critter.point.z) + 0.2,
        z: critter.point.z,
        sx: 0.07,
        sy: 0.055,
        sz: 0.09,
        color: critterMuzzleColors[critter.kind],
      };
    }),
    false,
  );
  const critterBeakIndices = critters
    .map((critter, critterIndex) => ({ critter, critterIndex }))
    .filter(({ critter }) => critter.kind === "quail")
    .map(({ critterIndex }) => critterIndex);
  const critterBeakInstanceByCritter = new Map<number, number>();
  critterBeakIndices.forEach((critterIndex, instanceIndex) =>
    critterBeakInstanceByCritter.set(critterIndex, instanceIndex),
  );
  const critterBeaks = instances(
    cone,
    mat("#c79b52", { roughness: 0.92 }),
    critterBeakIndices.map((critterIndex) => ({
      x: critters[critterIndex].point.x,
      y: terrainHeight(
        critters[critterIndex].point.x,
        critters[critterIndex].point.z,
      ) + 0.2,
      z: critters[critterIndex].point.z,
      sx: 0.045,
      sy: 0.1,
      sz: 0.045,
    })),
    false,
  );

  type CritterLegPart = {
    critterIndex: number;
    side: -1 | 1;
    fore: -1 | 0 | 1;
  };
  const critterLegParts: CritterLegPart[] = [];
  critters.forEach((critter, critterIndex) => {
    if (critter.kind === "quail") {
      critterLegParts.push(
        { critterIndex, side: -1, fore: 0 },
        { critterIndex, side: 1, fore: 0 },
      );
    } else {
      for (const side of [-1, 1] as const)
        for (const fore of [-1, 1] as const)
          critterLegParts.push({ critterIndex, side, fore });
    }
  });
  const critterLegIndicesByCritter: number[][] = critters.map(() => []);
  critterLegParts.forEach((part, index) =>
    critterLegIndicesByCritter[part.critterIndex].push(index),
  );
  const critterLegs = instances(
    cylinder,
    wildlifeMat,
    critterLegParts.map(({ critterIndex }) => {
      const critter = critters[critterIndex];
      const legHeight =
        critter.kind === "lizard"
          ? 0.07
          : critter.kind === "mouse"
            ? 0.09
            : critter.kind === "woodrat"
              ? 0.11
              : critter.kind === "rabbit"
                ? 0.18
                : critter.kind === "quail"
                  ? 0.16
                  : 0.13;
      const legRadius =
        critter.kind === "rabbit" ? 0.035 : critter.kind === "quail" ? 0.021 : 0.026;
      return {
        x: critter.point.x,
        y: terrainHeight(critter.point.x, critter.point.z) + legHeight * 0.5,
        z: critter.point.z,
        sx: legRadius,
        sy: legHeight,
        sz: legRadius,
        color: LAND_WILDLIFE_COLORS[critter.kind],
      };
    }),
    false,
  );

  type CritterPlumePart = { critterIndex: number; segment: number; segments: number };
  const critterPlumeParts: CritterPlumePart[] = [];
  type CritterThinTailPart = { critterIndex: number; segment: number; segments: number };
  const critterThinTailParts: CritterThinTailPart[] = [];
  critters.forEach((critter, critterIndex) => {
    if (critter.tailStyle === "thin") {
      for (let segment = 0; segment < 3; segment++)
        critterThinTailParts.push({ critterIndex, segment, segments: 3 });
    } else {
      const segments = critter.tailStyle === "plume" ? 4 : critter.tailStyle === "feather" ? 2 : 1;
      for (let segment = 0; segment < segments; segment++)
        critterPlumeParts.push({ critterIndex, segment, segments });
    }
  });
  const critterPlumeIndicesByCritter: number[][] = critters.map(() => []);
  critterPlumeParts.forEach((part, index) =>
    critterPlumeIndicesByCritter[part.critterIndex].push(index),
  );
  const critterThinTailIndicesByCritter: number[][] = critters.map(() => []);
  critterThinTailParts.forEach((part, index) =>
    critterThinTailIndicesByCritter[part.critterIndex].push(index),
  );
  const critterPlumes = instances(
    shastaBodyGeo,
    wildlifeMat,
    critterPlumeParts.map(({ critterIndex, segment, segments }) => {
      const critter = critters[critterIndex];
      const fraction = (segment + 1) / segments;
      return {
        x: critter.point.x,
        y: terrainHeight(critter.point.x, critter.point.z) + 0.15,
        z: critter.point.z,
        sx: critter.tailRadius * (1.45 - fraction * 0.45),
        sy: critter.tailRadius * (1.7 - fraction * 0.35),
        sz: (critter.tailLength / segments) * 0.78,
        color: LAND_WILDLIFE_COLORS[critter.kind],
      };
    }),
    false,
  );
  const critterThinTails = instances(
    cylinder,
    wildlifeMat,
    critterThinTailParts.map(({ critterIndex, segment, segments }) => {
      const critter = critters[critterIndex];
      const taper = 1 - segment / (segments * 1.15);
      return {
        x: critter.point.x,
        y: terrainHeight(critter.point.x, critter.point.z) + 0.1,
        z: critter.point.z,
        sx: critter.tailRadius * taper,
        sy: critter.tailLength / segments,
        sz: critter.tailRadius * taper,
        color: LAND_WILDLIFE_COLORS[critter.kind],
      };
    }),
    false,
  );
  canvas.dataset.landWildlife = String(critters.length);
  canvas.dataset.landWildlifeStyle = "anatomical-v4";

  // --- Cold-water kelp forest -------------------------------------------------
  // Reparent all submerged detail under one visibility gate so land scenes do not
  // pay for hidden reef draw calls.
  const reefRoot = new THREE.Group();
  reefRoot.visible = false;
  scene.add(reefRoot);
  const reefRockMat = mat("#53645f");
  const kelpStemMat = mat("#726d2f");
  const kelpBladeMat = mat("#8a8135", { side: THREE.DoubleSide });
  const reefRocks: Instance[] = [];
  for (let i = 0; i < 58; i++) {
    const x = -74 + random() * 29, z = -24 + random() * 63;
    const floor = seaFloorHeight(x, z), size = 0.35 + random() * 1.45;
    const ry=random()*6;
    // Keep large boulders out of the short approach to the DIVE plaque.
    if(shrineDiveMarkerSightlineReserved({x,z},size*.72))continue;
    reefRocks.push({ x, y: floor + size * 0.35, z, sx: size, sy: size * 0.7, sz: size * 1.2, ry });
  }
  instances(rockGeo, reefRockMat, reefRocks, false, reefRoot);

  const kelpStems: Instance[] = [], kelpBlades: Instance[] = [];
  for (let i = 0; i < 34; i++) {
    const x = -70 + random() * 25, z = -22 + random() * 58;
    const floor = seaFloorHeight(x, z);
    const height = Math.max(2.3, SEA_SURFACE - floor - 0.5 - random() * 1.2);
    const reserved=shrineDiveMarkerSightlineReserved({x,z},.4);
    if(!reserved){
      kelpStems.push({
        x, y: floor + height / 2, z,
        sx: 0.055, sy: height, sz: 0.055,
      });
    }
    for (let blade = 0; blade < 4; blade++) {
      const y = floor + height * (0.42 + blade * 0.15);
      const a = blade * 1.7 + i;
      const length=.8+random()*.6;
      // Always consume the same PRNG samples even when skipping vegetation,
      // preserving all unrelated world placement after the kelp forest.
      if(reserved)continue;
      kelpBlades.push({
        x: x + Math.cos(a) * 0.22,
        y,
        z: z + Math.sin(a) * 0.22,
        sx: 0.22,
        sy: length,
        sz: 0.13,
        ry: a,
      });
    }
  }
  instances(cylinder, kelpStemMat, kelpStems, false, reefRoot);
  const kelpBladeGeo = geo(createFoliageBladeGeometry());
  instances(kelpBladeGeo, kelpBladeMat, kelpBlades, false, reefRoot);

  function makeFish(kind: "anchovy" | "rockfish", color: string, size: number) {
    const group = new THREE.Group();
    mesh(geo(createFishGeometry(kind, color)), mat("#ffffff", { vertexColors: true, flatShading: false, roughness: 0.88 }), [0, 0, 0], [size, size, size], group);
    reefRoot.add(group);
    return group;
  }
  const reefSwimmers: { object: THREE.Group; radius: number; speed: number; phase: number; baseY: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const kind = i < 3 ? "anchovy" : "rockfish";
    const color =
      kind === "anchovy"
        ? i % 2 ? "#b7cad0" : "#8fb7c4"
        : i % 2 ? "#d07c3b" : "#c69b52";
    const fish = makeFish(kind, color, kind === "anchovy" ? 0.3 + random() * 0.12 : 0.42 + random() * 0.16);
    const radius = 5 + random() * 17, phase = random() * Math.PI * 2;
    reefSwimmers.push({ object: fish, radius, speed: 0.16 + random() * 0.16, phase, baseY: -3.2 - random() * 4.2 });
  }
  // Leopard sharks use a smooth fusiform body, tapered snout, paired fins and
  // recognizable dark saddle/spot accents rather than a faceted stone shape.
  const sharks: THREE.Group[] = [];
  for (let i = 0; i < 2; i++) {
    const shark = new THREE.Group();
    mesh(geo(createSharkGeometry("leopard")), mat("#ffffff", { vertexColors: true, flatShading: false, roughness: 0.86 }), [0, 0, 0], [1, 1, 1], shark);
    reefRoot.add(shark);
    sharks.push(shark);
  }

  // A curved wing outline gives rays a recognizable organic planform while
  // remaining a single low-cost surface.
  const rayGeo = geo(createRayWingGeometry());
  const rayOriginal = new Float32Array(rayGeo.attributes.position.array);
  if (rayGeo.boundingSphere) rayGeo.boundingSphere.radius += 0.16;
  const rays: THREE.Group[] = [];
  for (let i = 0; i < 2; i++) {
    const rayGroup = new THREE.Group();
    const rayMat = mat("#687d78", {
      side: THREE.DoubleSide,
      flatShading: false,
      roughness: 0.9,
    });
    const rayBody = mesh(rayGeo, rayMat, [0, 0, 0], [1.18, 0.95, 1], rayGroup);
    rayBody.rotation.x = Math.PI / 2;
    mesh(shastaBodyGeo, rayMat, [0, 0.045, 0.12], [0.28, 0.1, 0.58], rayGroup);
    const rayTail = segment(
      new THREE.Vector3(0, 0, -0.58),
      new THREE.Vector3(0, -0.015, -2.15),
      0.028,
    );
    const tailMesh = mesh(
      cylinder,
      mat("#566d68"),
      [rayTail.x, rayTail.y, rayTail.z],
      [rayTail.sx, rayTail.sy, rayTail.sz],
      rayGroup,
    );
    tailMesh.quaternion.copy(rayTail.q!);
    reefRoot.add(rayGroup);
    rays.push(rayGroup);
  }

  // Octopus, eel and jelly silhouettes use smooth bodies and batched appendages.
  const octopuses: THREE.Group[] = [];
  for (let i = 0; i < 1; i++) {
    const o = new THREE.Group();
    const octMat = mat("#b66c58", { flatShading: false, roughness: 0.92 });
    mesh(shastaBodyGeo, octMat, [0, 0.4, 0], [0.33, 0.46, 0.31], o);
    mesh(shastaBodyGeo, octMat, [0, 0.14, 0.03], [0.39, 0.23, 0.37], o);
    const octEyeMat = mat("#171514", { roughness: 0.42 });
    for (const side of [-1, 1])
      mesh(
        shastaBodyGeo,
        octEyeMat,
        [side * 0.18, 0.44, 0.24],
        [0.045, 0.035, 0.026],
        o,
      );
    const tentacles: Instance[] = [];
    for (let arm = 0; arm < 8; arm++) {
      const a = (arm * Math.PI) / 4;
      const root = new THREE.Vector3(Math.cos(a) * 0.12, 0.1, Math.sin(a) * 0.12);
      const mid = new THREE.Vector3(
        Math.cos(a + 0.12 * Math.sin(arm)) * 0.43,
        0.015,
        Math.sin(a + 0.12 * Math.sin(arm)) * 0.43,
      );
      const tip = new THREE.Vector3(
        Math.cos(a + 0.22 * Math.sin(arm + 1)) * 0.78,
        -0.055,
        Math.sin(a + 0.22 * Math.sin(arm + 1)) * 0.78,
      );
      tentacles.push(segment(root, mid, 0.058), segment(mid, tip, 0.038));
    }
    instances(cylinder, octMat, tentacles, false, o);
    const px = -46, pz = 8;
    o.position.set(px, seaFloorHeight(px, pz) + 0.32, pz);
    reefRoot.add(o);
    octopuses.push(o);
  }

  const eels: THREE.Group[] = [];
  for (let i = 0; i < 1; i++) {
    const eel = new THREE.Group();
    const eelMat = mat("#5b6c4c", { flatShading: false, roughness: 0.9 });
    const eelSegments: Instance[] = [];
    for (let segIndex = 0; segIndex < 7; segIndex++) {
      const taper = 1 - segIndex * 0.075;
      eelSegments.push({
        x: Math.sin(segIndex * 0.55) * 0.075,
        y: Math.sin(segIndex * 0.65) * 0.025,
        z: segIndex * 0.27,
        sx: 0.17 * taper,
        sy: 0.125 * taper,
        sz: 0.25,
      });
    }
    instances(shastaBodyGeo, eelMat, eelSegments, false, eel);
    const px = -49, pz = -1;
    eel.position.set(px, seaFloorHeight(px, pz) + 0.4, pz);
    reefRoot.add(eel);
    eels.push(eel);
  }

  const jellyGeo = geo(
    new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
  );
  const jellies: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const jelly = new THREE.Group();
    const jellyMat = mat("#a7cad1", {
      transparent: true,
      opacity: 0.62,
      emissive: "#79aebd",
      emissiveIntensity: 0.12,
      flatShading: false,
    });
    mesh(jellyGeo, jellyMat, [0, 0, 0], [0.42, 0.28, 0.42], jelly);
    const tentacles: Instance[] = [-1, 0, 1].map((t) => ({
      x: t * 0.12,
      y: -0.38,
      z: 0,
      sx: 0.018,
      sy: 0.72,
      sz: 0.018,
    }));
    instances(cylinder, jellyMat, tentacles, false, jelly);
    reefRoot.add(jelly);
    jellies.push(jelly);
  }

  // Purple urchins get a spherical core plus instanced radial spines so they
  // read as urchins rather than decorative purple stones.
  const urchins: Instance[] = [], urchinSpines: Instance[] = [];
  for (let i = 0; i < 28; i++) {
    const x = -72 + random() * 26, z = -21 + random() * 57;
    const y = seaFloorHeight(x, z) + 0.15;
    urchins.push({ x, y, z, sx: 0.18, sy: 0.18, sz: 0.18 });
    for (let spike = 0; spike < 6; spike++) {
      const angle = (spike / 6) * Math.PI * 2 + i * 0.4;
      urchinSpines.push(
        segment(
          new THREE.Vector3(x, y + 0.03, z),
          new THREE.Vector3(
            x + Math.cos(angle) * 0.28,
            y + (spike % 2 ? 0.22 : 0.1),
            z + Math.sin(angle) * 0.28,
          ),
          0.018,
        ),
      );
    }
  }
  const urchinMat = mat("#72527e");
  instances(rockGeo, urchinMat, urchins, false, reefRoot);
  instances(cylinder, urchinMat, urchinSpines, false, reefRoot);

  const seaFans: Instance[] = [], cupCorals: Instance[] = [];
  for (let i = 0; i < 16; i++) {
    const x = -68 + random() * 20, z = -18 + random() * 52;
    const floor = seaFloorHeight(x, z);
    for (let branch = 0; branch < 4; branch++) {
      const a = (branch - 1.5) * 0.35;
      seaFans.push(segment(
        new THREE.Vector3(x, floor + 0.05, z),
        new THREE.Vector3(x + Math.sin(a) * 0.8, floor + 0.8 + random() * 0.55, z + Math.cos(a) * 0.15),
        0.035,
      ));
    }
    cupCorals.push({ x: x + 0.8, y: floor + 0.18, z: z + 0.6, sx: 0.18, sy: 0.35, sz: 0.18, ry: i });
  }
  instances(cylinder, mat("#b25f4e"), seaFans, false, reefRoot);
  instances(poppyCup, mat("#e6a264", { side: THREE.DoubleSide }), cupCorals, false, reefRoot);

  // One low-cost mote field gives the water column depth and motion without a
  // postprocessing pass or texture download.
  const reefMotePositions = new Float32Array(150 * 3);
  for (let i = 0; i < 150; i++) {
    const x = -66 + random() * 24;
    const z = -17 + random() * 48;
    const floor = seaFloorHeight(x, z);
    const y = floor + 0.7 + random() * Math.max(0.8, SEA_SURFACE - floor - 1.3);
    reefMotePositions.set([x, y, z], i * 3);
  }
  const reefMoteGeo = geo(new THREE.BufferGeometry());
  reefMoteGeo.setAttribute("position", new THREE.BufferAttribute(reefMotePositions, 3));
  const reefMoteMat = new THREE.PointsMaterial({
    color: "#c9eef0",
    size: 0.055,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  materials.add(reefMoteMat);
  const reefMotes = new THREE.Points(reefMoteGeo, reefMoteMat);
  reefRoot.add(reefMotes);
  canvas.dataset.reefSpecies = "8";

  // --- Warm-water Society Islands-inspired lagoon -----------------------------
  // This second reef lives on the island's east shelf and stays fully culled while
  // the player is in the California kelp coast. Most detail is instanced so adding
  // coral/fish density costs instances rather than draw calls.
  const tropicalReefRoot = new THREE.Group();
  tropicalReefRoot.visible = false;
  scene.add(tropicalReefRoot);

  const reefGarden = createReefGarden(tropicalReefRoot);
  const marineSchools = createMarineSchools(reefRoot,tropicalReefRoot);
  // The southern volcanic arch is not part of the original kelp/lagoon reefs.
  // Visibility is explicitly limited to swimming inside the south channel.
  const southPassageRoot=new THREE.Group();
  southPassageRoot.visible=false;
  southPassageRoot.name="eagle-ray-passage-southern-offshore";
  scene.add(southPassageRoot);
  const rayPassage=createRayPassage(southPassageRoot);
  const southChannelLife=createSouthChannelLife(southPassageRoot);
  const southEcology=createSouthCoastalEcology(southPassageRoot);
  canvas.dataset.rayPassage=String(rayPassage.count);
  canvas.dataset.eagleFever=String(rayPassage.feverCount);
  canvas.dataset.eagleFeverVisible=String(rayPassage.visibleFeverCount);
  canvas.dataset.southReefFish=String(southChannelLife.counts.fish);
  canvas.dataset.southCoastalDrawCalls=String(southEcology.draws);
  const goldenTridents = createWorldTridents(reefRoot,tropicalReefRoot);
  const shrineCorals=createShrineCoralWayfinding(reefRoot);
  const mossCanyonReef=createMossCanyonReef(reefRoot);
  canvas.dataset.mossCanyonRocks=String(mossCanyonReef.rockCount);
  canvas.dataset.mossCanyonCorals=String(mossCanyonReef.coralCount);
  canvas.dataset.mossCanyonAnemones=String(mossCanyonReef.anemoneCount);
  canvas.dataset.shrineCoralArrows=String(shrineCorals.count);
  canvas.dataset.shrineCoralColonies=String(shrineCorals.colonyCount);
  canvas.dataset.shrineDiveCue=shrineCorals.diveMarker.text;
  canvas.dataset.shrineDiveCueSegments=String(shrineCorals.diveMarker.segmentCount);
  canvas.dataset.westernTridentRelocated="true";
  canvas.dataset.schoolingFish = String(marineSchools.count);
  canvas.dataset.goldenTridents = String(goldenTridents.count);


  type TropicalFishState = {
    centerX: number;
    centerZ: number;
    radiusX: number;
    radiusZ: number;
    baseY: number;
    speed: number;
    phase: number;
    size: number;
    color: string;
    bodyX: number;
    bodyY: number;
    bodyZ: number;
  };
  const tropicalFishPalette = [
    "#f0c84b",
    "#5eb8cb",
    "#6b73c9",
    "#e57f55",
    "#75b86d",
    "#e9e1c2",
    "#9d63bd",
  ];
  const tropicalFishStates: TropicalFishState[] = Array.from(
    { length: 34 },
    (_, i) => {
      const centerZ = -15 + (i % 7) * 8 + random() * 3;
      const centerX = eastCoastlineX(centerZ) + 9 + random() * 9;
      const shape = i % 3;
      const proportions =
        shape === 0
          ? { bodyX: 0.3, bodyY: 0.2, bodyZ: 1.15 } // slender fusiform
          : shape === 1
            ? { bodyX: 0.48, bodyY: 0.42, bodyZ: 0.78 } // deep-bodied reef fish
            : { bodyX: 0.4, bodyY: 0.27, bodyZ: 0.94 }; // general oval
      return {
        centerX,
        centerZ,
        radiusX: 1.7 + random() * 5.2,
        radiusZ: 2.4 + random() * 6.6,
        baseY: -2.8 - random() * 4.8,
        speed: 0.18 + random() * 0.24,
        phase: random() * Math.PI * 2,
        size: 0.22 + random() * 0.34,
        color: tropicalFishPalette[i % tropicalFishPalette.length],
        ...proportions,
      };
    },
  );
  const tropicalFishBodies = instances(
    geo(createFishBodyGeometry()),
    mat("#ffffff", { flatShading: false, roughness: 0.86 }),
    tropicalFishStates.map((fish) => ({
      x: fish.centerX,
      y: fish.baseY,
      z: fish.centerZ,
      sx: fish.size * fish.bodyX,
      sy: fish.size * fish.bodyY,
      sz: fish.size * fish.bodyZ,
      color: fish.color,
    })),
    false,
    tropicalReefRoot,
  );
  const tropicalFishTails = instances(
    geo(createCaudalFinGeometry()),
    mat("#ffffff"),
    tropicalFishStates.map((fish) => ({
      x: fish.centerX,
      y: fish.baseY,
      z: fish.centerZ - fish.size,
      sx: fish.size * (fish.bodyX * 0.58),
      sy: fish.size * (fish.bodyY * 1.5),
      sz: fish.size * 0.11,
      color: fish.color,
    })),
    false,
    tropicalReefRoot,
  );
  const tropicalFishDorsals = instances(
    geo(createDorsalFinGeometry()),
    mat("#ffffff"),
    tropicalFishStates.map((fish) => ({
      x: fish.centerX,
      y: fish.baseY + fish.size * fish.bodyY * 0.8,
      z: fish.centerZ - fish.size * 0.05,
      sx: fish.size * 0.07,
      sy: fish.size * (fish.bodyY * 0.9),
      sz: fish.size * 0.1,
      color: fish.color,
    })),
    false,
    tropicalReefRoot,
  );

  type TropicalFishPectoral = { fishIndex: number; side: -1 | 1 };
  const tropicalFishPectoralStates: TropicalFishPectoral[] =
    tropicalFishStates.flatMap((_, fishIndex) => [
      { fishIndex, side: -1 as const },
      { fishIndex, side: 1 as const },
    ]);
  const tropicalFishPectorals = instances(
    geo(createPectoralFinGeometry()),
    mat("#ffffff", { roughness: 0.9 }),
    tropicalFishPectoralStates.map(({ fishIndex }) => {
      const fish = tropicalFishStates[fishIndex];
      return {
        x: fish.centerX,
        y: fish.baseY,
        z: fish.centerZ,
        sx: fish.size * 0.055,
        sy: fish.size * fish.bodyX * 0.62,
        sz: fish.size * 0.05,
        color: fish.color,
      };
    }),
    false,
    tropicalReefRoot,
  );
  type TropicalFishEye = { fishIndex: number; side: number };
  const tropicalFishEyeStates: TropicalFishEye[] = tropicalFishStates.flatMap(
    (_, fishIndex) => [
      { fishIndex, side: -1 },
      { fishIndex, side: 1 },
    ],
  );
  const tropicalFishEyes = instances(
    shastaBodyGeo,
    mat("#172226", { flatShading: false, roughness: 0.6 }),
    tropicalFishEyeStates.map(({ fishIndex }) => {
      const fish = tropicalFishStates[fishIndex];
      return {
        x: fish.centerX,
        y: fish.baseY,
        z: fish.centerZ + fish.size * fish.bodyZ * 0.55,
        sx: fish.size * 0.045,
        sy: fish.size * 0.045,
        sz: fish.size * 0.03,
      };
    }),
    false,
    tropicalReefRoot,
  );

  type TropicalRay = {
    object: THREE.Group;
    kind: "manta" | "eagle" | "sting";
    radiusX: number;
    radiusZ: number;
    speed: number;
    phase: number;
    baseY: number;
  };
  const tropicalRays: TropicalRay[] = [];
  const coastalRayVisual=createCoastalRayVisual(scene,rayGeo,shastaBodyGeo,cylinder,cone);
  const coastalRayMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  function makeTropicalRay(
    kind: TropicalRay["kind"],
    color: string,
    radiusX: number,
    radiusZ: number,
    speed: number,
    phase: number,
    baseY: number,
  ) {
    const group = new THREE.Group();
    const scale =
      kind === "manta"
        ? { x: 2.25, z: 1.55 }
        : kind === "eagle"
          ? { x: 1.55, z: 1.18 }
          : { x: 1.15, z: 0.98 };
    const rayMat = mat(color, {
      side: THREE.DoubleSide,
      flatShading: false,
      roughness: 0.88,
    });
    const body = mesh(
      rayGeo,
      rayMat,
      [0, 0, 0],
      [scale.x, scale.z, 1],
      group,
    );
    body.rotation.x = Math.PI / 2;
    mesh(
      shastaBodyGeo,
      rayMat,
      [0, 0.045, 0.12],
      [
        kind === "manta" ? 0.4 : 0.3,
        kind === "manta" ? 0.12 : 0.1,
        kind === "manta" ? 0.68 : 0.52,
      ],
      group,
    );
    const tailLength = kind === "manta" ? 2.1 : kind === "eagle" ? 2.8 : 2.2;
    const rayTail = segment(
      new THREE.Vector3(0, 0, -0.55),
      new THREE.Vector3(0, 0, -tailLength),
      kind === "manta" ? 0.04 : 0.03,
    );
    const tailMesh = mesh(
      cylinder,
      mat(kind === "eagle" ? "#565f5b" : color),
      [rayTail.x, rayTail.y, rayTail.z],
      [rayTail.sx, rayTail.sy, rayTail.sz],
      group,
    );
    tailMesh.quaternion.copy(rayTail.q!);
    if (kind === "manta") {
      for (const side of [-1, 1]) {
        const lobe = mesh(cone, mat("#485b62"), [side * 0.3, 0.02, 0.72], [0.16, 0.34, 0.14], group);
        lobe.rotation.x = -Math.PI / 2;
      }
    } else if (kind === "eagle") {
      const spots: Instance[] = [];
      for (let i = 0; i < 9; i++)
        spots.push({
          x: (random() - 0.5) * 1.6,
          y: 0.035,
          z: (random() - 0.5) * 0.9,
          sx: 0.055,
          sy: 0.025,
          sz: 0.055,
        });
      instances(shastaBodyGeo, mat("#d8e1d5", { flatShading: false }), spots, false, group);
    }
    tropicalReefRoot.add(group);
    tropicalRays.push({ object: group, kind, radiusX, radiusZ, speed, phase, baseY });
  }
  makeTropicalRay("manta", "#526870", 8.5, 13.5, 0.075, 0.2, -5.4);
  makeTropicalRay("eagle", "#65716a", 7.2, 10.5, 0.095, 2.1, -4.2);
  makeTropicalRay("sting", "#a48e6b", 5.8, 8.2, 0.11, 4.0, -3.6);

  const tropicalSharks: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const shark = new THREE.Group();
    mesh(geo(createSharkGeometry("blacktip")), mat("#ffffff", { vertexColors: true, flatShading: false, roughness: 0.86 }), [0, 0, 0], [1, 1, 1], shark);
    tropicalReefRoot.add(shark);
    tropicalSharks.push(shark);
  }

  const tropicalMotePositions = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) {
    const z = -20 + random() * 58;
    const x = eastCoastlineX(z) + 4 + random() * 19;
    const floor = seaFloorHeight(x, z);
    tropicalMotePositions.set(
      [x, floor + 0.5 + random() * Math.max(0.8, SEA_SURFACE - floor - 1.0), z],
      i * 3,
    );
  }
  const tropicalMoteGeo = geo(new THREE.BufferGeometry());
  tropicalMoteGeo.setAttribute("position", new THREE.BufferAttribute(tropicalMotePositions, 3));
  const tropicalMoteMat = new THREE.PointsMaterial({
    color: "#e7f7e6",
    size: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  materials.add(tropicalMoteMat);
  const tropicalMotes = new THREE.Points(tropicalMoteGeo, tropicalMoteMat);
  tropicalReefRoot.add(tropicalMotes);
  canvas.dataset.lagoonSpecies = "8";
  canvas.dataset.coralForms = "9";
  canvas.dataset.marineWildlifeStyle = "anatomical-v3";

  // A tiny world-space bubble field follows the swimmer. The points rise independently
  // of the character's pitch so snorkeling/diving motion reads naturally.
  const bubblePositions = new Float32Array(36 * 3);
  const bubblePhase = Array.from({ length: 36 }, () => random() * 3);
  const bubbleOffset = Array.from({ length: 36 }, () => ({
    x: (random() - 0.5) * 0.8,
    z: (random() - 0.5) * 0.8,
  }));
  const bubbleGeo = geo(new THREE.BufferGeometry());
  bubbleGeo.setAttribute("position", new THREE.BufferAttribute(bubblePositions, 3));
  const bubbleMat = new THREE.PointsMaterial({
    color: "#e8fbff",
    size: 0.075,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  materials.add(bubbleMat);
  const bubbles = new THREE.Points(bubbleGeo, bubbleMat);
  scene.add(bubbles);
  bubbles.visible = false;

  // One draw call of local snowfall follows the player whenever ski mode is equipped.
  const snowPositions = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i++)
    snowPositions.set([(random() - 0.5) * 46, random() * 25, (random() - 0.5) * 46], i * 3);
  const snowGeo = geo(new THREE.BufferGeometry());
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({ color: "#ffffff", size: 0.16, transparent: true, opacity: 0.82 });
  materials.add(snowMat);
  const snowfall = new THREE.Points(snowGeo, snowMat);
  snowfall.visible = false;
  scene.add(snowfall);

  let state: State = {
    entered: false,
    paused: false,
    command: null,
    activity: "run",
    actionSerial: 0,
    challengeSerial: 0,
    bigAirSerial: 0,
    skiSpinSerial:0,
    skiSpinDegrees:180,
    sessionExitSerial:0,
    discGolfStartSerial:0,
    discGolfHoleIndex:0,
    discGolfShotSerial:0,
    discGolfShot:null,
    discGolfPreview:null,
    discGolfExitSerial:0,
    discGolfSwingStage:"idle",
    discGolfSwingAmount:0,
    waterAction: "dive",
    waterActionSerial: 0,
    skimCommandSerial: 0,
    skimCommand: "pickup",
    skimBoardIndex: 0,
  };
  let disposed = false,
    raf = 0,
    last = 0,
    elapsed = 0,
    lastSerial = -1;
  const frameSampler = new FrameSampler();
  const quality = new QualityController();
  const phaseSampler = new PhaseSampler();
  const critterPoseAt = new Float64Array(critters.length).fill(-Infinity);
  const perfAudit = new URLSearchParams(window.location.search).get("world-perf-audit")==="1";
  let wildlifePoses=0,wildlifeSkipped=0;
  let skiCameraYaw=0, skiCameraActive=false, skiLookUntil=0, snapSkiCamera=false;
  let yaw = 0.25,
    pitch = 0.32,
    zoom = 19;
  let player: Point = { ...SPAWN },
    destination: Point | null = null;
  let caveLayer: CaveLayer = "surface";
  let nativeScooter:NativeScooter|null=null;
  const scooterRigPool=createNativeScooterRigPool(scene);
  let nativeScooterRig:ReturnType<typeof scooterRigPool.acquire>|null=null;
  let lastScooterTrickSerial=0;
  let scooterHud:HTMLDivElement|null=null,lastScooterHudAt=-Infinity;
  let scooterStepPeak=0,scooterRigPeak=0;
  let scooterCamera=scooterCameraProfile(0);
  function stopScooter(notify=false){
    nativeScooter?.cancelInput();nativeScooter=null;scooterRigPool.release();nativeScooterRig=null;
    scooterHud?.remove();scooterHud=null;lastScooterHudAt=-Infinity;scooterStepPeak=0;scooterRigPeak=0;
    if(notify)callbacks.onScooterExit?.();
  }
  function scooterFree(){return !jetSki&&!jetChoosing&&discGolf.phase==="off"&&skimHeat.phase==="off"&&
    trial.phase!=="armed"&&trial.phase!=="running"&&bigAir.phase!=="armed"&&bigAir.phase!=="flying"&&!climb&&!grind&&!skateLoopRide&&!skateTunnelRide&&!skateRailGapRide;}
  function scooterAllowed(){
    if(!state.scooterRequested)return false;
    const safeSupport=!!nativeScooter||(scooterDrySupport(player)&&Math.abs(playerY-groundHeight(player))<.4);
    return canOwnScooter({requested:true,entered:state.entered,paused:state.paused,dry:aquatic==="land"&&safeSupport,surface:caveLayer==="surface"&&galleryPhase==="outside",free:scooterFree(),airborne:airHeight>.03||verticalSpeed>.1},!!nativeScooter);
  }

  let travel: Travel = { point: player, speed: 0, heading: { x: 0, z: -1 } };
  let airHeight = 0, verticalSpeed = 0, lastAction = 0, lastWaterAction = 0;
  let lastChallengeSerial=0, lastTrialUpdate=0;
  let lastBigAirSerial=0,lastBigAirUpdate=0,lastSessionExit=0;
  let lastSkiSpinSerial=0;
  let classicSkiSpin=initialClassicSkiSpin();
  let bigAir:BigAirState=idleBigAir();
  let discGolf:DiscGolfState=idleDiscGolf();
  let jetSki:JetSkiState|null=null;
  let jetRivals:JetSkiState[]=[];
  let jetMilestone='';
  let jetCountdown=0;
  let jetNoticeUntil=0;
  let jetSessionBest:number|null=null;
  let jetWakeSamples:JetSkiWakePoint[]=[];
  let jetWakeAccumulator=0;
  let selectedJetSki:"touring"|"sport"|"race"="sport";
  let jetRideMode:"race"|"free"="race";
  let jetChoosing=false;

  let skimHeat:SkimHeat=idleSkimHeat();
  let lastSkimCommand=0,lastSkimUpdate=0,skimNearby:number|null=null;
  let surfClock=0;
  const skimSupport=(p:Point,t:number)=>skimBoardContact(p,skimHeat.heading,t,
    SEA_SURFACE,q=>worldFloorHeight(q.x,q.z)).centerY;

  let discFetch=idleDiscGolfFetch();
  let lastDiscStart=0,lastDiscShot=0,lastDiscExit=0,lastDiscUpdate=0;
  let lastDiscPreview:DiscShot|null=null,lastPreviewTick=-Infinity;
  let lastDiscPreviewPhase=discGolf.phase;
  // Local camera-only state: it never mutates the simulation, scoring or lie.
  let discGolfIntro:{startedAt:number;reducedMotion:boolean}|null=null;
  let snapDiscCamera=false;
  let lastDiscCameraSolve:{
    desired:THREE.Vector3;focus:THREE.Vector3;position:THREE.Vector3;
    clear:boolean;adjusted:boolean;blocking:number;
  }|null=null;
  // Landmark arrival at the Redwood Grove and Fern Falls uses actual
  // geometry visibility. Cache poses to avoid scanning foliage every frame.
  let lastForestCameraSolve:{
    desired:THREE.Vector3;focus:THREE.Vector3;position:THREE.Vector3;
    clear:boolean;adjusted:boolean;blocking:number;
  }|null=null;
  let trial:TrialState={phase:"idle",nextGate:0,elapsedMs:0,splitsMs:[]};
  let rideBoost=initialRideBoost();
  let rideBoostNoticeUntil=0;
  let rideBoostNotice="";
  function resetRideBoost(){
    rideBoost=initialRideBoost();
    rideBoostNoticeUntil=0;rideBoostNotice="";
    rideAnnounce.textContent="";
    delete canvas.dataset.rideBoostLastShot;
    delete canvas.dataset.rideBoostAimAssist;
  }
  let aquatic: AquaticMode = "land", swimDepth = 0, targetDepth = 0;
  let galleryPhase:GalleryPhase="outside";
  // Cliff bunkers: null outside; "down"/"up" during the vine swing; "inside" while in a room.
  let bunker:{id:BunkerId;phase:"down"|"inside"|"up";t:number;start:{x:number;z:number;y:number}}|null=null;
  let bunkerPose:BunkerPose|null=null;
  const bunkerDiscoveryStable=createDiscoveryStabilizer();
  let lastBunkerAction=0;
  let lastNotifiedBunker="";
  let lastBunkerCameraKey="";
  let galleryReturn:GallerySwimPose|null=null;
  let galleryReturnedUntil=-Infinity;
  let galleryReturnVeilFrame=0;
  let lastGalleryCameraPhase:GalleryPhase="outside";
  let lastNotifiedGalleryPhase:GalleryPhase="outside";
  const gallerySlots=galleryPhotoSlots();
  let galleryFocusIndex:number|null=null;
  let climb: { from: Point; to: Point; fromY: number; toY: number; progress: number } | null = null;
  let grind: {
    log: GrindRail;
    t: number;
    direction: number;
    style: GrindStyle;
    mode: "skate" | "ski";
    covered: number;
  } | null = null;
  let lastRampAt = -10, lastRampId = "";
  const skateBestKey="sid-world:skate-line-best-v1";
  let skateTrick=idleSkateTrick(),skateWindupAt=-Infinity,skatePadPrimed=false;
  try {
    const saved=Number(window.localStorage.getItem(skateBestKey));
    if(Number.isFinite(saved)&&saved>=0)skateTrick.best=Math.min(saved,1e9);
  }catch{/* Persistent records remain optional in privacy-restricted browsers. */}
  function saveSkateBest(next:SkateTrickState){
    if(next.best<=skateTrick.best)return;
    try{window.localStorage.setItem(skateBestKey,String(next.best));}
    catch{/* Gameplay keeps its in-memory best. */}
  }
  let halfpipeStall:HalfpipeStall|null=null;
  let halfpipeStallCooldown=0;
  let stallVisual:{position:THREE.Vector3;rotation:THREE.Quaternion}|null=null;
  const stallControls=document.createElement("div");
  stallControls.setAttribute("aria-label","Halfpipe stall actions");
  stallControls.style.cssText="display:none;position:absolute;bottom:88px;left:50%;transform:translateX(-50%);z-index:12;gap:6px;padding:6px;border-radius:12px;background:#163d40e8;flex-wrap:wrap;justify-content:center;width:max-content;max-width:90%";
  host.appendChild(stallControls);
  function toggleStallEnd(){
    if(!halfpipeStall)return;
    halfpipeStall.kind=halfpipeStall.kind==="tail"?"nose":"tail";
    commitSkateTrick({...skateTrick,lastLabel:halfpipeStall.kind==="tail"?
      "Tail stall · Space for fakie":"Nose stall · Space to drop in"});
  }
  function stallGrind(style:"boardslide"|"fifty-fifty"){
    if(!halfpipeStall||state.paused||!state.entered)return;
    const rail=SKATE_PARK_RAILS.find(r=>r.id===`halfpipe-coping-${halfpipeStall!.side}`)!;
    grind={log:rail,t:THREE.MathUtils.clamp((player.z-rail.a.z)/(rail.b.z-rail.a.z),HALFPIPE_GRIND_END_MARGIN+.01,1-HALFPIPE_GRIND_END_MARGIN-.01),direction:1,style,mode:"skate",covered:0};
    halfpipeStall=null;halfpipeStallCooldown=elapsed+1.2;
    travel.speed=3.8;airHeight=verticalSpeed=0;
  }
  for(const [label,action] of [
    ["Tail / nose · N",toggleStallEnd],
    ["Boardslide · B",()=>stallGrind("boardslide")],
    ["Grind · G",()=>stallGrind("fifty-fifty")],
    ["Drop in",()=>popHalfpipeStall()],
  ] as const){
    const button=document.createElement("button");button.textContent=label;button.type="button";
    button.style.cssText="padding:8px;color:#fff;background:transparent;border:1px solid #ffffff55;border-radius:8px;cursor:pointer";
    button.onpointerdown=e=>e.stopPropagation();
    button.onclick=e=>{e.stopPropagation();if(state.paused)return;action();canvas.focus();};stallControls.appendChild(button);
  }

  let shastaRampSliding=false,shastaBellyBlend=0;
  let halfpipeCrouch=0;
  let halfpipeFacing:THREE.Vector3|null=null;
  let skateHasBeenAirborne=false,skatePadPushHeld=false,skateCarveLean=0;
  let skateAssistAttempts=0,skateResultAt=-Infinity,skateResultLabel="";
  let skateResultSerial=0,skateResultPoints=0;
  let skateBowlExits=0,skateLastTakeoff="";
  // Measured real touchdown, never inferred from the rim prediction.
  let skateBowlFlightActive=false,skateBowlLandings=0,skateBowlFailedLandings=0;
  let skateBowlLastLanding="",skateBowlLastLandingSpeed=0;
  let skateLoopRide:SkateLoopRide|null=null;
  let skateLoopEntries=0,skateLoopCompletions=0,lastSkateLoopEnd=-Infinity;
  let skateTunnelRide:SkateTunnelRide|null=null;
  let skateTunnelEntries=0,skateTunnelCompletions=0;
  let skateRailGapRide:SkateRailGapRide|null=null;
  let skateRailGapEntries=0,skateRailGapLandings=0;
  function commitSkateTrick(next:SkateTrickState){
    const previous=skateTrick;
    if(previous===next)return;
    if(Number.isFinite(next.lastLandedAt)&&next.lastLandedAt!==previous.lastLandedAt&&next.lastLabel){
      const bailed=next.bails>previous.bails;
      const awarded=next.combo<=1?next.points:next.points-previous.points;
      skateResultLabel=next.lastLabel;
      skateResultPoints=bailed?0:Math.max(0,Math.round(awarded));
      skateResultSerial++;
      skateResultName.textContent=bailed?"Almost!":next.lastLabel;
      skateResultDetail.textContent=bailed?"KEEP ROLLING":
        "+"+Math.max(0,Math.round(awarded))+" PTS"+
        (next.combo>1?"  ·  "+next.combo+"× LINE":"  ·  LANDED");
      skateResultAt=performance.now();
    }
    saveSkateBest(next);skateTrick=next;
  }
  let playerY = groundHeight(player);
  let rideRecovery=initialRideRecovery(player);
  let lastRideRecoveryAt=-Infinity;
  let rideFlightContinuity=false,lastFlightExitAt=-Infinity;
  // Single source of truth for mutually exclusive minigame entrances.
  const occupiedByOtherMode=(requested:WorldGameMode)=>
    !canStartWorldGame(requested,worldGameSession({
      jet:!!jetSki||jetChoosing,ski:bigAir.phase,disc:discGolf.phase,
      trial:trial.phase,skim:skimHeat.phase,
    }).activity);
  function clearChallengeResults(){
    // Explicitly starting another world activity never leaves an inverted
    // skateboard traversal waiting to resume after the next minigame.
    if(skateLoopRide||skateTunnelRide||skateRailGapRide){
      skateLoopRide=null;skateTunnelRide=null;skateRailGapRide=null;lastSkateLoopEnd=elapsed;
      airHeight=verticalSpeed=0;
    }
    if(bigAir.phase==="landed"||bigAir.phase==="missed"){
      bigAir=idleBigAir();callbacks.onBigAir(bigAir);
    }
    if(trial.phase==="complete"||trial.phase==="invalidated"){
      trial={phase:"idle",nextGate:0,elapsedMs:0,splitsMs:[]};callbacks.onChallenge(trial);
    }
  }
  function leaveWorldGames(){
    // The challenge ends immediately, but the skier must still obey gravity.
    const exitingFlight=bigAir.phase==="flying"||airHeight>.04;
    if(exitingFlight){
      rideFlightContinuity=true;lastFlightExitAt=elapsed;
    }
    const preservedAir=Math.max(airHeight,playerY-supportHeight(player),.05);
    const preservedVelocity=verticalSpeed;
    closeJetChooser();stopJetSki();
    bigAir=idleBigAir();callbacks.onBigAir(bigAir);
    trial={phase:"idle",nextGate:0,elapsedMs:0,splitsMs:[]};callbacks.onChallenge(trial);
    discFetch=idleDiscGolfFetch();discGolfIntro=null;
    discGolf=idleDiscGolf();callbacks.onDiscGolf(discGolf);
    skimHeat=idleSkimHeat();callbacks.onSkim(skimHeat);
    lastDiscCameraSolve=null;sceneryCamera.restore();
    clearInput();resetRideBoost();destination=null;climb=grind=null;
    skateLoopRide=null;skateTunnelRide=null;skateRailGapRide=null;lastSkateLoopEnd=elapsed;
    airHeight=exitingFlight?preservedAir:0;
    verticalSpeed=exitingFlight?preservedVelocity:0;
    travel={...travel,speed:exitingFlight?Math.min(travel.speed,12):0};
    if(isWater(player)&&jetSkiPierHeight(player)===null&&groveHalfpipeSurface(player)===null&&!exitingFlight){
      swimDepth=targetDepth=0;setAquaticMode("surface");playerY=SEA_SURFACE-.42;
    }else{
      setAquaticMode("land");
      if(!exitingFlight)playerY=supportHeight(player);
    }
    rideRecovery={...rideRecovery,blockedFor:0};
    canvas.focus({preventScroll:true});
  }
  function stopJetSki(){
    if(!jetSki)return;
    jetSki=null;jetRivals=[];jetMilestone="";
    callbacks.onJetSkiMode(false);
    jetRideMode="race";
    jetCountdown=0;jetNoticeUntil=0;jetNotice.style.display="none";
    jetWakeSamples=[];jetWakeAccumulator=0;
    jetTouchInput.throttle=0;jetTouchInput.steer=0;jetTouchInput.brake=false;
    jetBoostState.active=false;
    player={x:JET_SKI_PIER.rampEndX+1,z:JET_SKI_PIER.centerZ};
    playerY=groundHeight(player);
    travel={point:player,speed:0,heading:{x:1,z:0}};
    destination=null;
    // Release held throttle/turn keys when ownership returns to walking.
    // Otherwise docking while holding W can immediately run off the pier.
    clearInput();
    jetHud.style.display="none";
    canvas.dataset.jetSkiStatus="docked";
    canvas.focus({preventScroll:true});
  }
  function closeJetChooser(){
    jetChoosing=false;
    jetChooser.hidden=true;
    canvas.dataset.jetSkiChooser="closed";
    callbacks.onJetSkiMode(false);
    keys.clear();
    canvas.focus({preventScroll:true});
  }
  function openJetChooser(){
    if(!state.entered||state.paused||jetSki||occupiedByOtherMode("jet")||
       aquatic!=="land"||!nearJetSkiBoarding(player))return;
    clearChallengeResults();
    jetChoosing=true;
    jetskiVisual.activeHull.material.color.set("#e96c48");
    jetChooser.hidden=false;
    canvas.dataset.jetSkiChooser="open";
    callbacks.onJetSkiMode(true);
    destination=null;travel.speed=0;keys.clear();
    jetChoiceButtons[0][0].focus({preventScroll:true});
  }
  function chooseJetSki(choice:string){
    if(!jetChoosing)return;
    const craft=choice==="touring"?"touring":choice==="race"?"race":"sport";
    jetRideMode=choice==="free"?"free":"race";
    selectedJetSki=craft;
    closeJetChooser();
    boardJetSki();
  }
  function boardJetSki(){
    if(!state.entered||state.paused||jetSki||occupiedByOtherMode("jet")||
       aquatic!=="land"||!nearJetSkiBoarding(player))return;
    resetRideBoost();
    jetSki=startJetSkiRace(selectedJetSki);jetMilestone="";
    callbacks.onJetSkiMode(true);
    jetCountdown=jetRideMode==="race"?3.3:0;jetNoticeUntil=0;
    jetWakeSamples=[];jetWakeAccumulator=0;
    jetRivals=jetRideMode==="race"?[
      {...startJetSkiRace("sport"),position:{x:70,z:7}},
      {...startJetSkiRace("touring"),position:{x:73,z:5}},
    ]:[];
    jetskiVisual.activeHull.material.color.set(
      selectedJetSki==="touring"?"#f3c24d":selectedJetSki==="sport"?"#e96c48":"#39bdc5");
    destination=null;setAquaticMode("land");canvas.dataset.jetSkiStatus="racing";
    canvas.dataset.jetSkiMode=jetRideMode;
    canvas.focus({preventScroll:true});
  }
  function restartJetSki(){
    if(!jetSki)return;
    const selected=jetSki.craft;
    const currentMode=jetRideMode;
    stopJetSki();
    selectedJetSki=selected;
    jetRideMode=currentMode;
    boardJetSki();
  }
  const supportHeight = (p: Point) => {
    if (bunker) return bunker.phase==="inside" ? bunkerById(bunker.id)!.floorY : playerY;
    const layer = supportLayerAtPoint(caveLayer, p, playerY);
    if (layer === "arcade") return arcadeCaveFloorHeight(p);
    if (layer === "paper") return paperCaveFloorHeight(p);
    return groundHeight(p);
  };
  explorer.rotation.order = "YXZ";
  let dog: Point = { x: 3, z: 12 };
  let dogVelocity: Point = { x: 0, z: 0 };
  let dogSmoothedTarget: Point = { ...dog };
  let fetchRunRoute=idleFetchRunRoute();
  // Broadphase: terrain/vegetation obstacles are static. Only reselect a
  // padded local working set when Shasta has actually traveled several units.
  let dogObstacleAnchor:Point|null=null;
  let dogLocalObstacles:Obstacle[]=[];
  let dogObstacleRefreshes=0;
  let dogYaw = 0;
  let dogPitch = 0;
  let dogRoll = 0;
  let dogGroundY = discGolfSurfaceHeight(dog);
  const dogFootGround=[0,0,0,0];
  let dogCameraAnchor:ShastaCameraAnchor|null=null;
  let dogGaitPhase = 0;
  let dogDistanceTraveled = 0;
  let dogMoveBlend = 0;
  let shastaSnow=idleShastaSnowPlay();
  let snowStagesSeen:string[]=[];
  let snowMaxRoll=0;
  let dogAnimSpeed = 0;
  let dogInterestCritterIndex: number | null = null;
  let dogChase = initialChaseState();

  let dogTargetSwitches = 0;
  let dogMaxYawStep = 0;
  let dogMaxYStep = 0;
  let dogMaxMoveBlend = 0;
  let dogMaxAcceleration = 0;
  let lastDogSpeed = 0;
  let lastDogRenderY = dogGroundY;
  let locationKey = "",
    discovery: string | null = null,
    gazeCandidate: string | null = null,
    gazeStable: string | null = null,
    gazeCandidateSince = 0,
    gazeLastSeen = 0;
  const keys = new Set<string>();
  const targetCamera = new THREE.Vector3(),
    targetLook = new THREE.Vector3();
  const shadowMaterial = new THREE.MeshBasicMaterial({
    color: "#263f37",
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  materials.add(shadowMaterial);
  const contactGeometry = geo(new THREE.CircleGeometry(1, 16));
  contactGeometry.rotateX(-Math.PI / 2);
  // One instanced draw covers both character contact shadows.
  const contactShadows = new THREE.InstancedMesh(contactGeometry, shadowMaterial, 2);
  contactShadows.name = "character-contact-shadows";
  contactShadows.castShadow = false;
  contactShadows.frustumCulled = false;
  scene.add(contactShadows);
  const contactPose = new THREE.Object3D();
  const placeContactShadow = (index: number, x: number, y: number, z: number, sx: number, sz: number, visible: boolean) => {
    contactPose.position.set(x, y, z);
    contactPose.scale.set(visible ? sx : 0, 1, visible ? sz : 0);
    contactPose.rotation.set(0, 0, 0);
    contactPose.updateMatrix();
    contactShadows.setMatrixAt(index, contactPose.matrix);
  };
  placeContactShadow(0, 0, 0, 0, 0.5, 0.4, false);
  placeContactShadow(1, 0, 0, 0, 0.5, 0.85, false);
  contactShadows.instanceMatrix.needsUpdate = true;
  let dogContactVisible = true;
  // A submerged camera is separated from upland scenery by the water
  // surface. Cull ONLY static meshes whose entire world-space bounds sit
  // above that surface. Fog alone does not prevent GPU draw submissions.
  // Keep ground/coast geometry, water, wildlife, interactables and marine
  // content intact. This visibility filter runs after their frame updates.
  const underwaterCullingExclusions=new Set<THREE.Object3D>([
    ground,shoreGround,water,tides,shoreFoam,northWetSand,northFoamSeam,
    skimSurf.root,
    ...skimProps,...skimTails,
    grassMesh,markerHitMesh,contactShadows,
    critterBodies,critterHeads,critterEars,critterEyes,critterMuzzles,
    critterBeaks,critterLegs,critterPlumes,critterThinTails,
  ]);
  scene.updateMatrixWorld(true);
  const submergedSurfaceDecor=scene.children.filter((object):object is THREE.Mesh=>{
    if(!(object instanceof THREE.Mesh)||
      underwaterCullingExclusions.has(object)||!object.visible)return false;
    // Instancing maintains its own union bounds; never classify a trunk
    // from the shared cylinder's origin-local geometry alone.
    if(object instanceof THREE.InstancedMesh)object.computeBoundingBox();
    return new THREE.Box3().setFromObject(object).min.y>SEA_SURFACE+1.25;
  });
  // The cliff exterior is a nested group, so the top-level mesh pass misses
  // its paths, foliage and doors. Test complete world bounds to retain wet
  // scree, cliff faces and mixed instanced stone batches. Keep door visibility
  // under setActive's control by switching the camera layer instead.
  const uplandLayer = 1;
  const dryCliffDecor = cliffBunkers.exterior.children.filter(object =>
    new THREE.Box3().setFromObject(object).min.y > SEA_SURFACE + 0.1);
  for (const root of dryCliffDecor) root.traverse(object => object.layers.set(uplandLayer));
  camera.layers.enable(uplandLayer);
  const ray = new THREE.Raycaster(),
    pointer = new THREE.Vector2(),
    gazePointer = new THREE.Vector2(0, 0);
  function discoveryForHit(hit: { object: THREE.Object3D; instanceId?: number }) {
    const direct = hit.object.userData.discovery as string | undefined;
    const byInstance = hit.object.userData.discoveryByInstance as string[] | undefined;
    return typeof hit.instanceId === "number"
      ? (byInstance?.[hit.instanceId] ?? direct)
      : direct;
  }
  let drag: {
    x: number;
    y: number;
    lastX: number;
    lastY: number;
    id: number;
    moved: boolean;
  } | null = null;
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    if (state.paused) renderer.render(scene, camera);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  function onDown(e: PointerEvent) {
    if (!state.entered || state.paused) return;
    canvas.focus({ preventScroll: true });
    drag = {
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      id: e.pointerId,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  }
  function onMove(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5)
      drag.moved = true;
    if (drag.moved) {
      skiLookUntil=performance.now()+1600;
      yaw -= (e.clientX - drag.lastX) * 0.005;
      pitch = THREE.MathUtils.clamp(
        pitch + (e.clientY - drag.lastY) * 0.003,
        0.22,
        0.95,
      );
    }
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
  }
  function fireRideShot(x:number,y:number){
    const currentMode=effectiveActivity(state.activity,player);
    if(!isBoostActivity(currentMode)||aquatic!=="land"||jetSki||jetChoosing||
      discGolf.phase!=="off"||bigAir.phase==="flying"||state.paused)return false;
    const rect=canvas.getBoundingClientRect();
    pointer.set(((x-rect.left)/rect.width)*2-1,
      (-(y-rect.top)/rect.height)*2+1);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects(rideVisual.targets,false)
      .find(h=>h.object.parent?.visible);
    // The shooter must have visual line of sight. Hills can hide an offshore
    // marker from some approaches; do not score hits through the terrain.
    const terrainHit=ray.intersectObject(ground,false)[0];
    const clear=!!hit&&(!terrainHit||terrainHit.distance>hit.distance+.08);
    const direct=clear&&hit&&hit.distance<=65?
      rideVisual.targetFromHit(hit.object):null;
    const assisted=direct?null:rideVisual.nearAimTarget(
      currentMode,player,travel.speed,elapsed,rideBoost,camera,pointer,ground);
    const target=direct??assisted;
    const endpoint=assisted?
      new THREE.Vector3(assisted.point.x,
        groundHeight(assisted.point)+2.9,assisted.point.z):
      hit&&clear?hit.point:terrainHit&&terrainHit.distance<28?
        terrainHit.point:ray.ray.at(28,new THREE.Vector3());
    rideVisual.fireTracer(new THREE.Vector3(player.x,playerY+1.35,player.z),
      endpoint,elapsed);
    const previous=rideBoost;
    if(target)rideBoost=fireRideBoost(target,currentMode,player,
      travel.speed,elapsed,rideBoost);
    const success=rideBoost!==previous;
    rideBoostNotice=success?"BOOST HIT · +"+RIDE_BOOST_DURATION.toFixed(1)+"s":
      travel.speed<2.25?"BUILD SPEED TO FIRE":
      target?"TARGET RECHARGING OR TOO FAR":"MISS · AIM AT A GLOWING RING";
    rideBoostNoticeUntil=elapsed+1.35;
    rideAnnounce.textContent=rideBoostNotice;
    canvas.dataset.rideBoostLastShot=success?"hit":"miss";
    canvas.dataset.rideBoostAimAssist=String(success&&!!assisted);
    return true;
  }
  function toggleGalleryPhotoFocus(){
    if(galleryPhase!=="inside")return;
    if(galleryFocusIndex!==null){galleryFocusIndex=null;return;}
    // Prefer a visible photograph in the center of the visitor's gaze. The
    // discovery ray checks the opaque stone shell, so this never focuses art
    // through a wall. Otherwise fall back to the nearest reachable frame.
    const gazedId=discovery?.startsWith("gallery-photo:")
      ?discovery.slice("gallery-photo:".length):null;
    if(gazedId){
      const index=gallerySlots.findIndex(slot=>slot.id===gazedId);
      if(index>=0&&galleryPhotoClearance(gallerySlots[index])){
        galleryFocusIndex=index;destination=null;return;
      }
    }
    let nearest=-1,score=Infinity;
    for(let i=0;i<gallerySlots.length;i++){
      const slot=gallerySlots[i];
      if(!galleryPhotoClearance(slot))continue;
      const view=galleryPhotoViewpoint(slot);
      const d=Math.hypot(view.x-player.x,view.z-player.z);
      if(d<score){score=d;nearest=i;}
    }
    if(nearest>=0&&score<=2.4){galleryFocusIndex=nearest;destination=null;}
  }
  function onUp(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const wasClick = !drag.moved;
    drag = null;
    if (canvas.hasPointerCapture(e.pointerId))
      canvas.releasePointerCapture(e.pointerId);
    if (!wasClick || state.paused || discGolf.phase!=="off" || jetSki || skimHeat.phase!=="off") return;
    // While moving on sport gear the pointer is a skill shot, never an
    // accidental click-to-move. Drag retains normal orbit-camera behavior.
    if(travel.speed>1.5&&fireRideShot(e.clientX,e.clientY))return;
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      (-(e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    ray.setFromCamera(pointer, camera);
    if(galleryPhase==="inside"){
      const photoHit=ray.intersectObjects([
        ...hiddenShrineGallery.photoTargets,hiddenShrineGallery.stoneMesh],false)[0];
      if(photoHit && photoHit.distance<7 && photoHit.object.userData.discovery){
        const photoId=photoHit.object.userData.discovery as string;
        const photoIndex=gallerySlots.findIndex(slot=>slot.id===photoId);
        // Touch is a two-stage interaction: inspect the complete frame first,
        // then tap again for the source-resolution, accessible photo dialog.
        // Mouse click retains its original immediate-open behavior.
        if(e.pointerType!=="mouse"&&photoIndex>=0&&
           galleryFocusIndex!==photoIndex){
          galleryFocusIndex=photoIndex;destination=null;return;
        }
        callbacks.onInteract("gallery-photo:"+photoId);
        return;
      }
      return; // Under the seabed: never click the terrain above to teleport.
    }
    // Other island objects may lie above the buried museum along the same ray.
    // They never intercept underwater photograph inspection.
    const boardHit=ray.intersectObjects(skimProps,false)[0];
    if(boardHit&&boardHit.distance<60){
      const index=boardHit.object.userData.skimBoardIndex as number;
      if(nearbySkimBoard(player)===index)doSkimAction("pickup",index);
      else if(!mobileJoysticks.enabled||e.pointerType==="mouse")destination=boardPoint(index);
      return;
    }
    // Bunker rooms answer only from inside; their objects never shadow island markers behind the rock.
    if(bunker){
      if(bunker.phase!=="inside")return;
      const room=bunkerById(bunker.id)!;
      const hit=ray.intersectObjects(cliffBunkers.targets.filter(o=>o.userData.bunker===room.id),false)[0];
      const id=hit&&hit.distance<12?hit.object.userData.discovery as string:null;
      const slot=id?cliffBunkers.slotFor(id):null;
      if(id&&slot){
        if(distance(player,slot.view)<BUNKER_READ_DISTANCE)callbacks.onInteract(id);
        else if(!mobileJoysticks.enabled||e.pointerType==="mouse")destination={...slot.view};
        return;
      }
      if((!mobileJoysticks.enabled||e.pointerType==="mouse")&&ray.ray.direction.y<-.05){
        const t=(room.floorY-ray.ray.origin.y)/ray.ray.direction.y;
        if(t>0&&t<14)destination={x:ray.ray.origin.x+ray.ray.direction.x*t,z:ray.ray.origin.z+ray.ray.direction.z*t};
      }
      return;
    }
    // Game boards answer only from inside the cavern; outside they must not shadow markers behind the rock.
    const inArcadeNow=caveLayer==="arcade"&&arcadeInside(player);
    const marker = ray.intersectObjects(markerObjects.filter(o=>!bunkerTargets.has(o)&&(inArcadeNow||!gamePanelTargets.has(o))))[0];
    if (marker && marker.distance < 55) {
      const discoveryId = discoveryForHit(marker);
      if(discoveryId?.startsWith("gallery-paper:")){
        if(caveLayer==="paper"&&paperCaveInside(player))
          callbacks.onInteract(discoveryId);
        else if(!mobileJoysticks.enabled||e.pointerType==="mouse")destination={x:-20,z:-34};
        return;
      }
      if(discoveryId?.startsWith("game-panel:")){
        const slot=gamePanels.slotFor(discoveryId);
        if(slot&&inArcadeNow&&distance(player,slot.view)<3.4)callbacks.onInteract("game:"+slot.gameIndex);
        else if(slot&&(!mobileJoysticks.enabled||e.pointerType==="mouse"))destination={...slot.view};
        return;
      }
      if (discoveryId?.startsWith("game:")) {
        if (caveLayer === "arcade" && arcadeInside(player) && distance(player, arcadeWall) < 7.4) callbacks.onInteract(discoveryId);
        else if(!mobileJoysticks.enabled||e.pointerType==="mouse")destination = { x: arcadeWall.x, z: arcadeWall.z - 4.2 };
        return;
      }
      const point = markerData.find((m) => m.id === discoveryId);
      if (point) {
        if (distance(player, point.point) < 7) callbacks.onInteract(point.id);
        else if(!mobileJoysticks.enabled||e.pointerType==="mouse")destination = { ...point.point };
        return;
      }
    }
    if(mobileJoysticks.enabled&&e.pointerType!=="mouse")return;
    const hit = ray.intersectObjects([ground, ...climbRocks])[0];
    if (hit)
      destination = {
        x: THREE.MathUtils.clamp(hit.point.x, WORLD_BOUNDS.minX, WORLD_BOUNDS.maxX),
        z: THREE.MathUtils.clamp(hit.point.z, WORLD_BOUNDS.minZ, WORLD_BOUNDS.maxZ),
      };
  }
  function cancelPointer() {
    drag = null;
  }
  function onWheel(e: WheelEvent) {
    if (!state.entered || state.paused) return;
    e.preventDefault();
    zoom = THREE.MathUtils.clamp(zoom + e.deltaY * 0.015, 11, 28);
  }
  function doSkimAction(action:State["skimCommand"],boardIndex=0) {
    if(!state.entered||state.paused||document.hidden)return;
    if(action==="exit"){
      if(skimHeat.phase==="off")return;
      if(isWater(player)){
        const x=Math.max(-16,Math.min(16,player.x));
        player={x,z:northShoreZ(x)-5};playerY=groundHeight(player);
        travel={point:player,speed:0,heading:{x:0,z:1}};
      }
      skimHeat=idleSkimHeat();destination=null;clearInput();
    }else if(action==="pickup"){
      if(occupiedByOtherMode("skim")||aquatic!=="land")return;
      clearChallengeResults();
      skimHeat=pickupSkimBoard(player,boardIndex,skimHeat);
      if(skimHeat.phase==="ready"){destination=null;airHeight=verticalSpeed=0;}
    }else if(action==="restart"){
      if(skimHeat.phase!=="finished"||skimHeat.board===null)return;
      const point=boardPoint(skimHeat.board);
      player={x:point.x,z:point.z-2};playerY=groundHeight(player);
      travel={point:player,speed:0,heading:{x:0,z:1}};
      skimHeat={...idleSkimHeat(),board:skimHeat.board,phase:"ready"};
      yaw=Math.PI;destination=null;setAquaticMode("land");clearInput();
    }else if(action==="drop"){
      const next=startSkimRide(skimHeat,player,travel.speed,travel.heading);
      if(next!==skimHeat){skimHeat=next;destination=null;airHeight=verticalSpeed=0;}
      else if(skimHeat.phase==="ready")
        skimHeat={...skimHeat,lastTrick:"Sprint toward the shorebreak before dropping"};
    }else if(action==="pop"||action==="shuvit"||action==="big-spin"||
             action==="three-sixty"||action==="wrap"){
      skimHeat=skimAction(skimHeat,action,player,surfClock,skimSupport);
    }
    callbacks.onSkim(skimHeat);
  }
  function exitGalleryToSnorkeling(){
    if(galleryPhase!=="inside")return;
    const pose=restoreGallerySwimPose(galleryReturn);
    canvas.dataset.hiddenGalleryLastExit=galleryReturn?"saved":"shrine-fallback";
    galleryReturn=null;
    galleryPhase="outside";
    galleryReturnedUntil=elapsed+2.25;
    if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      if(galleryReturnVeilFrame)cancelAnimationFrame(galleryReturnVeilFrame);
      galleryReturnVeil.style.transition="none";
      galleryReturnVeil.style.opacity="0.93";
      galleryReturnVeilFrame=requestAnimationFrame(()=>{
        galleryReturnVeilFrame=0;
        galleryReturnVeil.style.transition="opacity 320ms ease-out";
        galleryReturnVeil.style.opacity="0";
      });
    }
    galleryFocusIndex=null;
    // Drop museum walking input and click destinations before restoring the
    // diver; otherwise a held key or queued waypoint immediately moves them.
    clearInput();
    player={...pose.point};
    travel={point:player,speed:0,heading:{...pose.heading}};
    swimDepth=pose.swimDepth;
    targetDepth=pose.targetDepth;
    playerY=SEA_SURFACE-swimDepth;
    yaw=pose.yaw;pitch=pose.pitch;zoom=pose.zoom;
    setAquaticMode("dive");
    canvas.focus({preventScroll:true});
  }
  function requestClassicSkiSpin(degrees:ClassicSkiSpinCommand){
    if(!state.entered||state.paused||document.hidden||state.activity!=="ski"||
      aquatic!=="land"||galleryPhase!=="outside"||caveLayer!=="surface"||
      jetSki||jetChoosing||discGolf.phase!=="off"||skimHeat.phase!=="off"||
      trial.phase==="armed"||trial.phase==="running"||climb||grind||
      bigAir.phase==="landed"||bigAir.phase==="missed")return;
    if(!(airHeight>.035||verticalSpeed>.1||bigAir.phase==="flying")){
      // One press invokes the existing hop. The authored Ski Jump still
      // requires a real approach and an explicitly armed jump session.
      if(bigAir.phase!=="idle")return;
      performAction(true);
    }
    if(grind||!(airHeight>.035||verticalSpeed>.1||bigAir.phase==="flying"))return;
    // Queue intent immediately; the aerial integrator gates actual rotation.
    classicSkiSpin=queueClassicSkiSpin(beginClassicSkiAir(classicSkiSpin),degrees);
  }
  function onKey(e: KeyboardEvent) {
    if (!state.entered || state.paused || e.metaKey || e.ctrlKey || e.altKey)
      return;
    // Aiming or throwing interrupts the introductory flyback immediately.
    // Let the HUD handle the same keystroke; do not fire world actions here.
    if(discGolf.phase!=="off"){
      const k=e.key.toLowerCase();
      if(discGolfIntro && (k==="escape"||k===" "||
        ["w","a","s","d","q","e","arrowup","arrowdown","arrowleft","arrowright"].includes(k))){
        discGolfIntro=null;snapDiscCamera=true;
        if(k==="escape")e.preventDefault();
      }
      return;
    }
    // Canvas focus can move to a touch/accessible control while riding.
    // Keep steering active inside the world, but never grab keys from the
    // surrounding site or a text field.
    const keyTargetEl=e.target instanceof HTMLElement?e.target:null;
    if(!worldKeyTargetAcceptable({
      isCanvas:e.target===canvas,
      isBody:e.target===document.body,
      insideHost:e.target instanceof Node&&host.contains(e.target),
      isEditable:!!keyTargetEl?.closest(
        "input,textarea,select,[contenteditable]"),
      isButton:!!keyTargetEl?.closest("button"),
    },e.key))return;
    const key = e.key.toLowerCase();
    // F aligns the lens to an identical museum viewing pose near a framed
    // photograph. ESC returns to ordinary first-person walking immediately.
    if(galleryPhase==="inside"){
      if(key==="e"){
        e.preventDefault();
        if(!e.repeat)exitGalleryToSnorkeling();
        return;
      }
      if(key==="escape"&&galleryFocusIndex!==null){
        galleryFocusIndex=null;e.preventDefault();return;
      }
      if(!e.repeat&&key==="f"){
        e.preventDefault();
        toggleGalleryPhotoFocus();
        return;
      }
      if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(key))
        galleryFocusIndex=null;
    }
    if(nativeScooter&&scooterAllowed()&&!e.repeat&&(key==="w"||key==="arrowup"))nativeScooter.queueKick();
    if(nativeScooter&&scooterAllowed()&&[" ","q","x","r","f"].includes(key)){
      e.preventDefault();if(key===" "||key==="f")keys.add(key);
      if(!e.repeat){if(key==="q")nativeScooter.queueTrick("whip");if(key==="x")nativeScooter.queueTrick("heel");if(key==="r")nativeScooter.queueTrick("bar");}return;
    }
    if(skimHeat.phase!=="off"){
      if(!e.repeat&&key==="enter"&&skimHeat.phase==="finished"){
        e.preventDefault();doSkimAction("restart");return;
      }
      if(!e.repeat&&key==="x"){e.preventDefault();doSkimAction("exit");return;}
      const action=key==="r"?"wrap":skimTrickForKey(key);
      if(!e.repeat&&action){e.preventDefault();doSkimAction(action);return;}
    }else if(!e.repeat&&(key==="enter"||(key==="e"&&state.activity!=="ski"))){
      const board=nearbySkimBoard(player);
      if(board!==null){e.preventDefault();doSkimAction("pickup",board);return;}
    }
    if(key==="escape"&&(jetSki||bigAir.phase!=="idle"||trial.phase!=="idle"||skimHeat.phase!=="off")){
      leaveWorldGames();e.preventDefault();return;
    }
    if(key==="r"&&!e.repeat&&jetSki){restartJetSki();e.preventDefault();return;}
    if(key==="f"&&!e.repeat&&!jetSki&&isBoostActivity(state.activity)){
      e.preventDefault();
      const rect=canvas.getBoundingClientRect();
      fireRideShot(rect.left+rect.width/2,rect.top+rect.height/2);
      return;
    }
    if(state.activity==="skate"&&!jetSki&&aquatic==="land"&&!e.repeat){
      if(halfpipeStall&&["n","g","b"].includes(key)){
        e.preventDefault();
        if(key==="n")toggleStallEnd();
        else stallGrind(key==="b"?"boardslide":"fifty-fifty");
        return;
      }
      if(key==="arrowdown"){
        skateWindupAt=elapsed;e.preventDefault();return;
      }
      if(["arrowup","arrowleft","arrowright"].includes(key)){
        const hold=Number.isFinite(skateWindupAt)?Math.max(0,elapsed-skateWindupAt):0;
        skateWindupAt=-Infinity;
        launchSkateTrick(flickTrick(key.slice(5) as "up"|"left"|"right",hold));
        e.preventDefault();return;
      }
      if(key==="q"||key==="e"){
        skateTrick=setSkateGrab(skateTrick,key==="q"?"left":"right");
        e.preventDefault();return;
      }
      if(key==="j"||key==="l"){
        skateTrick=queueSkateSpin(skateTrick,key==="j"?-1:1,elapsed);
        e.preventDefault();return;
      }
      if(key==="c"||key==="x"){
        skateTrick=startSkateManual(skateTrick,key==="c"?"manual":"nose-manual",travel.speed);
        e.preventDefault();return;
      }
    }
    // The land jump action must not fire while steering a jet ski.
    if(jetSki&&key===" "){if(e.target===canvas)e.preventDefault();return;}
    if (onSkiFace() && [" ", "q", "e"].includes(key)) {
      keys.add(key); e.preventDefault(); return;
    }
    if (key === "shift") keys.add(key);
    if (key === " " && !e.repeat && aquatic === "land") {
      e.preventDefault();
      performAction(state.activity==="ski"&&e.shiftKey);
    }
    if (key === "v" && !e.repeat && aquatic !== "land") {
      e.preventDefault();
      applyWaterAction(aquatic === "dive" ? "surface" : "dive");
    }
    if (aquatic === "dive" && !e.repeat && (key === "q" || key === "e")) {
      e.preventDefault();
      applyWaterAction(key === "q" ? "deeper" : "shallower");
    }
    if (
      [
        "w",
        "a",
        "s",
        "d",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ].includes(key)
    ) {
      if(state.activity!=="skate"||!key.startsWith("arrow"))keys.add(key);
      destination = null;
      e.preventDefault();
    }
    if (key === "enter" && !e.repeat && !jetSki&&nearJetSkiBoarding(player)&&aquatic==="land"&&skimHeat.phase==="off") {
      e.preventDefault();openJetChooser();return;
    }
    if (key === "enter" && !e.repeat && discovery && skimHeat.phase==="off") {
      e.preventDefault();
      callbacks.onInteract(discovery);
    }
  }
  function keyUp(e: KeyboardEvent) {
    const key=e.key.toLowerCase();
    const held=keys.delete(key);
    if(key===" "&&held&&nativeScooter&&scooterAllowed())nativeScooter.queueHop();
    if(nativeScooter&&[" ","q","x","r","f"].includes(key))return;
    if(key==="q"||key==="e")skateTrick=setSkateGrab(skateTrick,"none");
    if(key==="c"||key==="x"){
      const next=finishSkateManual(skateTrick,elapsed);
      commitSkateTrick(next);
    }
  }
  function setAquaticMode(next: AquaticMode) {
    if (next === aquatic) return;
    aquatic = next;
    callbacks.onAquatic(next);
  }
  function applyWaterAction(action: State["waterAction"]) {
    if (aquatic === "land") return;
    if(galleryPhase==="descending"||galleryPhase==="ascending")return;
    if(galleryPhase==="inside"){
      if(action==="surface"||action==="shallower")exitGalleryToSnorkeling();
      return;
    }
    if(action==="deeper" && aquatic==="dive" && shrineReachable(player,swimDepth)){
      galleryReturn={
        point:{...player},swimDepth,targetDepth,
        heading:{...travel.heading},yaw,pitch,zoom,
      };
      galleryPhase="descending";
      delete canvas.dataset.hiddenGalleryLastExit;
      destination=null;
      return;
    }
    const available = maxDiveDepth(player);
    if (action === "dive" && aquatic === "surface" && available > 0.8) {
      targetDepth = Math.min(1.1, available);
      setAquaticMode("dive");
    } else if (action === "deeper" && aquatic === "dive") {
      targetDepth = Math.min(available, targetDepth + 1.35);
    } else if (action === "shallower" && aquatic === "dive") {
      targetDepth = Math.max(0.45, targetDepth - 1.35);
    } else if (action === "surface") {
      targetDepth = 0;
    }
  }
  function popHalfpipeStall(){
    if(!halfpipeStall||state.activity!=="skate"||!state.entered||state.paused)return false;
    const nose=halfpipeStall.kind==="nose";
    const release=releaseHalfpipeStall(halfpipeStall);
    const pose=stallVisual??halfpipeStallPose(halfpipeStall);
    player={x:pose.position.x,z:pose.position.z};
    travel={point:player,heading:release.heading,speed:release.speed};
    playerY=pose.position.y-.1311;verticalSpeed=release.verticalSpeed;
    airHeight=Math.max(.04,playerY-supportHeight(player));
    halfpipeFacing=new THREE.Vector3(halfpipeStall.side*(nose?-1:1),0,0);
    halfpipeStall=null;halfpipeStallCooldown=elapsed+1.2;destination=null;
    commitSkateTrick({...skateTrick,stance:nose?"regular":"fakie",lastLabel:nose?"Nose stall → drop in":"Tail stall → fakie"});
    return true;
  }
  function launchSkateTrick(name:SkateTrickName,assisted=false){
    if(state.activity!=="skate"||!state.entered||state.paused||document.hidden||
      aquatic!=="land"||jetSki||jetChoosing||discGolf.phase!=="off"||
      trial.phase==="armed"||trial.phase==="running"||
      bigAir.phase==="flying"||bigAir.phase==="armed"||climb||skateLoopRide||skateRailGapRide||
      (airHeight>.08&&verticalSpeed<=0)||skateTrick.phase==="air")return;
    if(popHalfpipeStall())return;
    const naturalFlight=airHeight>.025&&verticalSpeed>0;
    if(grind?.log.id.startsWith("halfpipe-coping")){
      travel.heading={x:player.x>GROVE_HALFPIPE.center.x?-1:1,z:0};
      halfpipeStallCooldown=elapsed+1.2;
    }
    if(grind)grind=null; // pop off a rail instead of locking the player on it
    const next=startSkateTrick(skateTrick,name,elapsed,travel.speed,assisted);
    if(next===skateTrick)return;
    if(skateTunnelRide)next.durationSeconds=skateTunnelJumpDuration(skateTunnelRide,groundHeight);
    commitSkateTrick(next);skateHasBeenAirborne=false;
    if(skateTunnelRide){
      skateTunnelRide=jumpSkateTunnel(skateTunnelRide,groundHeight);
      airHeight=.15;skateHasBeenAirborne=true;destination=null;return;
    }
    if(!naturalFlight){
      // Easy tricks stay compact in the woodland park: enough time for
      // the .44s assisted board animation, but no 15m float into the coast.
      // Expert Flick and free-island tricks keep their original pop.
      verticalSpeed=assisted&&insideSkatePark(player)?
        Math.min(4.85,4.1+Math.min(12,travel.speed)*.055):
        Math.min(7.6,5.9+Math.min(14,travel.speed)*.1);
      playerY=Math.max(playerY,supportHeight(player)+.04);airHeight=.04;
    }else skateHasBeenAirborne=true;
    destination=null;
  }
  function launchAssistedSkateTrick(){
    const context={attempt:skateAssistAttempts,speed:travel.speed,
      inPark:insideSkatePark(player),airborne:airHeight>.025};
    const before=skateTrick;
    launchSkateTrick(selectAssistedSkateTrick(context),true);
    if(skateTrick!==before&&skateTrick.phase==="air"){
      const direction=assistedSkateSpin(context);
      if(direction)skateTrick=queueSkateSpin(skateTrick,direction,elapsed);
      skateAssistAttempts++;
    }
  }
  function performAction(skiTrickHop=false) {
    if(nativeScooter&&scooterAllowed()){nativeScooter.queueHop();return;}
    if(state.scooterRequested&&scooterAllowed())return;
    if(skateLoopRide||skateRailGapRide)return;
    if(skateTunnelRide){launchAssistedSkateTrick();return;}
    if(skimHeat.phase==="riding"){doSkimAction("pop");return;}
    if(skimHeat.phase==="ready"){doSkimAction("drop");return;}
    if(skimHeat.phase!=="off")return;
    if (!state.entered || state.paused || document.hidden || aquatic !== "land" ||
      discGolf.phase!=="off"||jetSki||jetChoosing||
      trial.phase==="armed"||trial.phase==="running"||
      bigAir.phase==="flying"||
      climb||(grind&&state.activity!=="skate"&&!backsideLogs.some(log=>log.id===grind?.log.id))||
      (airHeight>0.01&&!(state.activity==="skate"&&verticalSpeed>0.1)))return;
    if(state.activity==="skate"&&popHalfpipeStall())return;
    if(onSkiFace()){tapTicks=18;return;}
    if(grind&&state.activity==="ski"){
      grind=null;verticalSpeed=5.5;airHeight=.04;lastRampAt=elapsed;return;
    }
    if(state.activity==="skate"&&airHeight>.08){launchAssistedSkateTrick();return;}
    if(grind&&state.activity==="skate"){launchAssistedSkateTrick();return;}
    if ((state.activity === "skate" || state.activity === "ski") && travel.speed > 2.2) {
      const candidate = nearestGrind(player,state.activity==="skate"?.92:1.45);
      if (candidate && (!candidate.log.id.startsWith("halfpipe-coping") ||
        (Math.abs(travel.heading.z)>.65&&Math.abs(playerY-(GROVE_HALFPIPE.baseY+GROVE_HALFPIPE.height))<.5))) {
        const dx = candidate.log.b.x - candidate.log.a.x;
        const dz = candidate.log.b.z - candidate.log.a.z;
        const lengthSquared = dx * dx + dz * dz;
        const future = {
          x: player.x + travel.heading.x,
          z: player.z + travel.heading.z,
        };
        const futureT = THREE.MathUtils.clamp(
          ((future.x - candidate.log.a.x) * dx +
            (future.z - candidate.log.a.z) * dz) /
            lengthSquared,
          0,
          1,
        );
        const direction =
          Math.abs(futureT - candidate.t) > 0.01
            ? futureT >= candidate.t
              ? 1
              : -1
            : travel.heading.x * dx + travel.heading.z * dz >= 0
              ? 1
              : -1;
        if(state.activity==="skate"&&skateTrick.manual!=="none"){
          const previousLine=finishSkateManual(skateTrick,elapsed);
          commitSkateTrick(previousLine);
        }
        player = { ...candidate.point };
        grind = {
          log: candidate.log,
          t: candidate.t,
          direction,
          style: grindStyleForApproach(travel.heading, candidate.log),
          mode: state.activity,
          covered:0,
        };
        destination = null;
        verticalSpeed = airHeight = 0;
        return;
      }
    }
    if(state.activity==="skate"){launchAssistedSkateTrick();return;}
    if (state.activity === "boulder") {
      const hold = nextHold(player);
      if (hold) {
        climb = { from: { ...player }, to: hold, fromY: groundHeight(player), toY: groundHeight(hold), progress: 0 };
        destination = null;
        travel.speed = 0;
        return;
      }
    }
    verticalSpeed = state.activity === "boulder" ? 7 : state.activity==="ski"
      ? (skiTrickHop&&bigAir.phase==="idle"?SKI_TRICK_HOP_SPEED:SKI_ORDINARY_HOP_SPEED) : 5;
  }
  function bunkerCanStart(){
    return !bunker&&aquatic==="land"&&caveLayer==="surface"&&galleryPhase==="outside"&&
      !jetSki&&!jetChoosing&&!nativeScooter&&discGolf.phase==="off"&&skimHeat.phase==="off"&&
      bigAir.phase!=="flying"&&!grind&&!climb&&!skateLoopRide&&!skateTunnelRide&&!skateRailGapRide&&
      (state.activity==="run"||state.activity==="boulder")&&airHeight<=.05;
  }
  function startBunkerDescent(id:string){
    const b=bunkerById(id);
    const near=bunkerHatchNear(player,id as BunkerId);
    if(!b||!near||near.id!==b.id||!bunkerCanStart())return false;
    bunker={id:b.id,phase:"down",t:0,start:{x:player.x,z:player.z,y:playerY}};
    caveLayer="bunker";destination=null;clearInput();airHeight=verticalSpeed=0;
    travel={...travel,speed:0};
    canvas.dataset.bunkerLastAction="descend:"+b.id;
    return true;
  }
  function startBunkerAscent(){
    if(!bunker||bunker.phase!=="inside")return;
    const b=bunkerById(bunker.id)!;
    // Swing up, then take one step inland from the lip.
    const inland={x:b.top.x+1.1,z:b.z};
    bunker={id:b.id,phase:"up",t:1,start:{...inland,y:groundHeight(inland)}};
    destination=null;clearInput();
    bunkerVeil.style.transition="none";bunkerVeil.style.opacity="1";
    canvas.dataset.bunkerLastAction="ascend:"+b.id;
  }
  function clearInput() {
    nativeScooter?.cancelInput();
    tapTicks=0;
    if(skateTrick.manual!=="none"){
      const next=finishSkateManual(skateTrick,elapsed);
      commitSkateTrick(next);
    }
    skateWindupAt=-Infinity;skatePadPrimed=false;skatePadPushHeld=false;skateCarveLean=0;
    keys.clear();
    mobileJoysticks.clear();
    travel.speed = 0;
    drag = null;
    destination = null;
  }
  function onCanvasBlur(){
    if(mobileJoysticks.enabled&&state.entered&&!state.paused&&!document.hidden){
      keys.clear();nativeScooter?.cancelInput();drag=null;destination=null;
      return;
    }
    clearInput();
  }
  function clearHeldJetControls(){
    clearInput();
    jetTouchInput.throttle=0;jetTouchInput.steer=0;jetTouchInput.brake=false;
    jetBoostState.active=false;
  }
  function visibility() {
    clearHeldJetControls();
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else schedule();
  }
  function contextLost(e: Event) {
    e.preventDefault();
    console.error("[world] WebGL context lost; gallery phase:",galleryPhase,
      "resident native photos:",hiddenShrineGallery.highResolutionPhotos());
    wildLens.invalidate();
    callbacks.onError();
  }
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", cancelPointer);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  canvas.addEventListener("blur", onCanvasBlur);
  window.addEventListener("keyup", keyUp);
  window.addEventListener("blur", clearHeldJetControls);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", contextLost);
  function schedule() {
    if (!disposed && !state.paused && !document.hidden && !raf) {
      frameSampler.reset();
      quality.reset();phaseSampler.reset();critterPoseAt.fill(-Infinity);wildlifePoses=0;wildlifeSkipped=0;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  // QA-only attribution of actual rendered submissions, not visible-object estimates.
  const renderAudit=new URLSearchParams(window.location.search).get("world-render-audit")==="1";
  const renderSubmissions=new Map<string,number>();let renderAuditFrame=0;
  function installRenderAudit(){
    if(!renderAudit)return;
    scene.traverse(object=>{
      if(!(object instanceof THREE.Mesh||object instanceof THREE.Line||object instanceof THREE.Points))return;
      const original=object.onAfterRender;
      let group:THREE.Object3D|null=object;
      while(group&&!group.name)group=group.parent;
      const label=group?.name||`${object.type}/${object.geometry.type}`;
      object.onAfterRender=function(...args){original.apply(this,args);renderSubmissions.set(label,(renderSubmissions.get(label)??0)+1);};
    });
  }
  function frame(now: number) {
    raf = 0;
    if (disposed || document.hidden || state.paused) return;
    let phaseStart=perfAudit?performance.now():0;
    const phaseEnd=(phase:FramePhase)=>{if(perfAudit){const now=performance.now();phaseSampler.add(phase,now-phaseStart);phaseStart=now;}};
    const fetchNow=now*.001;
    const previousSkiCameraActive=skiCameraActive;
    skiCameraActive=false;
    const rawDelta = (now - last) / 1000,
      // A queued RAF timestamp can precede schedule() after a slow startup.
      dt = worldFrameDelta(rawDelta);
    last = now;
    elapsed += dt;
    mobileJoysticks.setVisible(state.entered&&!state.paused&&!lensActive&&!jetSki&&!jetChoosing&&
      discGolf.phase==="off"&&(skimHeat.phase==="off"||skimHeat.phase==="ready"||skimHeat.phase==="riding"));
    if(mobileJoysticks.enabled){
      yaw-=mobileJoysticks.look.x*dt*1.8;
      pitch=THREE.MathUtils.clamp(pitch-mobileJoysticks.look.y*dt*.9,.22,.95);
    }
    surfClock+=Math.max(0,Math.min(rawDelta,.5));
    let dx = 0,
      dz = 0;
    let showingDiscGolfIntro=false;
    let forestArrivalFraming=false;
    if (state.entered) {
      const stick=mobileJoysticks.movement;
      const usingStick=stick.x!==0||stick.y!==0;
      const forward=usingStick?stick.y:
        Number(keys.has("w") || keys.has("arrowup")) -
        Number(keys.has("s") || keys.has("arrowdown"));
      const right=usingStick?stick.x:
        Number(keys.has("d") || keys.has("arrowright")) -
        Number(keys.has("a") || keys.has("arrowleft"));
      if(usingStick)destination=null;
      dx = -Math.sin(yaw) * forward + Math.cos(yaw) * right;
      dz = -Math.cos(yaw) * forward - Math.sin(yaw) * right;
      canvas.dataset.mobileMove=mobileJoysticks.movement.x.toFixed(2)+","+mobileJoysticks.movement.y.toFixed(2);
      canvas.dataset.mobileLook=mobileJoysticks.look.x.toFixed(2)+","+mobileJoysticks.look.y.toFixed(2);
      canvas.dataset.rideInputVector=dx.toFixed(3)+","+dz.toFixed(3);
      if(state.activity==="skate"&&!jetSki&&discGolf.phase==="off"){
        const pads=navigator.getGamepads?.();
        const pad=pads?Array.from(pads).find(p=>p?.connected):null;
        if(pad){
          const lx=pad.axes[0]??0,ly=pad.axes[1]??0;
          if(Math.hypot(lx,ly)>.22){
            dx=Math.cos(yaw)*lx+Math.sin(yaw)*ly;
            dz=-Math.sin(yaw)*lx+Math.cos(yaw)*ly;
          }
          const fx=pad.axes[2]??0,fy=pad.axes[3]??0;
          if(fy>.65&&!skatePadPrimed){skatePadPrimed=true;skateWindupAt=elapsed;}
          if(skatePadPrimed&&(fy<-.58||Math.abs(fx)>.7)){
            const direction=fy<-.58?"up":fx<0?"left":"right";
            launchSkateTrick(flickTrick(direction,Math.max(0,elapsed-skateWindupAt)));
            skatePadPrimed=false;skateWindupAt=-Infinity;
          }
          if(pad.buttons[0]?.pressed&&!keys.has(" ")){
            // A matches Space/Touch: one edge-triggered contextual trick.
            if(!skatePadPushHeld)performAction();
            skatePadPushHeld=true;
          }else skatePadPushHeld=false;
        }else skatePadPushHeld=false;
      }
      if (destination) {
        dx = destination.x - player.x;
        dz = destination.z - player.z;
        if (Math.hypot(dx, dz) < 0.3) {
          destination = null;
          travel.speed = 0;
          dx = 0;
          dz = 0;
        }
      }
      if(state.activity==="ski"&&aquatic==="land"&&!jetSki&&!climb&&!grind&&
        (airHeight>.035||verticalSpeed>.1||bigAir.phase==="flying")){
        dx=0;dz=0;destination=null;
      }
      const previousPoint = { ...player };
      let approachLipFrom:Point|null=null;
      const previousY = playerY;
      const scooterActive=scooterAllowed();
      if(!scooterActive&&nativeScooter)stopScooter(true);
      if(state.scooterRequested&&!scooterActive&&!nativeScooter)callbacks.onScooterExit?.();
      const useSkiRide = onSkiFace() && (ride !== null || airHeight <= .001);
      if (!useSkiRide && ride) { ride = null; tracks?.reset(); tapTicks = 0;
        skiTrickNotice.style.display="none"; skiTrickNoticeUntil=0; }
      if(jetSki){
        const drive=jetSkiControlInput(keys,jetTouchInput,jetBoostState.active,jetSki.speed);
        const previousGate=jetSki.checkpoint;
        const previousLap=jetSki.lap;
        const previousPhase=jetSki.phase;
        if(jetCountdown>0){
          // Countdown follows real elapsed time, not tiny fixed physics ticks
          // on slow GPUs or accessibility/reduced-motion hardware.
          jetCountdown=Math.max(0,jetCountdown-Math.min(rawDelta,.35));
          if(jetCountdown===0){
            jetNotice.textContent="GO!";
            jetNoticeUntil=elapsed+.85;
          }
        }else{
          // A slow WebGL frame must not make the jet ski steer or accelerate
          // in slow motion. Integrate actual elapsed time in safe substeps.
          let jetRemaining=Math.max(0,Math.min(rawDelta,.35));
          while(jetRemaining>1e-8){
            const slice=Math.min(jetRemaining,.05);
            jetSki=stepJetSkiRace(jetSki,slice,drive,
              jetSkiNavigableWater,jetRideMode==="race");
            jetRivals=jetRivals.map(rival=>stepJetSkiRace(
              rival,slice,jetSkiOpponentInput(rival),jetSkiNavigableWater));
            jetRemaining-=slice;
          }
        }
        if(jetRideMode==="race"&&jetSki.phase!==previousPhase&&jetSki.phase==="finished"){
          if(jetSessionBest===null||jetSki.elapsed<jetSessionBest)
            jetSessionBest=jetSki.elapsed;
          jetNotice.textContent="FINISH · "+jetSki.elapsed.toFixed(1)+"s";
          jetNoticeUntil=elapsed+3.5;
        }else if(jetRideMode==="race"&&jetSki.lap>previousLap){
          jetNotice.textContent="LAP "+jetSki.lap+" COMPLETE · +8 TURBO";
          jetNoticeUntil=elapsed+2;
        }else if(jetRideMode==="race"&&jetSki.checkpoint!==previousGate){
          jetNotice.textContent="CHECKPOINT "+jetSki.checkpoint+" · +8 TURBO";
          jetNoticeUntil=elapsed+1.25;
        }
        jetNotice.style.display=jetCountdown>0||elapsed<jetNoticeUntil?"block":"none";
        if(jetCountdown>0)jetNotice.textContent=String(Math.ceil(jetCountdown));
        jetskiVisual.opponents.forEach((object,i)=>{
          const rival=jetRivals[i];
          object.visible=!!rival;
          if(!rival)return;
          object.position.set(rival.position.x,SEA_SURFACE+.2+rival.waterHeight+
            rival.jumpHeight,rival.position.z);
          object.rotation.y=rival.heading;
          object.rotation.z=rival.roll;
          object.rotation.x=rival.pitch;
        });
        player={...jetSki.position};playerY=SEA_SURFACE+.65;
        travel={point:player,speed:jetSki.speed,
          heading:{x:Math.sin(jetSki.heading),z:Math.cos(jetSki.heading)}};
        explorer.rotation.y=jetSki.heading;
        airHeight=verticalSpeed=0;destination=null;
        jetskiVisual.activeSki.visible=true;
        jetskiVisual.activeSki.position.set(player.x,
          SEA_SURFACE+.2+jetSki.waterHeight+jetSki.jumpHeight,player.z);
        jetskiVisual.activeSki.rotation.y=jetSki.heading;
        jetskiVisual.activeSki.rotation.z=jetSki.roll;
        jetskiVisual.activeSki.rotation.x=jetSki.pitch;
        jetskiVisual.wake.visible=jetSki.speed>2&&jetSki.jumpHeight<.1;
        jetskiVisual.wake.position.x=player.x-Math.sin(jetSki.heading)*1.1;
        jetskiVisual.wake.position.z=player.z-Math.cos(jetSki.heading)*1.1;
        jetskiVisual.wake.rotation.z=-jetSki.heading;
        jetskiVisual.wake.material.opacity=jetSki.boosting?.9:.58;
        jetskiVisual.wake.scale.setScalar(1+Math.min(3.4,Math.abs(jetSki.speed)/9));
        // A bounded foam history makes acceleration and turns visible, with
        // no per-frame mesh allocation or extra individual draw calls.
        jetWakeSamples=jetWakeSamples.filter(p=>{
          p.age+=dt;return p.age<1.9;
        });
        if(jetSki.phase==="racing"&&jetSki.speed>3&&jetSki.jumpHeight<.12){
          jetWakeAccumulator+=dt;
          if(jetWakeAccumulator>=.09){
            jetWakeAccumulator%= .09;
            const h=jetSki.heading;
            jetWakeSamples.unshift({
              x:player.x-Math.sin(h)*1.55,z:player.z-Math.cos(h)*1.55,
              heading:h,speed:jetSki.speed,age:0,boosting:jetSki.boosting,
            });
            if(jetWakeSamples.length>38)jetWakeSamples.length=38;
          }
        }else jetWakeAccumulator=0;
        jetskiVisual.updateWakeTrail(jetWakeSamples,elapsed);
        jetskiVisual.updateGateFocus(jetSki.checkpoint,elapsed,
          jetRideMode==="race"&&jetSki.phase==="racing");
        jetskiVisual.buoys.forEach((b,i)=>{b.visible=jetRideMode==="race";
          b.scale.setScalar(i===jetSki!.checkpoint?1.7:1);});
        canvas.dataset.jetSkiStatus=jetSki.phase;
        const milestone=`${jetSki.phase}:${jetSki.lap}:${jetSki.checkpoint}`;
        if(milestone!==jetMilestone&&jetRideMode==="race"){
          jetMilestone=milestone;
          jetAnnounce.textContent=jetSki.phase==="finished"?"Jet ski race finished":
            `Lap ${jetSki.lap+1}, checkpoint ${jetSki.checkpoint+1}`;
        }
        canvas.dataset.jetSkiLap=String(jetSki.lap+1);
        canvas.dataset.jetSkiGate=String(jetSki.checkpoint+1);
        canvas.dataset.jetSkiSpeed=jetSki.speed.toFixed(1);
        canvas.dataset.jetSkiHeading=jetSki.heading.toFixed(3);
        canvas.dataset.jetSkiTime=jetSki.elapsed.toFixed(1);
        canvas.dataset.jetSkiTurbo=jetSki.turbo.toFixed(0);
        canvas.dataset.jetSkiBoosting=String(jetSki.boosting);
        canvas.dataset.jetSkiBoostLocked=String(jetSki.boostLocked);
        canvas.dataset.jetSkiWaveHeight=jetSki.waterHeight.toFixed(2);
        canvas.dataset.jetSkiJump=jetSki.jumpHeight.toFixed(2);
        canvas.dataset.jetSkiRockHits=String(jetSki.rockHits);
        canvas.dataset.jetSkiCourseWater=String(jetSkiNavigableWater(player));
        const place=jetSkiRacePlace(jetSki,jetRivals);
        canvas.dataset.jetSkiPlace=String(place);
        jetskiVisual.skis.forEach((ski,i)=>{ski.visible=i!==(
          selectedJetSki==="touring"?0:selectedJetSki==="sport"?1:2);});
        jetHud.style.display="block";
        jetTurboBar.style.display="block";
        jetTurboFill.style.width=jetSki.turbo.toFixed(1)+"%";
        jetTurboBar.setAttribute("aria-valuenow",jetSki.turbo.toFixed(0));
        const boostStatus=jetSki.boosting?"BOOSTING":
          jetSki.boostLocked?"BOOST RECHARGING":
          jetSki.turbo>=20?"BOOST READY":"BOOST LOW";
        jetBoostButton.dataset.boostState=jetSki.boosting?"active":
          jetSki.boostLocked?"charging":"ready";
        jetBoostButton.setAttribute("aria-description",boostStatus+
          ". Hold for acceleration; releasing rearms a recharged boost.");
        jetTurboFill.style.background=jetSki.boosting?"#f2d16d":
          jetSki.boostLocked?"#8da8b0":"#91edcb";
        const gateBearing=jetSkiBearingToGate(jetSki);
        const turnGuide=Math.abs(gateBearing)<.22?"↑":
          Math.abs(gateBearing)<.72?(gateBearing>0?"↗":"↖"):
          gateBearing>0?"→":"←";
        const swellStatus=jetSki.roughness>1.05?" · BIG SWELLS":"";
        const compactJetHud=jetCountdown>0?
          `START IN ${Math.ceil(jetCountdown)} · ${jetSki.craft.toUpperCase()}`:
          jetSki.phase==="finished"?
          `FINISH · ${jetSki.elapsed.toFixed(1)}s · Place ${place}/3`:
          jetRideMode==="free"?
          `FREE RIDE · ${jetSki.speed<-.2?"REV ":""}${Math.abs(jetSki.speed).toFixed(0)} m/s · ${boostStatus} ${jetSki.turbo.toFixed(0)}%${swellStatus}`:
          `Lap ${Math.min(2,jetSki.lap+1)}/2 · Gate ${jetSki.checkpoint+1}/${JET_SKI_GATES.length} ${turnGuide} · ${jetSki.speed<-.2?"REV ":""}${Math.abs(jetSki.speed).toFixed(0)} m/s · ${boostStatus} ${jetSki.turbo.toFixed(0)}%${swellStatus}`;
        jetHudReadout.textContent=jetTouchEnabled?compactJetHud:jetRideMode==="free"?
          `FREE RIDE · ${jetSki.speed<-.2?"REVERSE ":""}${Math.abs(jetSki.speed).toFixed(0)} m/s · ${boostStatus} ${jetSki.turbo.toFixed(0)}%${swellStatus} · W/↑ forward · S/↓ reverse · A/D steer · Shift BOOST · Esc dock`:
          jetCountdown>0?
          `START IN ${Math.ceil(jetCountdown)} · ${jetSki.craft.toUpperCase()} · Hold throttle to launch`:
          jetSki.phase==="finished"?
          `FINISH · ${jetSki.elapsed.toFixed(1)}s · Place ${place}/3 · Session best ${jetSessionBest?.toFixed(1)??"·"}s · R Retry / Esc Dock`:
          `${jetSkiSectionName(jetSki.checkpoint)} · Place ${place}/3 · Lap ${Math.min(2,jetSki.lap+1)}/2 · Gate ${jetSki.checkpoint+1}/${JET_SKI_GATES.length} ${turnGuide} ${jetSkiGateDistance(jetSki).toFixed(0)}m · ${jetSki.speed<-.2?"REV ":""}${Math.abs(jetSki.speed).toFixed(0)} m/s · ${boostStatus} ${jetSki.turbo.toFixed(0)}%${swellStatus}${jetSki.jumpHeight>.2?" · AIR":""} · W/↑ forward · S/↓ reverse · A/D steer · Shift BOOST · R reset · Esc Dock`;
        explorer.visible=false;
      }else if (discGolf.phase!=="off") {
        const previous=discGolf.phase;
        const wasPresentationPending=!!discGolf.presentationPending;
        // Guarantee that every accepted throw displays at least one *rendered*
        // in-flight camera frame. On a slow GPU, the first RAF can otherwise
        // consume a full 500ms of physics and move directly from "ready" to
        // "landed", skipping the entire disc-flight shot. Later RAFs retain
        // the bounded 50ms-slice integration and ordinary 500ms frame cap.
        const showOpeningDiscFrame=discGolf.phase==="flying"&&
          discFetch.phase==="flight"&&discGolf.flightTime<=1e-8&&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let discDelta=Math.max(0,Math.min(rawDelta,showOpeningDiscFrame?.05:.5));
        canvas.dataset.discGolfOpeningFlightFrame=String(showOpeningDiscFrame);
        while(discDelta>1e-8){
          const slice=Math.min(discDelta,.05);
          discGolf=stepDiscGolf(discGolf,slice,discGolfSurfaceHeight,
            discGolfSurfaceIsWater,SEA_SURFACE,obstacles);
          discDelta-=slice;
        }
        const previousFetch=discFetch;
        discFetch=stepDiscGolfFetch(discFetch,discGolf,dog,fetchNow);
        const handoff=discGolfHandoffTarget(previousFetch,discFetch,discGolf);
        if(handoff){
          // The physics has already committed the real lie and stroke.
          // Leave the avatar at its PREVIOUS throw position until Shasta's
          // run and find animation have completed, then move it once.
          player=handoff;playerY=groundHeight(player);
          const nextTarget=discGolfNextTarget(discGolf);
          const heading=discGolfAimedHeading(player,nextTarget,
            DISC_GOLF_HOLES[discGolf.holeIndex].target,
            state.discGolfPreview?.aimOffset??0,travel.heading);
          travel={point:player,speed:0,heading};
          explorer.rotation.y=Math.atan2(heading.x,heading.z);
          yaw=Math.atan2(-heading.x,-heading.z);
          airHeight=verticalSpeed=0;
          dogSmoothedTarget={...dog};
          canvas.dataset.discGolfHandoff="complete";
          canvas.dataset.discGolfHandoffReason=
            previousFetch.phase==="found"?"found":"timeout";
        }
        // Water shots and cancelled cinematics release the input lock
        // without teleporting the player. Successful fetches unlock only
        // AFTER the final phase returns to idle.
        if(discGolf.presentationPending&&previousFetch.phase!=="idle"&&
           discFetch.phase==="idle"){
          if(!handoff)canvas.dataset.discGolfHandoff="none";
          discGolf={...discGolf,presentationPending:false};
        }
        canvas.dataset.discGolfHandoffPending=String(!!discGolf.presentationPending);
        canvas.dataset.discGolfLieX=discGolf.lie.x.toFixed(2);
        canvas.dataset.discGolfLieZ=discGolf.lie.z.toFixed(2);
        canvas.dataset.discGolfAvatarX=player.x.toFixed(2);
        canvas.dataset.discGolfAvatarZ=player.z.toFixed(2);
        if(discGolf.phase!==previous||
           !!discGolf.presentationPending!==wasPresentationPending){
          callbacks.onDiscGolf(discGolf);
        }else if(elapsed-lastDiscUpdate>.22){
          callbacks.onDiscGolf(discGolf);lastDiscUpdate=elapsed;
        }
        travel.speed=0;destination=null;
      } else if(skimHeat.phase==="riding"){
        const before=skimHeat.phase;
        // At low FPS, integrate bounded 50 ms slices instead of throwing away
        // elapsed real time. This keeps surf speed and the 90-second heat aligned.
        const simulationDelta=Math.max(0,Math.min(rawDelta,.5));
        const slices=Math.max(1,Math.ceil(simulationDelta/.05));
        let tick={heat:skimHeat,point:player};
        for(let slice=0;slice<slices;slice++){
          tick=stepSkimHeat(tick.heat,tick.point,simulationDelta/slices,
            surfClock-simulationDelta+(slice+1)*simulationDelta/slices,right,forward>0,skimSupport);
          if(tick.heat.phase!=="riding")break;
        }
        skimHeat=tick.heat;
        player=tick.point;
        travel={point:player,speed:skimHeat.speed,heading:skimHeat.heading};
        playerY=skimSupport(player,surfClock);
        destination=null;
        if(skimHeat.phase!==before){
          travel.speed=0;
          // Finish on safe sand, not in an underwater walking state.
          if(skimHeat.phase==="finished"){
            const x=Math.max(-13,Math.min(13,player.x));
            player={x,z:northShoreZ(x)-6.8};
            playerY=groundHeight(player);
            travel={point:player,speed:0,heading:{x:0,z:1}};
            yaw=Math.PI;clearInput();
          }
          callbacks.onSkim(skimHeat);
        }
      } else if(skimHeat.phase==="recovering"){
        travel.speed=0;
        // Recover at the true seabed/wet-sand contact, never inside dry terrain.
        playerY=isWater(player)?SEA_SURFACE-.12:groundHeight(player);
      } else if (bunker) {
        const b=bunkerById(bunker.id)!;
        airHeight=verticalSpeed=0;
        if(bunker.phase==="inside"){
          const next=bunkerStepWalk(b,{...travel,point:player},{x:dx,z:dz},rawDelta,destination,bunkerObstacles(b.id));
          travel=next;player=next.point;playerY=b.floorY;
          bunkerPose=null;
          if(bunkerAtMouth(b,player))startBunkerAscent();
        }else{
          const seconds=bunkerReducedMotion.matches?.4:BUNKER_VINE_SECONDS;
          const down=bunker.phase==="down";
          bunker.t=THREE.MathUtils.clamp(bunker.t+(down?1:-1)*Math.min(rawDelta,.1)/seconds,0,1);
          const pose=bunkerVinePose(b,bunker.t,bunker.start);
          // Walking the last stretch back from the lip faces inland, not out to sea.
          const facing=!down&&bunker.t<.14?{x:-pose.facing.x,z:-pose.facing.z}:pose.facing;
          player=pose.point;playerY=pose.y;
          travel={point:player,speed:pose.moving?1.4:0,heading:facing};
          explorer.rotation.y=Math.atan2(facing.x,facing.z);
          bunkerPose=pose;
          if(pose.grabbing||pose.swinging)cliffBunkers.setVineSwing(b.id,pose.hand,pose.tail);
          canvas.dataset.vineSwing=pose.swinging?"swinging":pose.grabbing?"grabbing":"";
          bunkerVeil.style.transition="none";
          bunkerVeil.style.opacity=pose.veil.toFixed(3);
          if(down&&bunker.t>=1){
            cliffBunkers.releaseVine(b.id,elapsed);
            bunker={...bunker,phase:"inside",t:1};
            player={...b.entry};playerY=b.floorY;
            travel={point:player,speed:0,heading:{x:1,z:0}};
            explorer.rotation.y=Math.PI/2;
            yaw=-Math.PI/2;pitch=.2; // Indoor camera clamps its own boom. Preserve outdoor zoom.
            bunkerVeil.style.transition="opacity 420ms ease-out";bunkerVeil.style.opacity="0";
          }else if(!down&&bunker.t<=0){
            cliffBunkers.releaseVine(b.id,elapsed);
            const top=bunker.start;
            bunker=null;caveLayer="surface";bunkerPose=null;
            player={x:top.x,z:top.z};playerY=groundHeight(player);
            travel={point:player,speed:0,heading:{x:1,z:0}};
            explorer.rotation.y=Math.PI/2;
            bunkerVeil.style.transition="opacity 320ms ease-out";bunkerVeil.style.opacity="0";
          }
        }
        if(bunker?.phase!=="inside")destination=null;
      } else if (climb) {
        climb.progress = Math.min(1, climb.progress + dt * 1.25);
        const t = climb.progress * climb.progress * (3 - 2 * climb.progress);
        player = {
          x: climb.from.x + (climb.to.x - climb.from.x) * t,
          z: climb.from.z + (climb.to.z - climb.from.z) * t,
        };
        playerY = climb.fromY + (climb.toY - climb.fromY) * t + Math.sin(t * Math.PI) * 0.7;
        explorer.rotation.y = Math.atan2(climb.to.x - climb.from.x, climb.to.z - climb.from.z);
        if (climb.progress === 1) climb = null;
        travel = { ...travel, point: player, speed: 0 };
      } else if (skateLoopRide) {
        // Dedicated 3D wheel contact; normal groundHeight has no upside-down
        // layer. Bounded real-time slices preserve the stunt on slow devices.
        const advanced=advanceSkateLoop(skateLoopRide,rawDelta);
        skateLoopRide=advanced.ride;
        const pose=skateLoopSample(advanced.ride);
        player=pose.point;playerY=pose.y;
        travel={point:player,speed:Math.abs(advanced.ride.speed),heading:pose.heading};
        airHeight=verticalSpeed=0;
        if(advanced.completed||advanced.returned){
          skateLoopRide=null;lastSkateLoopEnd=elapsed;
          if(advanced.completed){skateLoopCompletions++;
          commitSkateTrick(scoreSkateLoop(skateTrick,elapsed,travel.speed));}
          else travel={...travel,heading:{x:-pose.heading.x,z:-pose.heading.z}};
        }
      } else if(skateTunnelRide){
        // Tube physics uses bounded real time; trick animation must share its clock.
        if(skateTrick.phase==="air")skateTrick={...skateTrick,
          startedAt:skateTrick.startedAt-Math.max(0,Math.min(rawDelta,.5)-dt)};
        const advanced=advanceSkateTunnelRide(skateTunnelRide,rawDelta,{
          steer:Number(keys.has("a"))-Number(keys.has("d")),
          push:keys.has("w"),brake:keys.has("s"),
        },groundHeight);
        skateTunnelRide=advanced.ride;
        const pose=skateTunnelSample(advanced.ride,groundHeight);
        player=pose.point;playerY=pose.y;
        travel={point:player,speed:advanced.ride.speed,heading:pose.heading};
        airHeight=advanced.ride.air?.15:0;verticalSpeed=advanced.ride.air?.velocity[1]??0;
        if(advanced.completed){
          const velocity=advanced.ride.air?.velocity??pose.forward.map(v=>v*advanced.ride.speed);
          const planar=Math.hypot(velocity[0],velocity[2]);
          travel={point:player,speed:planar,heading:{x:velocity[0]/(planar||1),z:velocity[2]/(planar||1)}};
          airHeight=Math.max(0,playerY-groundHeight(player));verticalSpeed=velocity[1];
          if(advanced.ride.progress>=1){skateTunnelCompletions++;
            commitSkateTrick(scoreSkateTunnel(skateTrick,elapsed,travel.speed));}
          skateTunnelRide=null;lastSkateLoopEnd=elapsed;
        }
      } else if(skateRailGapRide){
        // An actual open-air arc from the departing rail to the receiving
        // rail. Never move the rider via an arbitrary nearest-grind snap.
        const advanced=advanceSkateRailGap(skateRailGapRide,rawDelta);
        skateRailGapRide=advanced.ride;
        const pose=skateRailGapSample(advanced.ride);
        player=pose.point;playerY=pose.y;
        travel={point:player,speed:advanced.ride.speed,heading:pose.heading};
        airHeight=Math.max(.035,pose.y-groundHeight(player));
        verticalSpeed=0;destination=null;
        if(advanced.completed){
          const receiving=SKATE_PARK_RAILS.find(r=>r.id===advanced.ride.to);
          skateRailGapRide=null;airHeight=verticalSpeed=0;
          if(receiving){
            grind={log:receiving,t:advanced.ride.toT,direction:1,
              style:"fifty-fifty",mode:"skate",covered:0};
            skateRailGapLandings++;
            commitSkateTrick(scoreSkateRailGap(skateTrick,advanced.ride.id,
              elapsed,advanced.ride.speed));
          }
        }
      } else if (halfpipeStall && state.activity==="skate" && distance(player,halfpipeStall.point)<1) {
        player={...halfpipeStall.point};travel={point:player,heading:{x:halfpipeStall.side,z:0},speed:0};
        playerY=GROVE_HALFPIPE.baseY+GROVE_HALFPIPE.height;
        airHeight=verticalSpeed=0;destination=null;
      } else if (grind) {
        // Smooth, beginner-friendly timber lines retain enough momentum to
        // cross their authored air gaps even after several curved segments.
        // No FPS-dependent per-frame brake on chained skateboard grinds.
        const connectedSkate=grind.mode==="skate"&&
          "chainId" in grind.log&&!!grind.log.chainId;
        const grindSpeed=Math.max(connectedSkate?6.2:4.2,travel.speed);
        const original=grind.log;
        const chained="chainId" in original&&typeof original.chainId==="string";
        let finished=false;
        if(chained){
          const next=advanceRailChain(original as SkateRail,grind.t,
            grind.direction,grindSpeed*dt);
          grind.log=next.rail;
          grind.t=next.t;
          grind.covered+=next.covered;
          finished=next.finished;
          if(original.id.startsWith("halfpipe-coping")&&(grind.t<=HALFPIPE_GRIND_END_MARGIN||grind.t>=1-HALFPIPE_GRIND_END_MARGIN)){
            grind.t=THREE.MathUtils.clamp(grind.t,HALFPIPE_GRIND_END_MARGIN,1-HALFPIPE_GRIND_END_MARGIN);finished=true;
          }
        }else{
          const length=Math.hypot(original.b.x-original.a.x,
            original.b.z-original.a.z)||1;
          const nextT=grind.t+grind.direction*grindSpeed*dt/length;
          const copingEnd=grind.log.id.startsWith("halfpipe-coping");
          finished=copingEnd?(nextT<=HALFPIPE_GRIND_END_MARGIN||nextT>=1-HALFPIPE_GRIND_END_MARGIN):(nextT<=0||nextT>=1);
          const clippedT=THREE.MathUtils.clamp(nextT,copingEnd?HALFPIPE_GRIND_END_MARGIN:0,copingEnd?1-HALFPIPE_GRIND_END_MARGIN:1);
          grind.covered+=Math.abs(clippedT-grind.t)*length;
          grind.t=clippedT;
        }
        const segment=grind.log,dxLog=segment.b.x-segment.a.x;
        const dzLog=segment.b.z-segment.a.z;
        const length=Math.max(1e-6,Math.hypot(dxLog,dzLog));
        player={
          x:segment.a.x+dxLog*grind.t,
          z:segment.a.z+dzLog*grind.t,
        };
        travel={point:player,speed:connectedSkate?grindSpeed:grindSpeed*Math.pow(.995,dt*60),heading:{
          x:dxLog/length*grind.direction,z:dzLog/length*grind.direction,
        }};
        const railGround=groundHeight(segment.a)*(1-grind.t)+
          groundHeight(segment.b)*grind.t;
        const lift=("chainId" in segment&&segment.chainId)?
          railLiftAt(segment as SkateRail,grind.t):segment.lift;
        const timber=backsideLogs.find(log=>log.id===segment.id);
        playerY=timber?timberTop(timber,grind.t):railGround+lift+.16;
        if(finished){
          const gap=grind.mode==="skate"&&"chainId" in segment&&segment.chainId?
            beginSkateRailGap(segment as SkateRail,grind.direction,
              grindSpeed,groundHeight):null;
          if(grind.mode==="skate")
            commitSkateTrick(scoreSkateGrind(skateTrick,grind.covered,
              grind.style,elapsed));
          const transfer = grind.mode === "ski" && grind.direction === 1
            ? timberTransfer(segment.id, travel.speed) : null;
          grind=null;
          if (transfer) {
            travel.heading = transfer.heading;
            airHeight = .08;
            verticalSpeed = transfer.verticalSpeed;
          } else if(gap){
            skateRailGapRide=gap;skateRailGapEntries++;
            lastRampAt=elapsed;airHeight=.04;verticalSpeed=0;
          }else{
            if(segment.id.startsWith("halfpipe-coping")){
              travel.heading={x:player.x>GROVE_HALFPIPE.center.x?-1:1,z:0};
              travel.speed=Math.max(3.8,travel.speed);halfpipeStallCooldown=elapsed+1.2;
            }
            airHeight=.08;verticalSpeed=2.5;
          }
        }
      } else if (bigAir.phase==="flying") {
        // Physics can advance in bounded steps at low render FPS. Running only
        // the global 50ms movement tick turned a long ski flight into slow
        // motion on software-rendered and mobile GPUs.
        let flightDelta=Math.max(0,Math.min(rawDelta,.3));
        while(flightDelta>1e-8&&bigAir.phase==="flying"){
          const flightStep=Math.min(.12,flightDelta);
          bigAir=advanceBigAir(bigAir,flightStep,p=>
            airborneSupportHeight(bigAir.y,groundHeight(p),
              terrainHeight(p.x,p.z)),isWater);
          flightDelta-=flightStep;
        }
        player={...bigAir.point};
        playerY=bigAir.y;
        airHeight=Math.max(0,playerY-supportHeight(player));
        verticalSpeed=bigAir.verticalSpeed;
        travel={point:player,speed:bigAir.horizontalSpeed,
          heading:bigAir.heading??BIG_AIR.heading};
        if(bigAir.phase==="landed"||bigAir.phase==="missed") {
          // A missed flight can end due to its maximum envelope WHILE still
          // airborne. Continue gravity; do not snap to a pillar or mountainside.
          const safeY=airborneSupportHeight(playerY,supportHeight(player),
            terrainHeight(player.x,player.z));
          const touchedDown=bigAir.phase==="landed"||playerY<=safeY+.12||
            (isWater(player)&&playerY<=SEA_SURFACE+.05);
          if(touchedDown){
            airHeight=verticalSpeed=0;
            if(isWater(player)&&jetSkiPierHeight(player)===null&&groveHalfpipeSurface(player)===null){
              swimDepth=targetDepth=0;setAquaticMode("surface");
              playerY=SEA_SURFACE-.42;
            }else playerY=safeY;
            travel={...travel,speed:0};
          }else{
            airHeight=Math.max(.05,playerY-safeY);
            // Keep the final outbound velocity until ordinary terrain contact.
            travel={...travel,speed:Math.min(12,bigAir.horizontalSpeed)};
          }
          lastRampAt=elapsed;
          callbacks.onBigAir(bigAir);
        } else if(elapsed-lastBigAirUpdate>.19) {
          callbacks.onBigAir(bigAir);
          lastBigAirUpdate=elapsed;
        }
      } else if (aquatic !== "land") {
        if(galleryPhase==="descending"||galleryPhase==="ascending"){
          const destY=galleryPhase==="descending"
            ? SHRINE_GALLERY.floorY+1.15
            : SEA_SURFACE-maxDiveDepth(SHRINE_GALLERY.entrance);
          const speed=2.5*dt;
          player={...SHRINE_GALLERY.entrance};
          travel={...travel,point:player,speed:0};
          playerY+=THREE.MathUtils.clamp(destY-playerY,-speed,speed);
          swimDepth=targetDepth=SEA_SURFACE-playerY;
          if(Math.abs(playerY-destY)<.06){
            playerY=destY;swimDepth=targetDepth=SEA_SURFACE-playerY;
            const entered=galleryPhase==="descending";
            galleryPhase=entered?"inside":"outside";
            if(entered){
              playerY=SHRINE_GALLERY.floorY+.04;
              swimDepth=targetDepth=SEA_SURFACE-playerY;
            }
          }
        } else if(galleryPhase==="inside"){
          if(Math.hypot(dx,dz)>.01||destination)galleryFocusIndex=null;
          // Walk on the actual stone floor: no submerged vertical controls,
          // no floaty swim velocity, and no sea-floor support sampling.
          const next=galleryStepWalk({...travel,point:player},
            {x:dx,z:dz},rawDelta,destination);
          travel=next;
          player=next.point;
          playerY=SHRINE_GALLERY.floorY+.04;
          swimDepth=targetDepth=SEA_SURFACE-playerY;
        } else {
        const swimAttempt = stepSwim(
          { ...travel, point: player },
          { x: dx, z: dz },
          rawDelta,
          destination,
        );
        // Rock geometry is collidable only below its submerged crown.
        // This fixes snorkelers clipping straight through the new reef,
        // without trapping surface swimmers above the same rock pillars.
        const canyonPoint=reefCanyonConstrainSwim(player,swimAttempt.point,playerY);
        const wetPoint=waterZone(player)==="south-channel"||
          waterZone(canyonPoint)==="south-channel"
          ?constrainSouthRockMove(player,canyonPoint,.75):canyonPoint;
        const nextTravel={
          ...swimAttempt,point:wetPoint,
          speed:swimStepBlocked(distance(player,swimAttempt.point),distance(player,wetPoint))
            ?0:swimAttempt.speed,
        };
        if(shouldClearSwimDestination({hasDestination:!!destination,
          blocked:nextTravel.speed===0&&!!destination&&
            Math.hypot(destination.x-player.x,destination.z-player.z)>.05,
          divingExitBlocked:false}))destination=null;
        const atExit=!isWater(nextTravel.point)||jetSkiPierHeight(nextTravel.point)!==null||
          groveHalfpipeSurface(nextTravel.point)!==null;
        const blockedExit=atExit && aquatic==="dive";
        if(blockedExit){
          travel={...travel,point:player,speed:0};
          destination=null;
        }else{
          travel=nextTravel;
          player=travel.point;
        }
        if(atExit && !blockedExit){
          swimDepth=targetDepth=0;
          setAquaticMode("land");
          playerY=groundHeight(player);
        }else{
          if(aquatic==="dive"){
            const vertical=advanceSwimDepth(swimDepth,targetDepth,maxDiveDepth(player),
              blockedExit,rawDelta);
            swimDepth=vertical.depth;
            targetDepth=vertical.target;
            if(vertical.surfaced)setAquaticMode("surface");
          }else{
            swimDepth=targetDepth=0;
          }
          playerY=SEA_SURFACE-(aquatic==="dive"?Math.max(.52,swimDepth):.42);
        }
        }
      } else if (useSkiRide) {
        if(!rideSnow){
          const started=performance.now();
          rideSnow=renderedSnowHeight(terrain,worldFloorHeight);
          canvas.dataset.skiIndexMs=(performance.now()-started).toFixed(2);
        }
        if (!ride) {
          ride = new SkiSimulation(rideSnow, player.x, player.z, "independent",false,skiCollision);
          skiHalfpipe=new SkiHalfpipeQualification();
          skiTricks=new SkiTrickQualification();
          skiTrickNotice.style.display="none";
          runoutComplete=false;
          ride.velocity.set(travel.heading.x, 0, travel.heading.z).multiplyScalar(travel.speed);
          ride.setHeading(travel.heading.x, travel.heading.z);
          if(!tracks){tracks = new SnowTracks(rideSnow);scene.add(tracks.mesh);}
        }
        // Local +X points left on screen with the skier facing downhill (+Z).
        skiInput.steer = -right;
        skiInput.pitch = forward;
        skiInput.roll = Number(keys.has("q")) - Number(keys.has("e"));
        const inRunout=!mountainHalfpipeApproachClearance(player);
        skiInput.brake = forward < 0 || inRunout;
        skiInput.tuck = forward > 0;
        skiInput.grab = keys.has("shift");
        ride.advance(rawDelta, readSkiInput,(sim,input)=>{
          const trick=skiTricks.observe(sim,input);
          if(trick?.qualified){
            skiTrickNotice.textContent=`${trick.name}° · clean landing`;
            skiTrickNoticeUntil=elapsed+2.2;
          }
          skiHalfpipe.observe({tick:sim.tick,x:sim.position.x,z:sim.position.z,
            vx:sim.velocity.x,speed:Math.hypot(sim.velocity.x,sim.velocity.z),
            grounded:sim.phase!=="air"&&sim.contact.some(Boolean)});
        });
        tracks?.update(ride);
        skiTrickNotice.style.display=elapsed<skiTrickNoticeUntil?"block":"none";
        player = {x:ride.position.x,z:ride.position.z};
        playerY = ride.position.y;
        const horizontal = Math.hypot(ride.velocity.x,ride.velocity.z);
        travel = {point:player,speed:horizontal,heading:horizontal>.05?
          {x:ride.velocity.x/horizontal,z:ride.velocity.z/horizontal}:travel.heading};
        airHeight = ride.phase==="air"?Math.max(.002,playerY-rideSnow(player.x,player.z)):0;
        verticalSpeed = ride.phase==="air"?ride.velocity.y:0;
        // Continue across the face boundary through landing and recovery.
        // Yield to exploration at rest, retaining the last travel heading.
        runoutComplete=inRunout && ride.phase==="riding" && horizontal<.06;
        if(runoutComplete)travel.speed=0;
        destination = null;
      } else if(scooterActive){
        if(!nativeScooter){
          nativeScooter=new NativeScooter(player,travel.heading,groundedObstacles);
          nativeScooterRig=scooterRigPool.acquire();
          scooterHud=document.createElement("div");scooterHud.setAttribute("aria-label","Scooter ride status");
          scooterHud.style.cssText="position:absolute;left:12px;top:34%;z-index:4;pointer-events:none;max-width:90%;padding:7px 12px;border:1px solid #ffffff55;border-radius:10px;background:#13252de0;color:#f3f6ef;font:600 13px/1.4 system-ui,sans-serif;text-align:center";
          host.appendChild(scooterHud);
          lastScooterTrickSerial=state.scooterTrick?.serial??0;
        }
        if(state.scooterTrick&&state.scooterTrick.serial!==lastScooterTrickSerial){lastScooterTrickSerial=state.scooterTrick.serial;nativeScooter.queueTrick(state.scooterTrick.trick);}
        const scooterStepStart=performance.now();
        const s=nativeScooter.step(rawDelta,{kick:forward>.15,brake:forward<-.15,steer:-right,pump:keys.has("shift"),preload:keys.has(" "),grind:keys.has("f")||!!state.scooterGrindHeld});
        scooterStepPeak=Math.max(scooterStepPeak,performance.now()-scooterStepStart);
        const pos=scooterWorldPosition(s),motion=scooterHandoff(s,SCOOTER_SCALE);
        scooterCamera=scooterCameraProfile(motion.speed/SCOOTER_SCALE);
        player={x:pos.x,z:pos.z};playerY=pos.y;
        travel={point:player,speed:motion.speed,heading:motion.heading};
        airHeight=motion.airborne?Math.max(.04,playerY-groundHeight(player)):0;verticalSpeed=motion.verticalSpeed;
        destination=null;const rigStart=performance.now();nativeScooterRig?.update(nativeScooter.simulation.visualState(),nativeScooter.simulation.course.height);scooterRigPeak=Math.max(scooterRigPeak,performance.now()-rigStart);
        canvas.dataset.scooterPumpCharge=s.pumpCharge.toFixed(2);canvas.dataset.scooterPumpEnergy=s.pumpEnergy.toFixed(3);canvas.dataset.scooterStance=scooterStance(s);canvas.dataset.scooterRail=s.rail?.id??"";canvas.dataset.scooterPhase=s.phase;canvas.dataset.scooterScore=String(s.score);canvas.dataset.scooterMessage=s.message;canvas.dataset.scooterTick=String(s.tick);
        if(scooterHud&&elapsed-lastScooterHudAt>.1){lastScooterHudAt=elapsed;canvas.dataset.scooterStepPeakMs=scooterStepPeak.toFixed(2);canvas.dataset.scooterRigPeakMs=scooterRigPeak.toFixed(2);scooterStepPeak=0;scooterRigPeak=0;scooterHud.textContent=`${(scooterHandoff(s).speed*3.6).toFixed(0)} km/h · ${s.score} pts · ${s.phase==="ground"?(scooterStance(s)==="push"?"Pushing":"Riding"):s.message}`;}
      } else {
        const previousHeading={...travel.heading};
        const travelStep=(current:Travel,seconds:number)=>stepTravel(
          current,{ x: dx, z: dz },seconds,
          skimHeat.phase==="ready" ? "run" : state.activity,
          caveLayer === "surface"
            ? (airHeight < 0.2 ? groundedObstacles : obstacles)
            : caveSolids,
          keys.has("shift")||(skimHeat.phase==="ready"&&usingStick&&forward>.75),destination,airHeight,supportHeight,
          activeRideBoost(rideBoost,elapsed) && isBoostActivity(state.activity),
          playerY,
        );
        const startTravel={...travel,point:player};
        // Only the menu-armed, grounded ski approach on its authored corridor
        // may consume extra wall time. The existing movement/collision solver
        // remains authoritative for each small substep.
        if(bigAir.phase==="armed"&&state.activity==="ski"&&caveLayer==="surface"&&
          aquatic==="land"&&airHeight<=.001&&verticalSpeed===0&&
          !jetSki&&!jetChoosing&&!climb&&!grind&&discGolf.phase==="off"&&
          skimHeat.phase==="off"&&trial.phase!=="armed"&&trial.phase!=="running"&&
          !destination&&bigAirClearance(player)&&player.z<BIG_AIR.lip.z&&rawDelta>.05){
          const advance=advanceApproach(startTravel,rawDelta,travelStep,(before,after)=>{
            if(bigAirCrossedLip(before.point,after.point,after.heading,"ski",after.speed,true)){
              approachLipFrom=before.point;return true;
            }
            return after.point.z>=BIG_AIR.lip.z||!bigAirClearance(after.point)||
              isWater(after.point)||after.speed===0;
          });
          travel=advance.state;
        }else travel=travelStep(startTravel,dt);
        if(state.activity==="skate"){
          const turn=Math.atan2(
            previousHeading.x*travel.heading.z-previousHeading.z*travel.heading.x,
            previousHeading.x*travel.heading.x+previousHeading.z*travel.heading.z);
          skateCarveLean=advanceSkateLean(skateCarveLean,travel.speed,turn,dt);
        }else skateCarveLean*=Math.exp(-dt*10);
        if (
          destination &&
          (distance(travel.point, destination) < 0.3 ||
            (travel.speed === 0 && distance(player, destination) > 0.3))
        ) destination = null;
        const nextLayer = nextCaveLayer(caveLayer, previousPoint, travel.point, playerY);
        if (nextLayer !== caveLayer) {
          caveLayer = nextLayer;
          airHeight = verticalSpeed = 0;
        }
        player = travel.point;
        if(state.activity!=="skate")halfpipeStall=null;
        if(state.activity==="skate"&&airHeight<=.001&&!grind&&elapsed>halfpipeStallCooldown){
          halfpipeStall=captureHalfpipeStall(previousPoint,player,travel.heading);
          if(halfpipeStall){
            player={...halfpipeStall.point};travel={...travel,point:player,speed:0};
            commitSkateTrick({...skateTrick,lastLabel:"Tail stall · Space to re-enter fakie"});
          }
        }
        if(state.activity==="skate"&&caveLayer==="surface"&&
          aquatic==="land"&&!skateLoopRide&&!skateTunnelRide&&!skateRailGapRide&&!grind&&airHeight<=.001&&
          skateTrick.phase==="ground"&&skateTrick.manual==="none"&&
          elapsed-lastSkateLoopEnd>1.4&&
          skateLoopEntryDirection(previousPoint,player,travel.heading,travel.speed)!==0){
          const exitPoint={x:SKATE_LOOP.center.x-SKATE_LOOP.exitOffset,
            z:SKATE_LOOP.center.z+SKATE_LOOP.laneOffset};
          const direction=skateLoopEntryDirection(previousPoint,player,travel.heading,travel.speed) as 1|-1;
          const lane=SKATE_LOOP.center.z+(player.z-(direction===1?SKATE_LOOP.center.z:exitPoint.z));
          skateLoopRide=beginSkateLoop(travel.speed,
            groundHeight(SKATE_LOOP.center),lane,groundHeight(exitPoint),direction);
          const loopLens=skateLoopCamera(skateLoopRide);
          camera.position.set(loopLens.position.x,loopLens.position.y,loopLens.position.z);
          look.set(loopLens.look.x,loopLens.look.y,loopLens.look.z);
          camera.lookAt(look);
          const loopStart=skateLoopSample(skateLoopRide);
          player=loopStart.point;playerY=loopStart.y;
          travel={point:player,speed:Math.abs(skateLoopRide.speed),heading:loopStart.heading};
          destination=null;lastRampAt=elapsed;skateLoopEntries++;
        }
        if(state.activity==="skate"&&!skateLoopRide&&!skateTunnelRide&&!skateRailGapRide&&
          !grind&&airHeight<=.001&&elapsed-lastSkateLoopEnd>.3){
          const next=beginSkateTunnelRide(player,travel.heading,travel.speed);
          if(next){skateTunnelRide=next;skateTunnelEntries++;destination=null;}
        }
        if(skimHeat.phase==="ready"&&isWater(player)){
          // Carry the board across wet sand, but never switch to swimming
          // before dropping it. This also blocks a stranded ready state.
          player=previousPoint;travel={...travel,point:player,speed:0};
        }
        if(skateLoopRide){
          // Starting at the seam retains 3D track support this same frame.
          playerY=skateLoopSample(skateLoopRide).y;
          airHeight=verticalSpeed=0;
        } else if (isWater(player)&&jetSkiPierHeight(player)===null&&groveHalfpipeSurface(player)===null) {
          const steppedIn = !isWater(previousPoint) && airHeight < 0.12;
          if (steppedIn) {
            setAquaticMode("surface");
            swimDepth = targetDepth = 0;
            airHeight = verticalSpeed = 0;
            playerY = SEA_SURFACE - 0.42;
          } else {
            verticalSpeed -= dt * 12;
            playerY = previousY + verticalSpeed * dt;
            airHeight = Math.max(0, playerY - SEA_SURFACE);
            if (playerY <= SEA_SURFACE - 0.05) {
              setAquaticMode("surface");
              swimDepth = targetDepth = 0;
              airHeight = verticalSpeed = 0;
              playerY = SEA_SURFACE - 0.42;
            }
          }
        } else {
          const supportY=supportHeight(player);
          // Even after gravity completes, the player may be BELOW an
          // elevated beam / boulder lid. Retain natural terrain support there
          // until the avatar physically reaches the elevated top from above.
          // Otherwise frame N lands correctly and frame N+1 snaps upward.
          const groundY=caveLayer==="surface"&&!(state.activity==="skate"&&airHeight<=.001&&onSkateTransition(player))?
            airborneSupportHeight(previousY,supportY,
              terrainHeight(player.x,player.z)):supportY;
          const timberLip=state.activity==="ski" && caveLayer==="surface" &&
            bigAir.phase==="idle" && airHeight===0 && verticalSpeed===0
            ? timberExit(previousPoint,player,travel.speed):null;
          if(timberLip && Math.abs(previousY-timberTop(timberLip,1))<.8){
            verticalSpeed=3.5+Math.min(2.5,travel.speed*.17);
            airHeight=.025;
          }
          // Integrate in world space: crossing a ramp lip must not subtract its
          // deck height from an airborne rider's trajectory.
          if (airHeight > 0 || verticalSpeed > 0) {
            const airborne = stepAirborne(previousY, verticalSpeed, groundY, dt);
            const landing = state.activity === "ski" && caveLayer === "surface" && bigAir.phase === "idle"
              ? timberLanding(player, travel.heading, previousY, airborne.y) : null;
            if (landing) {
              player = landing.point;
              travel.point = player;
              grind = { log: landing.log, t: landing.t, direction: 1,
                style: "fifty-fifty", mode: "ski", covered: 0 };
            }
            playerY = landing?.y ?? airborne.y;
            airHeight = airborne.airHeight;
            verticalSpeed = airborne.verticalSpeed;
          } else {
            playerY = groundY;
            verticalSpeed = 0;
          }
          const modeForRamp = effectiveActivity(
            skimHeat.phase==="ready" ? "run" : state.activity,player);
          if (!skateLoopRide && bigAir.phase!=="armed" && airHeight === 0 && elapsed - lastRampAt > 1.1) {
            const ramp = rampImpulseCrossing(
              previousPoint, player, travel.heading, modeForRamp, travel.speed,
            );
            // Classic timber ski kickers may launch riders normally.
            // The scored Alpine Ski Jump still requires explicit menu authorization.
            if (ramp && ramp.id !== lastRampId) {
              if(modeForRamp==="skate"){
                skateLastTakeoff=ramp.id;
                if(ramp.id==="redwood-bowl-exit"){
                  skateBowlExits++;
                  skateBowlFlightActive=true;
                }
              }
              lastRampAt = elapsed;
              lastRampId = ramp.id;
              verticalSpeed = ramp.impulse;
              airHeight = 0.03;
              // A fast, deliberate quarterpipe launch earns a stylish trick
              // without requiring a second, midair keypress from visitors.
              if(modeForRamp==="skate"&&insideSkatePark(player)&&
                travel.speed>=6&&skateTrick.phase==="ground")launchAssistedSkateTrick();
            } else if (!ramp || modeForRamp==="ski") {
              lastRampId = "";
            }
          }
        }
      }

      if(skimHeat.phase!=="off"&&skimHeat.phase!=="riding"&&skimHeat.phase!=="finished"){
        const previousPhase=skimHeat.phase;
        const activeDelta=Math.max(0,Math.min(rawDelta,.5));
        const slices=Math.max(1,Math.ceil(activeDelta/.05));
        for(let slice=0;slice<slices;slice++){
          skimHeat=stepSkimHeat(skimHeat,player,activeDelta/slices,
            surfClock-activeDelta+(slice+1)*activeDelta/slices,0,false).heat;
          if(skimHeat.phase==="finished")break;
        }
        if(previousPhase==="recovering"&&skimHeat.phase==="ready"){
          const x=Math.max(-13,Math.min(13,player.x));
          player={x,z:northShoreZ(x)-6.8};
          playerY=groundHeight(player);
          travel={point:player,speed:0,heading:{x:0,z:1}};
          yaw=Math.PI;clearInput();destination=null;
        }
        if(skimHeat.phase==="finished"&&isWater(player)){
          const x=Math.max(-13,Math.min(13,player.x));
          player={x,z:northShoreZ(x)-6.8};
          playerY=groundHeight(player);
          travel={point:player,speed:0,heading:{x:0,z:1}};
          yaw=Math.PI;
        }
        if(previousPhase!==skimHeat.phase)callbacks.onSkim(skimHeat);
      }
      if(skimHeat.phase!=="off"&&skimHeat.phase!=="finished"&&elapsed-lastSkimUpdate>.18){
        callbacks.onSkim(skimHeat);lastSkimUpdate=elapsed;
      }
      // Restore the south shoreline transition omitted from the curated iLand port.
      // Land remains clamped to -96; only grounded outward intent can enter water.
      if(!scooterActive&&aquatic==="land"&&caveLayer==="surface"&&!jetSki&&!jetChoosing&&
         discGolf.phase==="off"&&skimHeat.phase==="off"&&
         !skateLoopRide&&!skateTunnelRide&&!skateRailGapRide&&
         bigAir.phase!=="flying"){
        const entry=southCoastEntry(player,{x:dx,z:dz},true,
         airHeight<.15&&Math.abs(verticalSpeed)<.25);
        if(entry){
          player=entry;
          travel={...travel,point:entry,speed:Math.min(travel.speed,3.2)};
          swimDepth=targetDepth=0;airHeight=verticalSpeed=0;
          setAquaticMode("surface");
          playerY=SOUTH_ENTRY_SURFACE_Y;destination=null;
          canvas.dataset.southShoreEntry="true";
        }
      }
      // Record the first real physical touchdown after the predicted pop,
      // even when the board drops into water or leaves the reserved meadow.
      if(skateBowlFlightActive&&(aquatic!=="land"||
        (airHeight<=.001&&verticalSpeed<=0&&!grind))){
        const safe=aquatic==="land"&&insideSkatePark(player,-.5)&&!isWater(player);
        if(safe)skateBowlLandings++;else skateBowlFailedLandings++;
        skateBowlLastLanding=player.x.toFixed(2)+","+player.z.toFixed(2);
        skateBowlLastLandingSpeed=travel.speed;
        skateBowlFlightActive=false;
      }

      // Skiing may launch from any steep downhill edge on the mountain.
      // The original marked kicker remains as a deliberate easy starting point.
      // A sustained attempted ride with no translation signals a bad
      // obstacle/terrain contact. Intentional grinds, loops and airborne tricks
      // are exempt; the recovery is strictly local and uses safe support.
      const watchedRideMode=isRideMode(state.activity)?state.activity:
        state.activity==="run"&&elapsed-lastFlightExitAt<12?"ski":state.activity;
      if(isRideMode(watchedRideMode)&&caveLayer==="surface"&&
         aquatic==="land"&&!jetSki&&!jetChoosing&&
         discGolf.phase==="off"&&skimHeat.phase==="off"){
        const controlled=(watchedRideMode==="skate"&&onSkateTransition(player))||!!ride||!!grind||!!climb||!!skateLoopRide||
          !!skateTunnelRide||!!skateRailGapRide||
          bigAir.phase==="armed"||bigAir.phase==="flying";
        const grounded=airHeight<=.03&&Math.abs(verticalSpeed)<.15;
        const moving=Math.hypot(dx,dz)>.16;
        const clear=grounded&&moving&&
          isSafeRideContact(player,groundedObstacles,groundHeight);
        const result=advanceRideRecovery(rideRecovery,{
          point:player,previous:previousPoint,mode:watchedRideMode,
          dt:Math.min(rawDelta,.2),moving,grounded,
          controlledStunt:controlled,clear,
        });
        rideRecovery=result.state;
        if(result.recover&&elapsed-lastRideRecoveryAt>2){
          const safe=findRideRecoveryPoint(player,travel.heading,
            rideRecovery.anchor,groundedObstacles,groundHeight);
          if(safe){
            player=safe;playerY=groundHeight(player);
            travel={...travel,point:player,speed:0};
            airHeight=verticalSpeed=0;destination=null;
            lastRampAt=elapsed;lastRideRecoveryAt=elapsed;
            rideRecovery={...rideRecovery,blockedFor:0,
              anchor:{...player},recoveries:rideRecovery.recoveries+1};
            canvas.dataset.rideRecovery="released";
          }else{
            rideRecovery={...rideRecovery,blockedFor:0};
            canvas.dataset.rideRecovery="no-safe-landing";
          }
        }
        canvas.dataset.rideRecoveryCount=String(rideRecovery.recoveries);
        canvas.dataset.rideBlockedSeconds=rideRecovery.blockedFor.toFixed(2);
      }else rideRecovery={...rideRecovery,blockedFor:0};
      if(rideFlightContinuity&&airHeight<=.001&&verticalSpeed===0)
        rideFlightContinuity=false;
      const skiEligible=state.activity==="ski"&&bigAir.phase==="armed"&&
        elapsed-lastRampAt>1.1&&
        discGolf.phase==="off"&&!jetSki&&!jetChoosing&&
        trial.phase!=="running"&&trial.phase!=="armed"&&
        !climb&&!grind&&aquatic==="land"&&airHeight<.1&&
        mountainJumpEligible(player,supportHeight(player),travel.speed);
      // Free skiing follows ordinary collision/gravity. Only the explicit
      // Ski Jump menu may arm the marked lip and trigger its flight/HUD.
      const markedLip=bigAir.phase==="armed"&&
        bigAirCrossedLip(approachLipFrom??previousPoint,player,travel.heading,state.activity,
          travel.speed,true);
      if(shouldLaunchAuthoredSkiJump(state.activity,bigAir.phase,
        skiEligible&&markedLip)){
        bigAir=launchBigAir(player,supportHeight(player),travel.speed,
          travel.heading,false);
        playerY=bigAir.y;
        airHeight=Math.max(.04,playerY-supportHeight(player));
        verticalSpeed=bigAir.verticalSpeed;
        lastRampAt=elapsed;
        callbacks.onBigAir(bigAir);
      }
      // Spins rotate the rendered skier without modifying classic terrain,
      // travel velocity, collision or menu authorization for the big jump.
      const classicAirborne=state.activity==="ski"&&aquatic==="land"&&
        !climb&&!grind&&!jetSki&&discGolf.phase==="off"&&
        (airHeight>.035||verticalSpeed>.1||bigAir.phase==="flying");
      const previousSpinSerial=classicSkiSpin.serial;
      if(state.activity==="ski"){
        classicSkiSpin=advanceClassicSkiSpin(classicSkiSpin,dt,
          classicAirborne,bigAir.phase!=="missed",{
            spin:right,flip:forward,
          },airHeight);
        if(classicSkiSpin.serial!==previousSpinSerial&&classicSkiSpin.latestName){
          skiTrickNotice.textContent=classicSkiSpin.latestName+" · "+
            (classicSkiSpin.landing==="clean"?"clean landing":
             classicSkiSpin.landing==="short"?"under-rotated":"landing missed");
          skiTrickNoticeUntil=elapsed+2.4;
        }
      }
      if(!ride)skiTrickNotice.style.display=state.activity==="ski"&&
        elapsed<skiTrickNoticeUntil?"block":"none";
      // Disc golf temporarily borrows the upright run rig instead of
      // inheriting a sideways skateboard pose from equipment selection.
      const mode = effectiveActivity(
        discGolf.phase!=="off" ||
        (skimHeat.phase!=="off"&&skimHeat.phase!=="finished")
          ? "run" : state.activity,player);
      if(mode!=="skate"&&(skateTrick.phase!=="ground"||skateTrick.manual!=="none")){
        skateTrick={...idleSkateTrick(),best:skateTrick.best};skateHasBeenAirborne=false;
        skateResultAt=-Infinity;
      }
      if(mode==="skate"&&skateTrick.manual!=="none"){
        const next=stepSkateManual(skateTrick,dt,travel.speed,elapsed);
        commitSkateTrick(next);
      }
      if(mode==="skate"&&skateTrick.phase==="air"){
        if(airHeight>.12)skateHasBeenAirborne=true;
        if(skateHasBeenAirborne&&airHeight<=.001&&!grind){
          const landing=finishSkateTrick(skateTrick,elapsed,travel.speed);
          if(landing.bails>skateTrick.bails)travel={...travel,speed:travel.speed*.32};
          commitSkateTrick(landing);skateHasBeenAirborne=false;
        }
      }
      if(trial.phase==="armed" || trial.phase==="running") {
        const previousTrial=trial;
        trial=tickJoshuaTrial(trial,previousPoint,player,dt,mode);
        if(trial.phase!==previousTrial.phase || trial.nextGate!==previousTrial.nextGate ||
          elapsed-lastTrialUpdate>.24) {
          callbacks.onChallenge({...trial,ghostPlace:joshuaRacePlace(trial,player)});
          lastTrialUpdate=elapsed;
        }
      }
      canvas.dataset.trialPhase=trial.phase;
      canvas.dataset.trialCheckpoint=String(trial.nextGate);
      rideVisual.updateGhosts(trial);
      if(trial.phase==="armed"||trial.phase==="running"||trial.phase==="complete"){
        canvas.dataset.joshuaGhosts=String(JOSHUA_GHOSTS.length);
        canvas.dataset.joshuaPlace=String(joshuaRacePlace(trial,player));
        canvas.dataset.joshuaProgress=joshuaPlayerFraction(trial,player).toFixed(3);
      }else canvas.dataset.joshuaGhosts="0";
      const swimming = aquatic !== "land" && galleryPhase!=="inside";
      const walking = travel.speed > 0.05
        ? Math.sin(elapsed * (galleryPhase==="inside"?7.2:
          swimming ? 9 : mode === "run" ? 14 : 10))
        : 0;
      const surfing=skimHeat.phase==="riding";
      const skimEquipped=skimHeat.phase!=="off"&&skimHeat.phase!=="finished";
      board.visible = !skimEquipped && !swimming && mode === "skate";
      if(halfpipeStall&&(state.activity!=="skate"||distance(player,halfpipeStall.point)>1))halfpipeStall=null;
      const trickPose=skateTrickPose(skateTrick,elapsed);
      board.rotation.set(mode==="skate"?trickPose.pitch:0,mode==="skate"?trickPose.yaw:0,mode==="skate"?trickPose.roll:0);
      board.position.y=mode==="skate"&&skateTrick.phase==="air"?Math.sin(Math.PI*trickPose.progress)*.19:0;
      bike.visible = !skimEquipped && !swimming && mode === "bike";
      skis.visible = !skimEquipped && !swimming && mode === "ski";
      // Mountain snow is a ski-mode surface: natural terrain by default, the
      // banks and terrain share the same snow transition.
      const snowTarget = skis.visible ? 1 : 0;
      if (terrainSnowBlend !== snowTarget) {
        terrainSnowBlend = THREE.MathUtils.clamp(
          terrainSnowBlend + Math.sign(snowTarget - terrainSnowBlend) * THREE.MathUtils.clamp(rawDelta,0,.1) / .9, 0, 1);
        const attr = terrainColorAttr.array as Float32Array;
        for (let i = 0; i < attr.length; i++)
          attr[i] = terrainNaturalColors[i] + (terrainSnowColors[i] - terrainNaturalColors[i]) * terrainSnowBlend;
        terrainColorAttr.needsUpdate = true;
        canvas.dataset.mountainSnow = terrainSnowBlend.toFixed(2);
      }
      chalk.visible = !skimEquipped && !swimming && mode === "boulder";
      skimEquipment.visible=skimEquipped;
      skimProps.forEach((prop,i)=>{
        prop.visible=!(skimEquipped&&skimHeat.board===i);
        if(skimTails[i])skimTails[i].visible=prop.visible;
      });
      const trick=surfing?skimHeat.pendingTrick:null;
      const trickSpin=skimHeat.spin;
      const avatarTurn=trick==="three-sixty"?trickSpin:
        trick==="big-spin"?trickSpin*.5:0;
      const boardTurn=trick==="shuvit"?trickSpin:
        trick==="big-spin"?trickSpin:0;
      const skimContact=surfing?skimBoardContact(player,travel.heading,
        surfClock,SEA_SURFACE,p=>worldFloorHeight(p.x,p.z)):null;
      if(skimEquipped){
        skimDeck.material=skimDeckMaterials[skimHeat.board??0];
        rideTail.visible=skimHeat.board!==1;
        // Geometry is horizontal in its own coordinates; spin is around
        // world-up, not the old sideways extrusion axis. Rider and board share
        // one support frame, so their feet do not separate on wave slopes.
        skimEquipment.position.set(surfing?0:.74, surfing?0:.87,surfing?0:.15);
        skimEquipment.rotation.set(surfing?0:Math.PI/2,surfing?boardTurn:0,surfing?0:-.12);
        skimDeck.rotation.set(0,0,0);
      }
      const poseBlend=1-Math.exp(-Math.min(rawDelta,.15)*14);
      const grounded=surfing&&skimHeat.air<.02;
      skimPosePitch+=((grounded?skimContact?.pitch??0:0)-skimPosePitch)*poseBlend;
      skimPoseRoll+=((grounded?skimContact?.roll??0:0)-skimPoseRoll)*poseBlend;
      canvas.dataset.skimBoardPitch=skimPosePitch.toFixed(3);
      canvas.dataset.skimBoardRoll=skimPoseRoll.toFixed(3);
      canvas.dataset.skimBoardContact=(skimContact?.centerY??0).toFixed(3);
      canvas.dataset.skimWashDepth=(skimContact?.wash??0).toFixed(3);
      snorkel.visible = swimming;
      const running = galleryPhase==="inside" ||
        (!swimming && !surfing && (mode === "run" || mode === "boulder"));
      const discGolfAiming=discGolf.phase!=="off" &&
        discGolf.phase!=="flying"&&!discGolf.presentationPending;
      const discGolfHeading=discGolfAiming?
        discGolfAimedHeading(player,discGolfNextTarget(discGolf),
          DISC_GOLF_HOLES[discGolf.holeIndex].target,
          state.discGolfPreview?.aimOffset??0,travel.heading):null;
      slingGuide.visible=!!discGolfHeading&&state.discGolfSwingStage==="power"&&!!state.discGolfPreview;
      if(slingGuide.visible&&discGolfHeading&&state.discGolfPreview){
        const h=discGolfHeading,rx=h.z,rz=-h.x;
        const depth=state.discGolfPreview.power/100*2;
        const side=-state.discGolfPreview.accuracy*.9;
        slingPositions.set([
          player.x-rx*.65,playerY+1.15,player.z-rz*.65,
          player.x-h.x*depth+rx*side,playerY+1.05,player.z-h.z*depth+rz*side,
          player.x+rx*.65,playerY+1.15,player.z+rz*.65,
        ]);
        slingGeometry.attributes.position.needsUpdate=true;
      }
      if(discGolfHeading)travel={...travel,speed:0,heading:discGolfHeading};
      const skiGrounded=mode==="ski"&&aquatic==="land"&&caveLayer==="surface"&&
        galleryPhase==="outside"&&airHeight<=.001&&!grind&&!climb&&bigAir.phase==="idle";
      const skiAirPose=skiPresentation&&mode==="ski"&&aquatic==="land"&&airHeight>.001&&
        bigAir.phase==="idle"&&skiPoseReady;
      skiKnees.forEach(k=>{k.visible=skiGrounded||skiAirPose});
      const headingYaw = discGolfHeading
        ? Math.atan2(discGolfHeading.x,discGolfHeading.z)
        : travel.speed > 0.05 || mode==="skate" || surfing
          ? Math.atan2(travel.heading.x,travel.heading.z)
          : explorer.rotation.y;

        legs.forEach((leg,i)=>{
          leg.rotation.set(0,0,0);
          leg.position.z=0;
          const side=i===0?-1:1;
          leg.position.x=side*(!swimming&&(mode==="skate"||surfing)?.43:.16);
          leg.scale.y=!swimming&&mode==="skate"?.72-trickPose.crouch*.25:.72;
          leg.position.y=!swimming&&mode==="skate"?.03+leg.scale.y/2+trickPose.crouch*.25:.39;
        });
      if (swimming) {
        bodyRoot.position.set(0, 0, 0);
        bodyRoot.rotation.set(0, 0, 0);
        const kick = travel.speed > 0.05 ? Math.sin(elapsed * 8.5) : 0;
        legs[0].rotation.x = 0.18 + kick * 0.42;
        legs[1].rotation.x = 0.18 - kick * 0.42;
        arms[0].rotation.x = -1.45 + walking * 0.34;
        arms[1].rotation.x = -1.45 - walking * 0.34;
        // Local +Z is the explorer's forward direction. Positive X pitch points
        // the face/mask toward the ocean floor; the previous negative sign looked skyward.
        const pronePitch = aquatic === "dive" ? 1.36 : 1.5;
        explorer.rotation.set(
          pronePitch,
          headingYaw,
          Math.sin(elapsed * 1.2) * (aquatic === "dive" ? 0.035 : 0.055),
        );
        explorer.position.set(
          player.x,
          playerY + (aquatic === "surface" ? Math.sin(elapsed * 2.1) * 0.035 : 0),
          player.z,
        );
      } else {
        const bikePose = mode === "bike";
        bodyRoot.position.set(
          0,
          bikePose
            ? bikeSeatLocal.y - riderHipLocal.y * Math.cos(bikeBodyLean)
            : surfing ? .048 : mode==="skate" ? .15+board.position.y-trickPose.crouch*.25 : 0,
          bikePose
            ? bikeSeatLocal.z -
              (riderHipLocal.y * Math.sin(bikeBodyLean) +
                riderHipLocal.z * Math.cos(bikeBodyLean))
            : 0,
        );
        // Board +Z follows travel; human +Z faces across it. Root owns spins
        // and fakie once, so the body offset never rotates steering or gear.
        bodyRoot.rotation.set(bikePose ? bikeBodyLean : 0, mode==="skate"||surfing?Math.PI/2:0, 0);

        legs[0].rotation.x = surfing ? 0 : running ? walking * 0.6 : bikePose ? 0.58 + walking * 0.28 :
          mode==="skate" ? 0 : .2;
        legs[1].rotation.x = surfing ? 0 : running ? -walking * 0.6 : bikePose ? 0.58 - walking * 0.28 :
          mode==="skate" ? 0 : .2;
        // Single elastic backswing: shoulder reaches behind the body during
        // Space hold, then follows through as the disc takes flight.
        const throwProgress=THREE.MathUtils.clamp(state.discGolfSwingAmount,0,1);
        const throwArm=discGolf.phase!=="off"?
          discGolf.phase==="flying" ?
            -.75-1.3*Math.max(0,1-discGolf.flightTime/.43) :
          state.discGolfSwingStage==="power" ?
            -.75+.65*throwProgress :
          state.discGolfSwingStage==="released" ? -2.05 : -.75 : null;
        // Counterbalance with the arms while the feet follow the wave plane.
        const skimBalance=grounded?(skimHeat.edge??0)*Math.min(1,skimHeat.speed/8)*.31:0;
        arms[0].rotation.x = surfing?-1.23+skimBalance:throwArm!==null?throwArm:
          climb ? -2 : running ? -walking * 0.4 : bikePose ? 0.82 :
          mode==="skate" ? trickPose.grab==="left" ? .48 : -.6+trickPose.crouch*.45 : -.75;
        arms[1].rotation.x = surfing?-1.17-skimBalance:climb ? -1.6 : running ? walking * 0.4 : bikePose ? 0.82 :
          mode==="skate" ? trickPose.grab==="right" ? .48 : -.6+trickPose.crouch*.45 : -.75;
        if(bunker&&bunker.phase!=="inside"&&bunkerPose&&(bunkerPose.grabbing||bunkerPose.swinging)){
          // Both hands overhead on the vine, body hanging from the grip and
          // leaning into the arc; legs tuck through the bottom of the swing
          // and extend again for the landing.
          const pose=bunkerPose;
          arms[0].rotation.set(-2.95,0,.16);
          arms[1].rotation.set(-2.95,0,-.16);
          const legSwing=pose.swinging?-.25-pose.legTuck*.85:.15;
          legs[0].rotation.x=legSwing;
          legs[1].rotation.x=legSwing+(pose.swinging?.12:0);
          bodyRoot.rotation.set(pose.lean,0,Math.sin(elapsed*2.1)*.015);
          canvas.dataset.vinePose=[pose.lean,pose.legTuck,pose.speed]
            .map(v=>v.toFixed(2)).join(",");
        }else{
          arms[0].rotation.z=0;arms[1].rotation.z=0;
          canvas.dataset.vinePose="";
        }
        // Match wheel/stance samples to the exact support layer selected by
        // movement physics. Sampling an overhead beam as the ground here would
        // visually lift the avatar even when the collision solver stayed below.
        const rigSupport=(p:Point)=>galleryPhase==="inside"?
          SHRINE_GALLERY.floorY:bunker?playerY:
          caveLayer==="surface"&&!(mode==="skate"&&airHeight<=.001&&onSkateTransition(player))?
          airborneSupportHeight(playerY,supportHeight(p),
            terrainHeight(p.x,p.z)):supportHeight(p);
        const bikeContact = mode==="bike"&&airHeight<=.001&&!climb&&!grind
          ? bikeTerrainPose(player,travel.heading,rigSupport):null;
        const footprint = mode === "bike"
          ? { length: 1.05, width: 0.55 }
          : mode === "skate"
            ? { length: 1.1, width: 0.42 }
            : mode === "ski"
              ? { length: 1.35, width: 0.46 }
              : { length: 0.25, width: 0.2 };
        const contact = terrainContact(player, travel.heading, footprint.length, footprint.width, rigSupport);
        const pipeContact=mode==="skate"&&airHeight<=.001&&!climb&&!grind&&
          !skateLoopRide&&!skateTunnelRide&&!skateRailGapRide?skateSurfaceContact(player,travel.heading):null;
        if(pipeContact){
          // A slow rollback travels fakie; it must not spin the rider 180°.
          if(halfpipeFacing && pipeContact.forward.dot(halfpipeFacing)<0){
            const reverse=skateSurfaceContact(player,{x:-travel.heading.x,z:-travel.heading.z})!;
            pipeContact.rotation.copy(reverse.rotation);pipeContact.forward.copy(reverse.forward);
          }
          halfpipeFacing=pipeContact.forward.clone();
        }else if(!onSkateTransition(player)||state.activity!=="skate")halfpipeFacing=null;
        halfpipeCrouch=advanceHalfpipeStance(halfpipeCrouch,
          pipeContact?player:{x:1e6,z:1e6},travel.heading,travel.speed,dt);
        const skateContact=!pipeContact&&mode==="skate"&&airHeight<=.001&&!climb&&!grind&&
          !skateLoopRide&&!skateTunnelRide&&!skateRailGapRide
          ? wheelTerrainPose(player,travel.heading,rigSupport,
            {radius:.1111,axleY:-.02,halfWheelbase:.63,halfTrack:.33,
             roll:contact.roll+skateCarveLean}):null;
        const gearMode = mode === "bike" || mode === "skate" || mode === "ski";
        const supportLift =
          gearMode && airHeight <= 0.001 && !climb && !grind && !skateLoopRide && !skateTunnelRide
            ? Math.max(0, contact.support - rigSupport(player))
            : 0;
        const pitchAngle = skateContact?.pitch ?? bikeContact?.pitch ?? (running || climb || skateRailGapRide ? 0 : contact.pitch);
        const rollAngle =
          (gearMode&&!skateRailGapRide&&!bikeContact ? contact.roll : 0) +
          (mode === "skate" ? skateCarveLean : 0);
        const loopPitch=skateLoopRide?skateLoopSample(skateLoopRide).pitch:0;
        const tubeRoll=skateTunnelRide?
          skateTunnelSample(skateTunnelRide,groundHeight).roll:0;
        explorer.rotation.set(skateLoopRide?loopPitch:
          skateTunnelRide?0:surfing?skimPosePitch:pitchAngle+
            (mode==="ski"?classicSkiSpin.flipDegrees*Math.PI/180:0),
          headingYaw+(discGolfHeading?0:avatarTurn)+(mode==="skate"?trickPose.bodyYaw:0)+
            (mode==="ski"?classicSkiDisplayYaw(classicSkiSpin):0),
          skateLoopRide?0:skateTunnelRide?tubeRoll:
            surfing?skimPoseRoll:rollAngle,
          "YXZ");
        if(skateLoopRide){
          const pose=skateLoopSample(skateLoopRide);
          explorer.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
            new THREE.Vector3(...pose.right),new THREE.Vector3(...pose.up),
            new THREE.Vector3(...pose.forward)));
        }
        if(skateTunnelRide){
          const pose=skateTunnelSample(skateTunnelRide,groundHeight);
          explorer.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
            new THREE.Vector3(...pose.right),new THREE.Vector3(...pose.up),new THREE.Vector3(...pose.forward)));
        }
        // Audit the ACTUAL avatar transform for the throwing direction.
        if(discGolfHeading){
          const actualForward=new THREE.Vector3(0,0,1)
            .applyQuaternion(bodyRoot.quaternion).applyQuaternion(explorer.quaternion);
          canvas.dataset.discGolfAimedYaw=Math.atan2(discGolfHeading.x,discGolfHeading.z).toFixed(4);
          canvas.dataset.discGolfFacingDot=(
            actualForward.x*discGolfHeading.x+
            actualForward.z*discGolfHeading.z).toFixed(4);
          canvas.dataset.discGolfBodyYaw=bodyRoot.rotation.y.toFixed(4);
        }else{
          canvas.dataset.discGolfFacingDot="";
          canvas.dataset.discGolfAimedYaw="";
          canvas.dataset.discGolfBodyYaw="";
        }
        if (grind) {
          const logDx = grind.log.b.x - grind.log.a.x;
          const logDz = grind.log.b.z - grind.log.a.z;
          const logLength = Math.max(1e-6, Math.hypot(logDx, logDz));
          const alongX = (logDx / logLength) * grind.direction;
          const alongZ = (logDz / logLength) * grind.direction;
          const logYaw = Math.atan2(alongX, alongZ);
          const groundA = groundHeight(grind.log.a);
          const groundB = groundHeight(grind.log.b);
          const logPitch = -Math.atan2(
            (groundB - groundA) * grind.direction,
            logLength,
          );
          explorer.rotation.set(
            logPitch,
            logYaw + (grind.style === "boardslide" ? Math.PI / 2 : 0),
            grind.style === "boardslide" ? 0.06 : 0,
          );
        }
        bikeWheels.forEach(wheel => wheel.rotateZ(travel.speed * dt / .586));
        explorer.position.set(
          player.x,
          (skateContact?.y ?? bikeContact?.y ?? playerY) + (surfing?skimHeat.air:0) + (bikeContact||skateContact?0:supportLift) +
            (surfing ? 0.04 : mode === "skate" ? (skateContact?0:0.18) : mode === "bike" ? 0 : mode === "ski" ? 0.08 : 0) +
            (running ? Math.abs(walking) * 0.045 : 0),
          player.z,
        );
        if(skateLoopRide){
          const pose=skateLoopSample(skateLoopRide);
          explorer.position.set(pose.point.x+pose.up[0]*(.1311+pose.wheelLift),
            pose.y+pose.up[1]*(.1311+pose.wheelLift),pose.point.z+pose.up[2]*(.1311+pose.wheelLift));
        }
        if(skateTunnelRide){
          const pose=skateTunnelSample(skateTunnelRide,groundHeight),lift=.1311+(skateTunnelRide.air?0:pose.wheelLift);
          explorer.position.set(pose.point.x+pose.up[0]*lift,pose.y+pose.up[1]*lift,pose.point.z+pose.up[2]*lift);
        }
        if(pipeContact){
          explorer.position.copy(pipeContact.position);
          explorer.quaternion.copy(pipeContact.rotation);
        }
        if(halfpipeStall&&mode==="skate"){
          const stallPose=halfpipeStallPose(halfpipeStall);
          if(!stallVisual)stallVisual={position:explorer.position.clone(),rotation:explorer.quaternion.clone()};
          const blend=1-Math.exp(-12*dt);
          stallVisual.position.lerp(stallPose.position,blend);
          stallVisual.rotation.slerp(stallPose.rotation,blend);
          explorer.position.copy(stallVisual.position);
          explorer.quaternion.copy(stallVisual.rotation);
        }else stallVisual=null;
        if(mode==="skate"&&airHeight<=.001&&!grind&&(pipeContact||halfpipeCrouch>.001)){
          bodyRoot.position.y=.15-(halfpipeStall?.kind==="nose"?.22:halfpipeStall?.kind==="tail"?.18:halfpipeCrouch);
          // Sideways skateboard stance: forward lean is about the body's Z.
          bodyRoot.rotation.set(0,Math.PI/2,-Math.max(-.16,Math.min(.16,(pipeContact?.slope??0)*.025)));
          if(halfpipeStall)bodyRoot.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(
            new THREE.Vector3(1,0,0),halfpipeStall.kind==="tail"?.65:-.65));
          explorer.updateMatrixWorld(true);
          skiKnees.forEach(k=>{k.visible=true;});
          for(let i=0;i<2;i++){
            const hip=new THREE.Vector3(i===0?-.16:.16,.73,0);
            const ankle=bodyRoot.worldToLocal(explorer.localToWorld(
              new THREE.Vector3(0,.03,i===0?.43:-.43)));
            const knee=hip.clone().lerp(ankle,.5);knee.z+=.12+halfpipeCrouch*.65;
            for(const [bone,a,b] of [[legs[i],hip,knee],[skiKnees[i],knee,ankle]] as const){
              bone.position.copy(a).lerp(b,.5);bone.scale.set(.19,a.distanceTo(b),.23);
              bone.quaternion.setFromUnitVectors(UP,new THREE.Vector3().subVectors(b,a).normalize());
            }
          }
        }
        stallControls.style.display=halfpipeStall&&!state.paused&&mode==="skate"?"flex":"none";
        canvas.dataset.halfpipeStall=halfpipeStall?.kind??"none";
        canvas.dataset.halfpipeContact=String(!!pipeContact);
        canvas.dataset.halfpipeCrouch=halfpipeCrouch.toFixed(4);
        if(bikeContact)canvas.dataset.bikeContactError=bikeContact.error.toFixed(4);
        let minSkiClearance=Infinity,maxSkiClearance=-Infinity;
        let minSkiVisual=Infinity,maxSkiVisual=-Infinity,maxSkiBend=0;
        let maxRigidSameGrid=-Infinity;
        if(skiGrounded){
          const contacts=ride?.soles ?? skiContacts;
          // Contact fitting is independent of the retired V3 simulation/camera.
          if(!rideSnow)rideSnow=renderedSnowHeight(terrain,worldFloorHeight);
          const skiSupport=(p:Point)=>onSnow(p)?Math.max(rideSnow!(p.x,p.z),
            rigSupport(p)>worldFloorHeight(p.x,p.z)+.08?rigSupport(p):-Infinity):rigSupport(p);
          const yaw=classicSkiDisplayYaw(classicSkiSpin),c=Math.cos(yaw),s=Math.sin(yaw);
          const skiHeading={x:travel.heading.x*c+travel.heading.z*s,z:travel.heading.z*c-travel.heading.x*s};
          if(!ride)for(let i=0;i<2;i++)fitSkiContact(player,skiHeading,i===0?-1:1,skiSupport,contacts[i],true);
          explorer.position.copy(contacts[0].position).lerp(contacts[1].position,.5);
          explorer.quaternion.copy(contacts[0].rotation).slerp(contacts[1].rotation,.5);
          const crouch = ride ? Math.min(.24,ride.charge*.32 + (skiInput.tuck?.1:0) + (ride.phase==="stumble"?.12:0)) : 0;
          bodyRoot.position.set(0,-.07-crouch,.04);
          bodyRoot.rotation.set(.12+crouch,ride ? -.12*ride.edge : 0,ride ? -.28*ride.edge : 0);
          if(ride?.phase==="crash")bodyRoot.rotation.x=1.1;
          explorer.updateMatrixWorld(true);
          skiInverse.copy(explorer.quaternion).invert();
          contacts.forEach((pose,i)=>{
            const useSkin=!!ride && !!rideSnow && ride.contact[i] && ride.load[i]>.05;
            skiBases[i].visible=!useSkin;skiTips[i].visible=true;
            skiSoleMeshes[i].visible=useSkin;
            if(useSkin && rideSnow && ride){
              const flex=skiSoleVisuals[i].update(pose,rideSnow,ride.load[i],true);
              minSkiVisual=Math.min(minSkiVisual,flex.min);
              maxSkiVisual=Math.max(maxSkiVisual,flex.max);
              maxRigidSameGrid=Math.max(maxRigidSameGrid,flex.rigidMax);
              maxSkiBend=Math.max(maxSkiBend,flex.maxBend);
            }
            const plank=skiPlanks[i];
            plank.position.copy(pose.position);
            explorer.worldToLocal(plank.position);
            plank.quaternion.copy(skiInverse).multiply(pose.rotation);
            // Two leg segments connect the hip to the boot in the contact frame.
            const ankle=skiAnkle.copy(pose.position).addScaledVector(pose.up,.17);
            bodyRoot.worldToLocal(ankle);
            const hip=skiHip.set(i===0?-.16:.16,.73,0);
            const knee=skiKnee.copy(hip).lerp(ankle,.5);
            knee.z+=.16+crouch*.6;
            for(const [bone,a,b] of [[legs[i],hip,knee],[skiKnees[i],knee,ankle]] as const){
              bone.position.copy(a).lerp(b,.5);
              bone.scale.set(.19,a.distanceTo(b),.23);
              bone.quaternion.setFromUnitVectors(UP,skiBoneDirection.copy(b).sub(a).normalize());
            }
            plank.updateWorldMatrix(true,false);
            let soleMin=Infinity,soleMax=-Infinity,sum=0;
            for(let j=0;j<=16;j++)for(const w of [-.095,0,.095]){
              skiProbe.set(w,-.0125,-1.275+2.55*j/16);
              plank.localToWorld(skiProbe);
              const clearance=skiProbe.y-(ride && rideSnow ? rideSnow(skiProbe.x,skiProbe.z) : skiSupport(skiProbe));
              soleMin=Math.min(soleMin,clearance);soleMax=Math.max(soleMax,clearance);sum+=clearance;
              minSkiClearance=Math.min(minSkiClearance,clearance);
              maxSkiClearance=Math.max(maxSkiClearance,clearance);
            }
            if(ride)canvas.dataset[i===0?"skiLeftSupport":"skiRightSupport"]=
              [ride.tick,ride.contact[i]?1:0,ride.load[i],pose.supportStart,pose.supportEnd,soleMin,sum/51,soleMax].join(",");
          });
          skiAirRotation.copy(explorer.quaternion);
          [...legs,...skiKnees].forEach((bone,i)=>{
            skiAirBones[i].position.copy(bone.position);
            skiAirBones[i].rotation.copy(bone.quaternion);
            skiAirBones[i].scale.copy(bone.scale);
          });
          skiPoseReady=true;
        }else if(skiAirPose){
          skiSoleMeshes.forEach(mesh=>{mesh.visible=false});
          skiBases.forEach(mesh=>{mesh.visible=true});
          skiTips.forEach(mesh=>{mesh.visible=true});
          explorer.quaternion.copy(ride?.rotation ?? skiAirRotation);
          bodyRoot.position.set(0,ride?.grab?-.23:-.07,.04);bodyRoot.rotation.set(ride?.grab?.42:.12,0,0);
          if(ride?.grab){arms[0].rotation.x=.95;arms[1].rotation.x=.7;}
          [...legs,...skiKnees].forEach((bone,i)=>{
            bone.position.copy(skiAirBones[i].position);
            bone.quaternion.copy(skiAirBones[i].rotation);
            bone.scale.copy(skiAirBones[i].scale);
          });
        }else{
          skiPoseReady=false;
          skiSoleMeshes.forEach(mesh=>{mesh.visible=false});
          skiBases.forEach(mesh=>{mesh.visible=true});
          skiTips.forEach(mesh=>{mesh.visible=true});
          skiPlanks.forEach((plank,i)=>{
            plank.position.set(i===0?-.23:.23,0,0);plank.quaternion.identity();
          });
        }
        if(ride){
          canvas.dataset.skiTick=String(ride.tick);
          canvas.dataset.skiAngularY=String(ride.angular.y);
          canvas.dataset.skiAirSpinRadians=String(ride.airSpinRadians);
          canvas.dataset.skiTrickSerial=String(skiTricks.serial);
          canvas.dataset.skiTrickName=skiTricks.latest?.name??"";
          canvas.dataset.skiTrickQualified=String(skiTricks.latest?.qualified??false);
          canvas.dataset.skiTrickLanding=skiTricks.latest?.landing??"";
          canvas.dataset.skiTrickInputTicks=String(skiTricks.latest?.inputSteeringTicks??0);
          canvas.dataset.skiTrickTakeoffTick=String(skiTricks.latest?.takeoffTick??-1);
          canvas.dataset.skiTrickTouchdownTick=String(skiTricks.latest?.touchdownTick??-1);
          canvas.dataset.skiLandingImpact=ride.landingEvidence?.impact.toFixed(4)??"";
          canvas.dataset.skiLandingUpright=ride.landingEvidence?.upright.toFixed(4)??"";
          canvas.dataset.skiLandingAlignment=ride.landingEvidence?.alignment.toFixed(4)??"";
          canvas.dataset.skiLandingAngularRate=ride.landingEvidence?.angularRate.toFixed(4)??"";
          canvas.dataset.skiLandingOneSki=String(ride.landingEvidence?.oneSki??false);
          canvas.dataset.skiInputSteer=String(skiInput.steer);
          canvas.dataset.skiInputJump=String(skiInput.jump);
          canvas.dataset.skiInputRoll=String(skiInput.roll);
          canvas.dataset.skiInputGrab=String(skiInput.grab);
          canvas.dataset.skiRotation=ride.rotation.toArray().join(",");
          canvas.dataset.skiDroppedSeconds=ride.droppedSeconds.toFixed(3);
          canvas.dataset.skiRunout=String(!mountainHalfpipeApproachClearance(player));
          canvas.dataset.skiLeftBankVisits=String(skiHalfpipe.metrics.leftVisits);
          canvas.dataset.skiRightBankVisits=String(skiHalfpipe.metrics.rightVisits);
          canvas.dataset.skiBankCrossings=String(skiHalfpipe.metrics.bankCrossings);
          canvas.dataset.skiLateralReversals=String(skiHalfpipe.metrics.lateralReversals);
        }
        canvas.dataset.classicSkiSpinAir=String(classicSkiSpin.airborne);
        canvas.dataset.classicSkiSpinTarget=String(classicSkiSpin.targetDegrees);
        canvas.dataset.classicSkiFlipAngle=classicSkiSpin.flipDegrees.toFixed(2);
        canvas.dataset.classicSkiSpinAngle=classicSkiSpin.rotationDegrees.toFixed(2);
        canvas.dataset.classicSkiSpinStance=String(classicSkiSpin.stance);
        canvas.dataset.classicSkiSpinLanding=classicSkiSpin.landing;
        canvas.dataset.classicSkiSpinName=classicSkiSpin.latestName;
        canvas.dataset.classicSkiSpinSerial=String(classicSkiSpin.serial);
        canvas.dataset.classicSkiSpinClean=String(classicSkiSpin.completed);
        canvas.dataset.classicSkiSpinFailed=String(classicSkiSpin.failed);
        canvas.dataset.classicSkiSpinBodyYaw=explorer.rotation.y.toFixed(4);
        canvas.dataset.skiRidePhase=ride?.phase ?? "";
        canvas.dataset.skiLanding=ride?.landing ?? "";
        canvas.dataset.skiContactActive=String(skiGrounded);
        canvas.dataset.skiSoleMin=Number.isFinite(minSkiClearance)?minSkiClearance.toFixed(4):"";
        canvas.dataset.skiSoleMax=Number.isFinite(maxSkiClearance)?maxSkiClearance.toFixed(4):"";
        // Cosmetic flex is reported separately; rigid solver support remains unchanged.
        canvas.dataset.skiVisualSoleMin=Number.isFinite(minSkiVisual)?minSkiVisual.toFixed(4):"";
        canvas.dataset.skiVisualSoleMax=Number.isFinite(maxSkiVisual)?maxSkiVisual.toFixed(4):"";
        canvas.dataset.skiRigidSameGridMax=Number.isFinite(maxRigidSameGrid)?maxRigidSameGrid.toFixed(4):"";
        canvas.dataset.skiVisualBend=maxSkiBend.toFixed(4);

      }
      // Measure the actual transformed soles against the actual deck plane.
      // This replaces the old diagnostic that algebraically cancelled to zero.
      let skimFootError=0;
      if(surfing){
        explorer.updateMatrixWorld(true);
        for(const leg of legs){
          skimFootProbe.set(0,-.5,0);leg.localToWorld(skimFootProbe);
          skimDeck.worldToLocal(skimFootProbe);
          skimFootError=Math.max(skimFootError,Math.abs(skimFootProbe.y-.078));
        }
      }
      canvas.dataset.skimFootContactError=skimFootError.toFixed(4);
      canvas.dataset.skimBodyYaw=bodyRoot.rotation.y.toFixed(4);
      canvas.dataset.skimLaunchKind=skimHeat.launchKind;
      canvas.dataset.skimWaveRideSeconds=skimHeat.waveRideSeconds.toFixed(3);
      const skateVisible=state.entered&&!swimming&&mode==="skate"&&
        discGolf.phase==="off"&&!jetSki&&!jetChoosing&&
        bigAir.phase!=="flying";
      skateHud.style.display=skateVisible?"block":"none";
      skateTouch.style.display=skateVisible&&jetTouchEnabled&&!mobileJoysticks.enabled?"flex":"none";
      const resultAge=performance.now()-skateResultAt;
      const resultVisible=skateVisible&&resultAge>=0&&resultAge<1850;
      skateResult.style.display=resultVisible?"block":"none";
      if(resultVisible){
        const alpha=Math.min(1,resultAge/145,(1850-resultAge)/350);
        skateResult.style.opacity=String(Math.max(0,alpha));
        skateResult.style.transform=skateResultReducedMotion?
          "translate(-50%,0)":
          "translate(-50%,"+(-5-Math.min(15,resultAge/130))+"px) scale("+
          (0.96+Math.min(1,resultAge/220)*.04)+")";
      }
      const skateArea=(insideSkatePark(player)||insideMeadowConnector(player))?({
        "redwood-bowl":"REDWOOD BOWL",
        "timber-quarter":"TIMBER HALFPIPE",
        "stump-pad":"STUMP GARDEN",
        "sequoia-tunnel":"HOLLOW SEQUOIA",
        "timber-loop":"360° TIMBER LOOP",
        "canyon-flow":"MEADOW RAIL & BRIDGE TRAIL",
        street:"SKATE GROVE",apron:"SKATE GROVE",
      } as const)[skateParkZone(player)]:"ISLAND RIDE";
      const skateStatus=skateRailGapRide?
        "GRANITE → REDWOOD GAP · "+Math.round(
          skateRailGapSample(skateRailGapRide).progress*100)+"% · STICK THE LANDING":
        skateLoopRide?
        "360° TIMBER LOOP · "+Math.round(skateLoopRide.angle/Math.PI*180)+"° · HOLD YOUR LINE":
        skateTunnelRide?
        "SEQUOIA INNER WALL · "+Math.round(skateTunnelRide.progress*360)+"° · RIDE THE WOOD":
        skateArea==="HOLLOW SEQUOIA"?
        "HOLLOW SEQUOIA · A / D: CARVE · W: PUSH · SPACE: TRICK":
        skateTrick.phase==="air"?
        (skateTrick.name??"Trick")+(skateTrick.spinDegrees?" + "+Math.abs(skateTrick.spinDegrees)+"°":"")+" · land clean":
        skateTrick.manual!=="none"?
        (skateTrick.manual==="manual"?"MANUAL":"NOSE MANUAL")+" · "+skateTrick.manualDistance.toFixed(1)+" m":
        skateArea+" · SPACE / A: EASY TRICK · "+skateTrick.points+
        " PTS · BEST "+skateTrick.best;
      // Avoid 60 identical live-region mutations per second for screen readers.
      if(skateVisible&&skateHud.textContent!==skateStatus)skateHud.textContent=skateStatus;
      canvas.dataset.mountainHalfpipeInside="false";
      canvas.dataset.mountainHalfpipeManualPop="false";
      canvas.dataset.mountainSkiJumpAuthorized=String(bigAir.phase==="armed"||bigAir.phase==="flying");
      canvas.dataset.mountainFaceEditedZone="false";
      canvas.dataset.skateGrove="redwood-timber-v1";
      canvas.dataset.skateGroveArt="old-growth-stump-v2";
      canvas.dataset.skateGapPhase=skateRailGapRide?"airborne":"free";
      canvas.dataset.skateGapId=skateRailGapRide?.id??"";
      canvas.dataset.skateGapEntries=String(skateRailGapEntries);
      canvas.dataset.skateGapLandings=String(skateRailGapLandings);
      canvas.dataset.skateGapProgress=(skateRailGapRide?
        skateRailGapSample(skateRailGapRide).progress:0).toFixed(4);
      canvas.dataset.skateLoopPhase=skateLoopRide?"inverting":"free";
      canvas.dataset.skateLoopAngle=(skateLoopRide?.angle??0).toFixed(4);
      canvas.dataset.skateLoopEntries=String(skateLoopEntries);
      canvas.dataset.skateLoopCompletions=String(skateLoopCompletions);
      canvas.dataset.skateLoopSpeed=(skateLoopRide?.speed??0).toFixed(2);
      canvas.dataset.skateTunnelPhase=skateTunnelRide?"wall-ride":"free";
      canvas.dataset.skateTunnelAngle=(skateTunnelRide?.angle??0).toFixed(4);
      canvas.dataset.skateTunnelAir=String(!!skateTunnelRide?.air);
      canvas.dataset.skateTunnelAlongSpeed=(skateTunnelRide?.vx??0).toFixed(3);
      canvas.dataset.skateTunnelCircumSpeed=(skateTunnelRide?.vt??0).toFixed(3);
      canvas.dataset.skateTunnelEntries=String(skateTunnelEntries);
      canvas.dataset.skateTunnelCompletions=String(skateTunnelCompletions);
      canvas.dataset.skateBowlExits=String(skateBowlExits);
      canvas.dataset.skateBowlFlight=String(skateBowlFlightActive);
      canvas.dataset.skateBowlLandings=String(skateBowlLandings);
      canvas.dataset.skateBowlFailedLandings=String(skateBowlFailedLandings);
      canvas.dataset.skateBowlLastLanding=skateBowlLastLanding;
      canvas.dataset.skateBowlLandingSpeed=skateBowlLastLandingSpeed.toFixed(2);
      canvas.dataset.skateHeading=travel.heading.x.toFixed(3)+","+travel.heading.z.toFixed(3);
      canvas.dataset.skateLastTakeoff=skateLastTakeoff;
      // A zone label must never impersonate a *physical* park check.
      canvas.dataset.skateGroveZone=skateVisible&&(insideSkatePark(player)||insideMeadowConnector(player))?
        skateParkZone(player):"";
      canvas.dataset.skateAssist="on";
      canvas.dataset.skateResult=resultVisible?skateResultLabel:"";
      // Stable event telemetry is distinct from the fleeting UI toast: a slow
      // Chromium render must never miss a genuine landed trick.
      canvas.dataset.skateLastResult=skateResultLabel;
      canvas.dataset.skateResultSerial=String(skateResultSerial);
      canvas.dataset.skateResultPoints=String(skateResultPoints);
      canvas.dataset.skateResultVisible=String(resultVisible);
      canvas.dataset.skateManual=skateTrick.manual;
      canvas.dataset.skateStance=skateTrick.stance;
      canvas.dataset.skateBodyYaw=bodyRoot.rotation.y.toFixed(5);
      canvas.dataset.skateFootSpacing=Math.abs(legs[1].position.x-legs[0].position.x).toFixed(3);
      canvas.dataset.skateSpin=String(skateTrick.spinDegrees);
      canvas.dataset.skateLean=skateCarveLean.toFixed(3);
      canvas.dataset.skateTrick=skateTrick.name??"";
      canvas.dataset.skateCombo=String(skateTrick.combo);
      canvas.dataset.skateScore=String(skateTrick.points);
      canvas.dataset.skatePark=String(insideSkatePark(player));
      canvas.dataset.activity = mode;
      const boardNear=skimHeat.phase==="off"&&aquatic==="land"?nearbySkimBoard(player):null;
      if(boardNear!==skimNearby){skimNearby=boardNear;callbacks.onSkimNearby(boardNear);}
      canvas.dataset.skimPhase=skimHeat.phase;
      canvas.dataset.skimEdge=(skimHeat.edge??0).toFixed(3);
      canvas.dataset.skimBoard=skimHeat.board===null?"":SKIM_BOARDS[skimHeat.board].id;
      canvas.dataset.skimScore=String(skimHeat.score);
      canvas.dataset.skimRemaining=skimHeat.remaining.toFixed(1);
      canvas.dataset.skimRidePoints=skimHeat.ridePoints.toFixed(0);
      canvas.dataset.skimWave=skimWaterHeight(player,surfClock,SEA_SURFACE).toFixed(2);
      canvas.dataset.skimWaveStyle="continuous-peeling-surf-v3";
      canvas.dataset.skimBreaking=skimBreakAmountAt(player,surfClock).toFixed(2);
      canvas.dataset.skimWaveRibbons="5";
      canvas.dataset.skimFroth="160";
      canvas.dataset.skimWakeVisible=String(skimWake.visible);
      canvas.dataset.skimPendingTrick=skimHeat.pendingTrick??"";
      canvas.dataset.skimLastTrick=skimHeat.lastTrick;
      canvas.dataset.skimTrickSpin=skimHeat.spin.toFixed(3);
      canvas.dataset.skimCameraFollow=String(surfing);
      canvas.dataset.skimAir=skimHeat.air.toFixed(3);
      canvas.dataset.skimCameraMode=surfing?(skimHeat.air>.08?"trick-air":"ride"):"off";
      canvas.dataset.activity = nativeScooter?"scooter":surfing?"skim":mode;
      canvas.dataset.scooterMounted=String(!!nativeScooter);
      if(!nativeScooter){delete canvas.dataset.scooterStepPeakMs;delete canvas.dataset.scooterRigPeakMs;delete canvas.dataset.scooterPumpCharge;delete canvas.dataset.scooterPumpEnergy;delete canvas.dataset.scooterStance;delete canvas.dataset.scooterRail;delete canvas.dataset.scooterPhase;delete canvas.dataset.scooterScore;delete canvas.dataset.scooterMessage;delete canvas.dataset.scooterTick;}
      canvas.dataset.speed = travel.speed.toFixed(2);
      const boosting=activeRideBoost(rideBoost,elapsed)&&
        isBoostActivity(state.activity)&&aquatic==="land";
      canvas.dataset.rideBoost=String(boosting);
      canvas.dataset.rideBoostRemaining=Math.max(0,rideBoost.until-elapsed).toFixed(2);
      const aimEligible=state.entered&&aquatic==="land"&&
        isBoostActivity(state.activity)&&discGolf.phase==="off"&&!jetSki&&
        !jetChoosing&&bigAir.phase!=="flying";
      // One-button skating already has its own thin score strip; don't
      // advertise an unrelated precision skill-shot all the time. F/click
      // still work, and boost notices remain visible when actually used.
      const showAim=aimEligible&&(mode!=="skate"||
        boosting||elapsed<rideBoostNoticeUntil);
      rideHud.style.display=showAim?"block":"none";
      rideReticle.style.display=aimEligible&&mode!=="skate"?"block":"none";
      if(showAim){
        const seconds=Math.max(0,rideBoost.until-elapsed);
        rideHud.textContent=elapsed<rideBoostNoticeUntil?rideBoostNotice:
          boosting?"BOOST ×1.6 · "+seconds.toFixed(1)+"s":
          "AIM + FIRE · Click/tap a glowing ring · F shoots center";
      }
      canvas.dataset.height = playerY.toFixed(2);
      canvas.dataset.rideAirHeight=airHeight.toFixed(2);
      canvas.dataset.rideFlightContinuity=String(rideFlightContinuity);
      canvas.dataset.airborne = String(airHeight > 0 || !!climb || !!grind);
      canvas.dataset.discGolfPhase=discGolf.phase;
      canvas.dataset.discGolfOutcomeReason=discGolf.reason??"";
      canvas.dataset.discGolfSwing=state.discGolfSwingStage;
      canvas.dataset.discGolfPreview=String(
        !!state.discGolfPreview &&
        (discGolf.phase==="ready"||discGolf.phase==="landed"||discGolf.phase==="water"));
      canvas.dataset.discGolfSwingAmount=state.discGolfSwingAmount.toFixed(2);
      canvas.dataset.discGolfAimOffset=String(state.discGolfPreview?.aimOffset??0);
      canvas.dataset.discGolfBeacon=String(discGolf.phase==="landed");
      canvas.dataset.discGolfStrokes=String(discGolf.strokes);
      canvas.dataset.discGolfWaterRedos=String(discGolf.waterRedos);
      canvas.dataset.discGolfHole=DISC_GOLF_HOLES[discGolf.holeIndex].id;
      canvas.dataset.discGolfGates=String(discGolf.gatesCleared);
      canvas.dataset.discGolfGatesTotal=String(DISC_GOLF_HOLES[discGolf.holeIndex].gates.length);
      canvas.dataset.bigAirPhase=bigAir.phase;
      canvas.dataset.bigAirDistance=bigAir.distance.toFixed(1);
      canvas.dataset.bigAirOutwardGain=mountainJumpOutwardGain(bigAir).toFixed(2);
      canvas.dataset.bigAirPeakClearance=(bigAir.maxClearance??0).toFixed(2);
      canvas.dataset.bigAirBirdCallout=bigAir.phase==="flying"
        ? bigAirBirdCallout(bigAir.distance)??"":"";
      canvas.dataset.bigAirAltitude=(playerY-supportHeight(player)).toFixed(2);
      canvas.dataset.aquatic = aquatic;
      canvas.dataset.depth = swimDepth.toFixed(2);
      canvas.dataset.maxDepth = maxDiveDepth(player).toFixed(2);
      const grindCandidate =
        aquatic === "land" &&
        (mode === "skate" || mode === "ski") &&
        !grind &&
        airHeight < 0.1 &&
        travel.speed > 2.2
          ? nearestGrind(player)
          : undefined;
      const candidateGrindStyle = grindCandidate
        ? grindStyleForApproach(travel.heading, grindCandidate.log)
        : null;
      canvas.dataset.grindReady = String(!!grindCandidate);
      canvas.dataset.grindId = grind?.log.id ?? "";
      canvas.dataset.grindChain = grind&&"chainId" in grind.log?String(grind.log.chainId):"";
      canvas.dataset.grindMeters = (grind?.covered??0).toFixed(2);
      canvas.dataset.grindStyle = grind?.style ?? candidateGrindStyle ?? "";
      canvas.dataset.rampId = lastRampId;
      canvas.dataset.grinding = String(!!grind);
      canvas.dataset.surfacePitch = explorer.rotation.x.toFixed(3);
      canvas.dataset.surfaceRoll = explorer.rotation.z.toFixed(3);
      canvas.dataset.gearClearance = (
        aquatic === "land"
          ? explorer.position.y - supportHeight(player)
          : 0
      ).toFixed(3);
      const riderHipY =
        bodyRoot.position.y +
        riderHipLocal.y * Math.cos(bodyRoot.rotation.x) -
        riderHipLocal.z * Math.sin(bodyRoot.rotation.x);
      const riderHipZ =
        bodyRoot.position.z +
        riderHipLocal.y * Math.sin(bodyRoot.rotation.x) +
        riderHipLocal.z * Math.cos(bodyRoot.rotation.x);
      canvas.dataset.riderSeatError = (
        mode === "bike"
          ? Math.hypot(
              riderHipY - bikeSeatLocal.y,
              riderHipZ - bikeSeatLocal.z,
            )
          : 0
      ).toFixed(3);
      // The west-shelf canyon is a genuine underwater destination; don't
      // flatten its location to the generic Wild Coast HUD just because
      // the visitor is diving. Preserve the separate north and south shores.
      const r: RegionId = isWater(player)
        ? reefCanyonNear(player) ? "canyon"
          : waterZone(player)==="south-channel" ? "south-shore"
          : waterZone(player)==="north-shore" ? "north-shore":"coast"
        : nearestRegion(player);
      canvas.dataset.currentRegion=r;
      canvas.dataset.southRockClearance=waterZone(player)==="south-channel"
        ?southRockClearance(player).toFixed(3):"";
      const caveProgress = THREE.MathUtils.clamp(
        (player.z - arcade.z) / ARCADE_CAVE.tunnelDepth,
        0,
        1,
      );
      const caveInside = aquatic === "land" && caveLayer === "arcade" && arcadeInside(player);
      const paperInside = aquatic === "land" && caveLayer === "paper" && paperCaveInside(player);
      canvas.dataset.paperMuseumRoom=String(paperMuseumRoomIndex(player));
      for(const light of museumRoomLights)light.visible=caveLayer==="paper";
      carvingBandMesh.visible = caveInside && caveProgress > .4;
      canvas.dataset.caveInside = String(caveInside);
      canvas.dataset.caveDepth = caveProgress.toFixed(3);
      canvas.dataset.caveLayer = caveLayer;
      // Swap interior/door visibility only under the full-black veil
      // (t>=.985); swapping earlier made the entry door panel pop/flicker
      // in clear view during the traversal.
      cliffBunkers.setActive(bunker&&(bunker.phase==="inside"||bunker.t>=.985)?bunker.id:null);
      cliffBunkers.update(elapsed);
      canvas.dataset.bunkerPhase=bunker?.phase??"outside";
      canvas.dataset.bunkerId=bunker?.id??"";
      canvas.dataset.bunkerProgress=bunker?bunker.t.toFixed(3):"";
      const bunkerNotice=bunker?bunker.id+":"+bunker.phase:"";
      if(bunkerNotice!==lastNotifiedBunker){
        lastNotifiedBunker=bunkerNotice;
        callbacks.onBunker?.(bunker?{id:bunker.id,phase:bunker.phase}:null);
      }
      // The underground mural uses only seven draw batches but must not
      // consume them on the coast, skatepark or other distant islands.
      // Keep it visible on approach as well as while inside the chamber.
      paperGallery.root.visible=caveLayer==="paper" ||
        (aquatic==="land"&&Math.hypot(player.x+20,player.z+32)<15);
      arcadeGraffiti.root.visible = caveLayer==="arcade" ||
        (aquatic==="land" && distance(player,arcade)<29);
      canvas.dataset.arcadeGraffitiVisible=String(arcadeGraffiti.root.visible);
      gamePanels.root.visible=arcadeGraffiti.root.visible;
      const wayfindingStage=arcadeTrailStage(player,caveLayer);
      const trailHint=arcadeTrailHint(player,caveLayer);
      canvas.dataset.arcadeTrailStage=wayfindingStage;
      canvas.dataset.arcadeTrailHint=trailHint;
      arcadeTrailHud.textContent=trailHint;
      arcadeTrailHud.style.display=trailHint&&state.entered&&!state.paused&&
        aquatic==="land"&&discGolf.phase==="off"&&
        !jetSki&&!jetChoosing?"block":"none";
      canvas.dataset.player = `${player.x.toFixed(2)},${player.z.toFixed(2)}`;
      canvas.dataset.jetSkiPier=String(nearJetSkiBoarding(player)&&aquatic==="land");
      canvas.dataset.jetSkiDeckHeight=jetSkiPierHeight(player)?.toFixed(2)??"";
      canvas.dataset.paperInside = String(paperInside);
      canvas.dataset.hiddenGalleryPhase=galleryPhase;
      canvas.dataset.hiddenGalleryLocomotion=galleryPhase==="inside"?"walking":"swimming";
      canvas.dataset.hiddenGalleryCamera=galleryPhase==="inside"?"eye-level":"third-person";
      canvas.dataset.hiddenGalleryPhotoFocus=galleryFocusIndex===null?"":gallerySlots[galleryFocusIndex].id;
      if(galleryPhase!==lastNotifiedGalleryPhase){
        if(galleryPhase==="outside")hiddenShrineGallery.releaseHighResolution();
        lastNotifiedGalleryPhase=galleryPhase;
        callbacks.onGalleryPhase(galleryPhase);
      }
      canvas.dataset.hiddenGalleryDepth=(SEA_SURFACE-playerY).toFixed(2);
      canvas.dataset.hiddenGalleryInBounds=String(
        galleryPhase!=="inside"||galleryWalkable(player));
      canvas.dataset.hiddenGalleryPhotosReady=String(hiddenShrineGallery.loadedPhotos());
      const nearShrine=distance(player,SHRINE_GALLERY.entrance)<3.5;
      const hint=galleryPhase==="outside"&&elapsed<galleryReturnedUntil
        ?"Back underwater · resumed from your museum visit"
        : galleryPhase==="inside"
        ? (galleryFocusIndex===null
          ?"E: resume snorkeling · F: inspect · tap artwork to inspect"
          :"E: resume snorkeling · F or Esc: walk · tap art again to open")
        : galleryPhase==="descending"?"Descending into the hidden gallery"
        : galleryPhase==="ascending"?"Ascending to the seabed"
        : aquatic==="dive" && nearShrine
          ? "Find the shrine opening, dive to the seabed, then choose Deeper":"";
      shrineHint.textContent=hint;
      shrineHint.hidden=!hint||!state.entered||state.paused;
      canvas.dataset.caveChamber = String(caveInside && caveProgress > 0.58);
      let rawGazeGame: string | null = null;
      const cavernCameraSettled =
        camera.position.distanceTo(targetCamera) < 1.35 &&
        look.distanceTo(targetLook) < 0.65;
      if (
        caveInside &&
        caveProgress > 0.58 &&
        distance(player, arcadeWall) < 7.4 &&
        cavernCameraSettled
      ) {
        ray.setFromCamera(gazePointer, camera);
        const gazeHit = ray
          .intersectObjects(markerObjects, false)
          .find(hit => String(discoveryForHit(hit) ?? "").startsWith("game:"));
        if (gazeHit && gazeHit.distance < 45)
          rawGazeGame = discoveryForHit(gazeHit) ?? null;
      }
      if (rawGazeGame !== gazeCandidate) {
        gazeCandidate = rawGazeGame;
        gazeCandidateSince = now;
      }
      if (rawGazeGame) {
        gazeLastSeen = now;
        if (now - gazeCandidateSince >= 260)
          gazeStable = rawGazeGame;
      } else if (gazeStable && now - gazeLastSeen > 450) {
        gazeStable = null;
      }
      if (!caveInside || aquatic !== "land") {
        gazeCandidate = gazeStable = null;
        gazeCandidateSince = gazeLastSeen = now;
      }
      const gazeGame = gazeStable;
      canvas.dataset.gazeGame = gazeGame ?? "";
      const nearby = nearbyDiscovery(player);
      const layeredNearby =
        nearby === "paper-archive" && caveLayer !== "paper" ? null : nearby;
      const trident=nearbyUnderwaterTrident(player,playerY,aquatic);
      let paperArtwork:string|null=null;
      if(paperInside){
        ray.setFromCamera(gazePointer,camera);
        const paperHit=ray.intersectObjects(paperGallery.targets,false)
          .find(hit=>hit.distance<7);
        paperArtwork=paperHit?.object.userData.discovery as string|undefined??null;
      }
      // Cliff bunkers: inside, the gazed (or stood-at) poster, locker or banner, else the way out;
      // outside, the anchor at the cliff edge.
      let bunkerDiscovery:string|null=null;
      if(bunker?.phase==="inside"){
        const room=bunkerById(bunker.id)!;
        const own=cliffBunkers.targets.filter(o=>o.userData.bunker===room.id);
        ray.setFromCamera(gazePointer,camera);
        const hit=ray.intersectObjects(own,false)[0];
        const gazed=hit?hit.object.userData.discovery as string:null;
        const gazedSlot=gazed?cliffBunkers.slotFor(gazed):null;
        if(gazed&&gazedSlot&&distance(player,gazedSlot.view)<BUNKER_READ_DISTANCE+.6)bunkerDiscovery=gazed;
        else{
          let best=1.15;
          for(const mesh of own){
            const id=mesh.userData.discovery as string,slot=cliffBunkers.slotFor(id);
            const d=slot?distance(player,slot.view):Infinity;
            if(d<best){best=d;bunkerDiscovery=id;}
          }
        }
        const exitShowing=bunkerDiscoveryStable.current==="bunker-exit:"+room.id;
        if(!bunkerDiscovery&&bunkerAtDoor(room,player,exitShowing))bunkerDiscovery="bunker-exit:"+room.id;
      }else if(!bunker&&bunkerCanStart()){
        const showing=bunkerDiscoveryStable.current;
        const hatch=bunkerHatchNear(player,
          showing?.startsWith("bunker:")?showing.slice(7) as BunkerId:null);
        if(hatch)bunkerDiscovery="bunker:"+hatch.id;
      }
      // Debounced/hysteresis-stabilised: the raw gaze+proximity value can
      // alternate per frame at a boundary, which flickered the entry panel.
      bunkerDiscovery=bunkerDiscoveryStable.update(bunkerDiscovery,now);
      canvas.dataset.bunkerDiscovery=bunkerDiscovery??"";
      cliffBunkers.setHighlight(bunkerDiscovery);
      // Reading a game board offers that game's card.
      let panelGame:string|null=null;
      if(caveInside){
        ray.setFromCamera(gazePointer,camera);
        const hit=ray.intersectObjects(gamePanels.targets,false)[0];
        const slot=hit&&hit.distance<4.2?gamePanels.slotFor(hit.object.userData.discovery as string):null;
        if(slot)panelGame="game:"+slot.gameIndex;
      }
      canvas.dataset.arcadeGamePanel=panelGame??"";
      let galleryPhotoId:string|null=null;
      if(galleryPhase==="inside"){
        ray.setFromCamera(gazePointer,camera);
        const photoHit=ray.intersectObjects([
          ...hiddenShrineGallery.photoTargets,hiddenShrineGallery.stoneMesh],false)[0];
        galleryPhotoId=photoHit&&photoHit.distance<6
          ? (photoHit.object.userData.discovery as string|undefined ?? null)
          : null;
      }
      discovery = bunker ? (bunker.phase==="inside" ? bunkerDiscovery : null) :
        ride && travel.speed>1 ? null : galleryPhase==="inside" ?
        (galleryPhotoId ? "gallery-photo:"+galleryPhotoId : null) :
        aquatic === "land" ? (paperArtwork ?? bunkerDiscovery ?? panelGame ?? gazeGame ?? layeredNearby) :
        // Preserve dive-gated tridents first, but expose the canyon discovery
        // throughout its authored swim corridor instead of suppressing it underwater.
        (trident?.id ?? nearbyCoralCairn(player,playerY,aquatic)?.id ?? (nearby === "canyon" && r === "canyon" ? "canyon" : null));
      const nextKey = `${r}:${discovery}`;
      if (nextKey !== locationKey) {
        locationKey = nextKey;
        callbacks.onLocation(r, discovery);
      }
      const cavernApproachFraming =
        aquatic === "land" && !caveInside &&
        distance(player,arcade)<12 &&
        caveProgress <= 0.32 &&
        distance(player, arcade) < 5.8;
      const cavernThroatFraming=caveInside&&caveProgress<=.48;
      const cavernFraming =
        caveInside && caveProgress > 0.48 && distance(player, arcadeWall) < 8.5;
      // Arrive at the rainforest clearing from the open coastal side, not
      // from a third-person boom embedded in trunks and boulders.
      forestArrivalFraming=(r==="grove"||r==="waterfall")&&
        aquatic==="land"&&state.activity==="run"&&
        caveLayer==="surface"&&galleryPhase==="outside"&&
        discGolf.phase==="off"&&bigAir.phase==="idle"&&!jetSki&&
        distance(player,regionLanding(r))<9;
      const rainforestFraming = r==="rainforest" && aquatic==="land" &&
        caveLayer==="surface" && skimHeat.phase==="off" &&
        discGolf.phase==="off" &&
        distance(player,regionLanding("rainforest"))<5.5;
      canvas.dataset.rainforestOverlook=String(rainforestFraming);
      // Look THROUGH the open log mouth instead of flying the camera through
      // the bark roof. This leaves the silhouette visible while riding inside.
      const sequoiaCamera=skateVisible&&(!!skateTunnelRide||
        (Math.abs(player.x-GROVE_TUNNEL.center.x)<GROVE_TUNNEL.halfLength+.1&&
        Math.abs(player.z-GROVE_TUNNEL.center.z)<1.30));
      canvas.dataset.skateTunnelCamera=String(sequoiaCamera);
      const bunkerRoom=bunker?bunkerById(bunker.id)!:null;
      if(bunker&&bunkerRoom){
        if(bunker.phase==="inside")targetLook.set(player.x,playerY+1.45,player.z);
        else targetLook.set(
          player.x*.65+(bunkerRoom.faceX-1.2)*.35,
          playerY*.65+((bunkerRoom.top.y+bunkerRoom.floorY)/2+1)*.35,player.z);
      }
      else if(nativeScooter){const ahead=scooterCamera.lookAhead*SCOOTER_SCALE;targetLook.set(player.x+travel.heading.x*ahead,playerY+1.03,player.z+travel.heading.z*ahead);}
      else if(discGolf.phase!=="off"){
        const basket=discGolfNextTarget(discGolf);
        const pose=discGolfThrowCameraPose(player,basket,playerY);
        // Preserve a stationary putting camera through the entire short
        // flight; only long drives follow the disc through the island.
        const followFlight=discGolf.phase==="flying"&&!pose.putting&&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const dx=basket.x-player.x,dz=basket.z-player.z;
        const len=Math.hypot(dx,dz)||1;
        const lookAt=followFlight?{
          x:discGolf.disc.x+dx/len*3,y:discGolf.disc.y+.9,
          z:discGolf.disc.z+dz/len*3,
        }:pose.look;
        targetLook.set(lookAt.x,lookAt.y,lookAt.z);
        canvas.dataset.discGolfCamera=followFlight?"flight":pose.putting?"putt":"approach";
      } else if(bigAir.phase==="flying"){
        const pose=mountainJumpCameraPose(bigAir);
        targetLook.set(pose.look.x,pose.look.y,pose.look.z);
      } else if(jetSki){
        // Coarse-pointer steering covers the lower screen. Looking less far
        // ahead positions the rider ABOVE the touch buttons while retaining
        // the wider forward preview on desktop.
        const ahead=jetTouchEnabled?3.6:8;
        const lookHeight=jetTouchEnabled ? 0.8 : 1.4;
        targetLook.set(player.x+Math.sin(jetSki.heading)*ahead,
          SEA_SURFACE+lookHeight+jetSki.waterHeight+jetSki.jumpHeight*.55,
          player.z+Math.cos(jetSki.heading)*ahead);
      } else if(skateRailGapRide){
        targetLook.set(player.x+travel.heading.x*2.4,
          playerY+.95,player.z+travel.heading.z*2.4);
      } else if(skateLoopRide){
        // A stable outside-camera reads the whole vertical circle and the
        // skater's inversion; the moving chase boom would intersect the ring.
        const pose=skateLoopCamera(skateLoopRide);
        targetLook.set(pose.look.x,pose.look.y,pose.look.z);
      } else if(sequoiaCamera){
        // The lens sees the skater THROUGH the open tree mouth, even when
        // the board runs upside-down against the inside ceiling.
        if(skateTunnelRide){
          const pose=skateTunnelSample(skateTunnelRide,groundHeight);
          targetLook.set(player.x+pose.up[0],playerY+pose.up[1],player.z+pose.up[2]);
        }else targetLook.set(player.x,playerY+1.40,player.z);
      } else if (cavernFraming) {
        targetLook.set(arcadeWall.x, arcadeWallY + 2.65, arcadeWall.z - 0.5);
      } else if (cavernThroatFraming) {
        // Once under the rock roof look into the lantern corridor, not at
        // the outside face of the mountain behind the skater.
        targetLook.set(player.x,playerY+1.6,player.z+2.3);
      } else if (rainforestFraming) {
        targetLook.set(player.x,playerY+2,player.z);
      } else if (cavernApproachFraming) {
        // Keep the *visible landmark* rather than aiming two metres into the
        // uncarved mountain roof. The same target is used on arrival.
        const pose=arcadeEntranceCameraPose();
        targetLook.set(pose.look.x,pose.look.y,pose.look.z);
      } else {
        const aquaticLookAhead = surfing ? (skimHeat.air>.05?2.2:3.1) :
          aquatic === "land" ? 0 : aquatic === "dive" ? 3.2 : 2.2;
        // Follow the rider up during pop, then settle back into a broad
        // shorebreak composition. This is camera-only: no gameplay authority.
        targetLook.set(
          player.x + travel.heading.x * aquaticLookAhead,
          playerY + (aquatic === "dive" ? .55 :
            aquatic === "surface" ? 1.2 :
            surfing ? 2.25+skimHeat.air*.64 : 2.8),
          player.z + travel.heading.z * aquaticLookAhead,
        );
      }
      const cameraZoom =
        bigAir.phase==="flying" ? 23 :
        aquatic === "dive"
          ? Math.min(zoom, 13.5)
          : aquatic === "surface"
            ? Math.min(zoom, 14)
            : surfing ? Math.min(zoom,skimHeat.air>.08 ? 14.5 : 17)
            : mode === "bike" || mode === "skate"
              ? Math.min(zoom, mode==="skate"?(insideMeadowConnector(player)?9:21):16)
              : mode === "boulder"
                ? Math.min(zoom, 15)
                : zoom;
      const cameraYaw=surfing?
        Math.atan2(-travel.heading.x,-travel.heading.z)+(skimHeat.air>.08?.19:.04):
        aquatic==="dive"?yaw+.28:yaw;
      if(bunker&&bunkerRoom){
        if(bunker.phase==="inside"){
          const d=Math.min(zoom,3.6);
          targetCamera.set(player.x+Math.sin(yaw)*d*Math.cos(pitch),targetLook.y+d*Math.sin(pitch),
            player.z+Math.cos(yaw)*d*Math.cos(pitch));
        }else{
          // Hang off the cliff over the water, framing the whole vine arc
          // (tree, swing out over the kelp, mouth) without clipping the face.
          targetCamera.set(bunkerRoom.faceX-11.5,
            Math.max((bunkerRoom.top.y+bunkerRoom.floorY)/2+2.4,SEA_SURFACE+3.4),player.z+7.6);
        }
      }else if(nativeScooter){
        const h=travel.heading,d=scooterCamera.distance*SCOOTER_SCALE,side=scooterCamera.side*SCOOTER_SCALE;targetCamera.set(player.x-h.x*d+h.z*side,playerY+scooterCamera.height*SCOOTER_SCALE,player.z-h.z*d-h.x*side);
        targetCamera.y=Math.max(targetCamera.y,groundHeight({x:targetCamera.x,z:targetCamera.z})+.55);
      }else if(discGolf.phase!=="off"){
        const target=discGolfNextTarget(discGolf);
        const pose=discGolfThrowCameraPose(player,target,playerY);
        if(discGolf.phase==="flying"&&!pose.putting&&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
          const dx=target.x-player.x,dz=target.z-player.z;
          const len=Math.hypot(dx,dz)||1;
          const fx=dx/len,fz=dz/len,p=discGolf.disc;
          targetCamera.set(p.x-fx*19.5+fz*2.25,p.y+12,p.z-fz*19.5-fx*2.25);
        }else targetCamera.set(pose.camera.x,pose.camera.y,pose.camera.z);
      } else if(bigAir.phase==="flying"){
        const pose=mountainJumpCameraPose(bigAir);
        targetCamera.set(pose.camera.x,pose.camera.y,pose.camera.z);
      } else if(jetSki){
        const h=jetSki.heading;
        targetCamera.set(player.x-Math.sin(h)*13+Math.cos(h)*2.4,
          SEA_SURFACE+7.6+jetSki.waterHeight*.4+jetSki.jumpHeight*.75,
          player.z-Math.cos(h)*13-Math.sin(h)*2.4);
      } else if(skateRailGapRide){
        const h=travel.heading;
        targetCamera.set(player.x-h.x*12+h.z*2.4,
          playerY+7.0,player.z-h.z*12-h.x*2.4);
      } else if(skateLoopRide){
        const pose=skateLoopCamera(skateLoopRide);
        targetCamera.set(pose.position.x,pose.position.y,pose.position.z);
      } else if(sequoiaCamera){
        const side=(skateTunnelRide?.direction??travel.heading.x)<=0?1:-1;
        const mouthX=GROVE_TUNNEL.center.x+
          side*(GROVE_TUNNEL.halfLength+2.9);
        const floor=groundHeight({x:mouthX,z:GROVE_TUNNEL.center.z});
        targetCamera.set(mouthX,skateTunnelRide?
          floor+GROVE_TUNNEL.innerRadius*.95:
          Math.max(targetLook.y+.8,floor+1.85),
          GROVE_TUNNEL.center.z);
      } else if (cavernFraming) {
        // Keep the third-person boom centered inside the authored tunnel.
        const caveCameraZ = Math.max(arcade.z + 0.9, player.z - 4.2);
        const caveCameraFloor = arcadeCaveFloorHeight({x:arcade.x,z:caveCameraZ});
        targetCamera.set(arcade.x,caveCameraFloor+2.05,caveCameraZ);
      } else if (cavernThroatFraming) {
        const caveCameraZ=Math.max(arcade.z-1.1,player.z-3.6);
        const floor=arcadeCaveFloorHeight({x:arcade.x,z:caveCameraZ});
        targetCamera.set(arcade.x,floor+2.3,caveCameraZ);
      } else if (rainforestFraming) {
        const coastX=eastCoastlineX(player.z)+9;
        // A higher canopy-level overlook opens the clearing without
        // placing the lens among the dense bamboo/trunk foreground.
        targetCamera.set(coastX,
          Math.max(playerY+22,worldFloorHeight(coastX,player.z)+18),
          player.z+3);
      } else if (cavernApproachFraming) {
        const pose=arcadeEntranceCameraPose();
        targetCamera.set(pose.position.x,pose.position.y,pose.position.z);
      } else if(skiPresentation&&mode==="ski"&&aquatic==="land"&&bigAir.phase==="idle"&&
          caveLayer==="surface"&&galleryPhase==="outside"){
        const manual=!!drag||performance.now()<skiLookUntil;
        if(!previousSkiCameraActive)snapSkiCamera=true;
        if(!previousSkiCameraActive||manual)skiCameraYaw=yaw;
        else skiCameraYaw=skiFollowYaw(skiCameraYaw,travel.heading,dt);
        skiCameraActive=true;
        const followDistance=manual?Math.min(zoom,12):ride?5.5:7;
        const elevation=manual?followDistance*Math.sin(pitch):3;
        // Keep the focus close to the rider on steep walls; a distant flat
        // lookahead can end up buried inside the opposite bank.
        const lookAhead=manual?0:Math.min(.65,travel.speed*.06);
        bodyRoot.updateWorldMatrix(true,false);
        skiFocus.set(0,1.15,0);bodyRoot.localToWorld(skiFocus);
        targetLook.set(skiFocus.x+travel.heading.x*lookAhead,
          skiFocus.y+.2,skiFocus.z+travel.heading.z*lookAhead);
        targetCamera.set(player.x+Math.sin(skiCameraYaw)*followDistance,
          explorer.position.y+elevation,player.z+Math.cos(skiCameraYaw)*followDistance);
        constrainSkiCamera(targetLook,targetCamera,p=>worldFloorHeight(p.x,p.z));
      } else {
        skiCameraActive=false;
        targetCamera.set(
          player.x + Math.sin(cameraYaw) * cameraZoom * Math.cos(pitch),
          targetLook.y + cameraZoom * Math.sin(pitch),
          player.z + Math.cos(cameraYaw) * cameraZoom * Math.cos(pitch),
        );
      }
      updateRaceOceanWaves(elapsed,!!jetSki);
      jetskiCoast.update(elapsed,!!jetSki);
      rideVisual.updateTracer(elapsed);
      rideVisual.updateTargets(effectiveActivity(state.activity,player),
        player,travel.speed,elapsed,rideBoost,camera,
        state.entered&&!state.paused&&aquatic==="land"&&
        discGolf.phase==="off"&&!jetSki&&!jetChoosing&&bigAir.phase!=="flying");
      if(jetTouchEnabled){
        const nearDock=nearJetSkiBoarding(player)&&aquatic==="land";
        jetTouch.style.display=!jetChoosing&&(jetSki||nearDock)?"grid":"none";
        jetTouch.style.gridTemplateColumns=jetSki?
          "repeat(3,minmax(0,1fr))":"1fr";
        jetTouch.style.width=jetSki?"min(380px,calc(100% - 20px))":
          "min(180px,calc(100% - 20px))";
        jetBoardButton.style.display=jetSki?"none":"inline-flex";
        driveButtons.forEach(b=>{b.style.display=jetSki?"inline-flex":"none";});
        jetRetryButton.style.display=jetSki&&jetSki.phase==="finished"?"inline-flex":"none";
      }
      if(!jetSki){
        // Third-person cave camera can be pushed close to the backpack by
        // narrow rock. Hide only the camera-intersecting avatar in that case,
        // never the player's actual collision or equipment states.
        const cameraInsideAvatar=caveInside&&
          camera.position.distanceTo(explorer.position)<2.55;
        const bunkerCameraClose=!!bunker&&camera.position.distanceTo(explorer.position)<1.05;
        explorer.visible=!jetChoosing&&!cameraInsideAvatar&&galleryPhase!=="inside"&&!bunkerCameraClose&&
          !(caveLayer==="paper"&&paperCaveInside(player))&&!nativeScooter;
        jetskiVisual.activeSki.visible=jetChoosing;
        if(jetChoosing){
          jetskiVisual.activeSki.position.set(JET_SKI_DOCK.x+.25,SEA_SURFACE+.2,JET_SKI_PIER.centerZ-.15);
          jetskiVisual.activeSki.rotation.set(0,0,0);
        }
        jetskiVisual.opponents.forEach(g=>{g.visible=false;});
        jetskiVisual.skis.forEach((g,i)=>{g.visible=!jetChoosing||i!==1;});
        jetskiVisual.wake.visible=false;
        jetskiVisual.updateGateFocus(0,elapsed,false);
        jetNotice.style.display="none";
        if(jetWakeSamples.length){jetWakeSamples=[];jetWakeAccumulator=0;}
        jetskiVisual.updateWakeTrail([],elapsed);
        if(discGolf.phase==="off"&&!jetChoosing&&nearJetSkiBoarding(player)&&aquatic==="land"){
          jetHud.style.display="block";
          jetTurboBar.style.display="none";
          jetHudReadout.textContent="JET-SKI PIER · Press Enter to choose your jet ski";
        }else jetHud.style.display="none";
        jetskiVisual.buoys.forEach(b=>{b.visible=false;});}
      // Keep a trunk from obscuring the explorer on land. The cave uses its own
      // tighter camera clearance because the global +3.5m terrain clamp pushed
      // the camera into the roof on the steep backside slope.
      if (aquatic === "land") {
        if (bunker) {
          // The bunker camera owns its framing (over the sea, or bounded by the room below).
        } else if (cavernFraming||cavernThroatFraming) {
          const cameraFloor = arcadeCaveFloorHeight({x:targetCamera.x,z:targetCamera.z});
          const cameraCeiling = cameraFloor + ARCADE_CAVE.ceilingClearance;
          targetCamera.y = THREE.MathUtils.clamp(
            targetCamera.y,
            cameraFloor + 1.65,
            cameraCeiling - 0.9,
          );
        } else if (rainforestFraming) {
          // Preserve the coast-side overlook rather than shrinking the boom
          // back into one of the rainforest trees.
          targetCamera.y=Math.max(targetCamera.y,
            worldFloorHeight(targetCamera.x,targetCamera.z)+9);
        } else if (cavernApproachFraming) {
          targetCamera.y = Math.max(
            targetCamera.y,
            terrainHeight(targetCamera.x, targetCamera.z) + 2.2,
          );
        } else if(jetSki){
          // Offshore courses sit beyond the finite terrain mesh: do not
          // project the chase camera onto the island mountain heightfield.
          targetCamera.y=Math.max(targetCamera.y,SEA_SURFACE+5.5);
        } else if(discGolf.phase!=="off"){
          // Trees used to shrink the camera boom to 25%, zooming into
          // the back of the character during a putt. Hold the overhead
          // framing and lift above uneven terrain instead.
          targetCamera.y=Math.max(targetCamera.y,
            worldFloorHeight(targetCamera.x,targetCamera.z)+9);
        } else {
          const bx = targetCamera.x - player.x,
            bz = targetCamera.z - player.z;
          let boom = 1;
          for (const o of forestArrivalFraming?[]:obstacles) {
            const t =
              ((o.x - player.x) * bx + (o.z - player.z) * bz) / (bx * bx + bz * bz);
            if (
              t > 0.08 &&
              t < boom &&
              Math.hypot(player.x + bx * t - o.x, player.z + bz * t - o.z) <
                o.radius + 0.75
            ) boom = Math.max(0.25, t - 0.15);
          }
          if (boom < 1) targetCamera.lerpVectors(targetLook, targetCamera, boom);
          targetCamera.y = Math.max(
            targetCamera.y,
            worldFloorHeight(targetCamera.x, targetCamera.z) + (nativeScooter ? .55 : skiCameraActive ? .35 : 3.5),
          );
        }
      } else if (aquatic === "surface") {
        targetCamera.y = Math.min(targetCamera.y, SEA_SURFACE + 4.8);
      } else if (aquatic === "dive") {
        if(galleryPhase==="outside"){
          const orbit=diveOrbit(player,targetCamera);
          targetCamera.x=orbit.x;
          targetCamera.z=orbit.z;
        }
        const floor = seaFloorHeight(targetCamera.x, targetCamera.z);
        targetCamera.y = THREE.MathUtils.clamp(
          targetCamera.y,
          floor + 1.05,
          SEA_SURFACE - 0.28,
        );
        if(reefCanyonNear(player)||waterZone(player)==="south-channel"){
          // A camera skimming the surface puts a hard waterline through the
          // middle of the coral corridor. Lower the lens into the scene while
          // keeping it above the real seabed and below the foam plane.
          targetCamera.y=THREE.MathUtils.clamp(
            Math.min(targetCamera.y,playerY+1.35,SEA_SURFACE-1.3),
            floor+1.05,SEA_SURFACE-.65,
          );
        }
      }
      if (caveInside || paperInside) {
        const isArcade = caveInside;
        const centerX = isArcade ? 16 : -20;
        // A camera just 0.5m behind the player at the threshold rendered the
        // explorer's backpack as a full-screen polygon. Allow a 2.6m exterior
        // throat boom; the layered cave floor still clamps vertical clearance.
        const minZ = isArcade ? ARCADE_CAVE.entrance.z-2.4 : PAPER_CAVE.backZ+.65;
        const maxZ = isArcade ? -63.7 : PAPER_CAVE.z-.3;
        const desired = isArcade
          ? constrainMove(player,{
              x:player.x+Math.sin(yaw)*2.6,
              z:player.z+Math.cos(yaw)*2.6,
            },caveSolids)
          : player;
        const z=THREE.MathUtils.clamp(desired.z,minZ,maxZ);
        const half = isArcade ? caveHalfWidth(z)-.85 : paperCaveHalfWidth(z)-.85;
        targetCamera.set(THREE.MathUtils.clamp(desired.x,centerX-half,centerX+half),
          isArcade?playerY+2.15:playerY+1.65,z);
        targetLook.set(player.x-Math.sin(yaw)*(isArcade?2.4:3),
          playerY+(isArcade?1.85:1.65),
          player.z-Math.cos(yaw)*(isArcade?2.4:3));
      }
      if(galleryPhase!=="outside"){
        if(galleryPhase==="inside"){
          // Human eye-level, first-person museum exploration: the avatar
          // cannot fill the screen or occlude the wall art.
          const focus=galleryFocusIndex===null?null:gallerySlots[galleryFocusIndex];
          const viewpoint=focus?galleryFocusedViewpoint(focus,camera.aspect):player;
          targetCamera.set(viewpoint.x,
            SHRINE_GALLERY.floorY+GALLERY_VIEWING.eyeHeight,viewpoint.z);
          targetLook.set(
            focus?focus.x:player.x-Math.sin(yaw)*3,
            focus?focus.y:SHRINE_GALLERY.floorY+GALLERY_VIEWING.eyeHeight,
            focus?focus.z:player.z-Math.cos(yaw)*3
          );
        }else{
          targetCamera.set(SHRINE_GALLERY.entrance.x+.48,
            THREE.MathUtils.clamp(playerY+1.55,
              SHRINE_GALLERY.floorY+1.2,
              SEA_SURFACE-maxDiveDepth(SHRINE_GALLERY.entrance)+1.15),
            SHRINE_GALLERY.entrance.z+.48);
          targetLook.set(player.x-Math.sin(yaw)*.4,
            playerY+1.5,player.z-Math.cos(yaw)*.4);
        }
      }
      // Camera choreography, never gameplay authority:
      // flight -> landing reveal -> visible dog chase -> Shasta eye view.
      // Before landing the shot gets the camera; Shasta stays behind.
      const reducedFetchMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fetchCamera=discGolf.phase!=="off"&&!discGolfIntro?
        discGolfFetchCameraPhase(discFetch,fetchNow,reducedFetchMotion):"off";
      if(fetchCamera==="disc" && discGolf.phase==="flying"){
        const p=discGolf.disc;
        const speed=Math.hypot(discGolf.velocity.x,discGolf.velocity.z);
        const target=discGolfNextTarget(discGolf);
        const dx=speed>.25?discGolf.velocity.x:target.x-player.x;
        const dz=speed>.25?discGolf.velocity.z:target.z-player.z;
        const length=Math.hypot(dx,dz)||1,fx=dx/length,fz=dz/length;
        // Putts remain in the broad third-person composition; on longer
        // drives, the flying disc owns the view until impact.
        const putting=discGolfThrowCameraPose(player,target,playerY).putting;
        const discLook=new THREE.Vector3(p.x+fx*2,p.y+.6,p.z+fz*2);
        if(putting)targetLook.lerp(discLook,.45);
        else{
          targetLook.copy(discLook);
          targetCamera.set(p.x-fx*15+fz*2.7,p.y+9.5,
            p.z-fz*15-fx*2.7);
        }
      }else if(fetchCamera==="landing"&&discFetch.target){
        const p=discFetch.target;
        const dx=discGolf.velocity.x,dz=discGolf.velocity.z;
        const len=Math.hypot(dx,dz)||1,fx=dx/len,fz=dz/len;
        const y=terrainHeight(p.x,p.z);
        targetLook.set(p.x,y+1,p.z);
        targetCamera.set(p.x-fx*12+fz*4,y+12,p.z-fz*12-fx*4);
      }else if((fetchCamera==="chase"||fetchCamera==="shasta")&&
        discFetch.target){
        // Smooth the *actual dog navigation* independently from paw IK and
        // high-frequency terrain samples, and preserve heading near the lie.
        // The wider over-shoulder follow shot keeps Shasta and his gait in
        // view rather than putting the lens at his moving nose.
        dogCameraAnchor=stepShastaCameraAnchor(dogCameraAnchor,
          {x:dog.x,y:dogGroundY,z:dog.z},dogYaw,dt);
        const shot=shastaCameraShot(dogCameraAnchor,fetchCamera,
          (x,z)=>worldFloorHeight(x,z));
        targetCamera.set(shot.camera.x,shot.camera.y,shot.camera.z);
        targetLook.set(shot.look.x,shot.look.y,shot.look.z);
        canvas.dataset.shastaFollowBoom=shot.boom.toFixed(1);
        canvas.dataset.shastaFollowMode="third-person";
      }
      if(fetchCamera!=="chase"&&fetchCamera!=="shasta"){
        dogCameraAnchor=null;
        canvas.dataset.shastaFollowMode="off";
      }
      if(fetchCamera!=="off"){
        targetCamera.y=Math.max(targetCamera.y,
          worldFloorHeight(targetCamera.x,targetCamera.z)+
          (fetchCamera==="shasta"?1.45:7));
        canvas.dataset.discGolfCamera=fetchCamera;
      }
      canvas.dataset.discGolfCinematicStage=fetchCamera;
      canvas.dataset.discGolfFetchCamera=String(fetchCamera!=="off");
      // Basket-first orientation: hold the chains, then rise over the
      // fairway and return to the *existing* third-person aiming pose.
      // The normal terrain/camera constraints above remain authoritative at
      // the endpoint. Do not replay this when a disc lands.
      if(discGolfIntro && discGolf.phase!=="off"){
        const basket=discGolfNextTarget(discGolf);
        const pose=discGolfIntroPose(
          discGolf.lie,basket,
          {x:targetCamera.x,y:targetCamera.y,z:targetCamera.z},
          {x:targetLook.x,y:targetLook.y,z:targetLook.z},
          elapsed-discGolfIntro.startedAt,
          p=>worldFloorHeight(p.x,p.z),discGolfIntro.reducedMotion,
        );
        if(pose.stage==="complete"){
          if(discGolfIntro.reducedMotion)snapDiscCamera=true;
          discGolfIntro=null;
        }else{
          targetCamera.set(pose.camera.x,pose.camera.y,pose.camera.z);
          targetLook.set(pose.look.x,pose.look.y,pose.look.z);
          showingDiscGolfIntro=true;
        }
        canvas.dataset.discGolfIntro=pose.stage;
      }else{
        canvas.dataset.discGolfIntro="off";
      }
      // Aiming is the only camera state requiring a persistent unobstructed
      // player silhouette. Never interfere with the disc-follow, Shasta POV,
      // mountain jumps, underwater camera or authored cave cinematics.
      const smartDiscCamera=discGolf.phase==="ready"||
        discGolf.phase==="landed"||discGolf.phase==="water";
      if(smartDiscCamera&&!discGolf.presentationPending&&
        !showingDiscGolfIntro&&aquatic==="land"){
        const focus={x:player.x,y:playerY+1.55,z:player.z};
        const old=lastDiscCameraSolve;
        const needed=!old||old.desired.distanceTo(targetCamera)>.30||
          Math.hypot(old.focus.x-focus.x,old.focus.y-focus.y,
            old.focus.z-focus.z)>.30;
        if(needed){
          const result=cameraVisibility.resolve(
            {x:targetCamera.x,y:targetCamera.y,z:targetCamera.z},
            focus,(x,z)=>worldFloorHeight(x,z),
            old?.position);
          lastDiscCameraSolve={
            desired:targetCamera.clone(),focus:new THREE.Vector3(focus.x,focus.y,focus.z),
            position:new THREE.Vector3(result.point.x,result.point.y,result.point.z),
            clear:result.clear,adjusted:result.adjusted,blocking:result.blocking,
          };
        }
        if(lastDiscCameraSolve){
          targetCamera.copy(lastDiscCameraSolve.position);
          // Reframe after orbiting: a basket-biased look target can put the
          // thrower offscreen even when the line of sight is unobstructed.
          if(lastDiscCameraSolve.adjusted)targetLook.lerp(lastDiscCameraSolve.focus,.72);
          canvas.dataset.discGolfCameraAdjusted=String(lastDiscCameraSolve.adjusted);
          canvas.dataset.discGolfCameraClear=String(lastDiscCameraSolve.clear);
          canvas.dataset.discGolfCameraBlockers=String(lastDiscCameraSolve.blocking);
        }
      }else{
        lastDiscCameraSolve=null;
        canvas.dataset.discGolfCameraAdjusted="false";
        canvas.dataset.discGolfCameraClear="true";
        canvas.dataset.discGolfCameraBlockers="0";
      }
      if (forestArrivalFraming) {
        const focus=new THREE.Vector3(player.x,playerY+1.48,player.z);
        const old=lastForestCameraSolve;
        const needed=!old||old.desired.distanceTo(targetCamera)>.32||
          old.focus.distanceTo(focus)>.32;
        if(needed){
          const shot=cameraVisibility.resolve(targetCamera,focus,
            (x,z)=>worldFloorHeight(x,z),old?.position);
          lastForestCameraSolve={
            desired:targetCamera.clone(),focus,
            position:new THREE.Vector3(shot.point.x,shot.point.y,shot.point.z),
            clear:shot.clear,adjusted:shot.adjusted,blocking:shot.blocking,
          };
        }
        if(lastForestCameraSolve){
          targetCamera.copy(lastForestCameraSolve.position);
          targetLook.copy(lastForestCameraSolve.focus);
        }
        canvas.dataset.forestCameraCandidateClear=String(lastForestCameraSolve?.clear??false);
        canvas.dataset.forestCameraBlockers=String(lastForestCameraSolve?.blocking??0);
        canvas.dataset.forestCameraAdjusted=String(lastForestCameraSolve?.adjusted??false);
      }else{
        lastForestCameraSolve=null;
        canvas.dataset.forestCameraCandidateClear="n/a";
        canvas.dataset.forestCameraBlockers="0";
        canvas.dataset.forestCameraAdjusted="n/a";
      }
      if (cavernFraming) {
        const cameraFloor = arcadeCaveFloorHeight({x:targetCamera.x,z:targetCamera.z});
        const cameraCeiling = cameraFloor + ARCADE_CAVE.ceilingClearance;
        canvas.dataset.caveCameraClear = String(
          Math.abs(targetCamera.x - arcade.x) < caveHalfWidth(targetCamera.z) - 0.7 &&
          targetCamera.y > cameraFloor + 1.4 &&
          targetCamera.y < cameraCeiling - 0.7,
        );
      } else {
        canvas.dataset.caveCameraClear = "true";
      }
            canvas.dataset.cameraWater = String(
        aquatic !== "dive" || isWater({ x: targetCamera.x, z: targetCamera.z }),
      );
      canvas.dataset.cameraDistance = Math.hypot(
        targetCamera.x - player.x,
        targetCamera.z - player.z,
      ).toFixed(2);
    } else {
      explorer.position.set(SPAWN.x, terrainHeight(SPAWN.x, SPAWN.z), SPAWN.z);
      explorer.rotation.y = -0.5;
      targetCamera.set(42 + Math.sin(elapsed * 0.035) * 1.5, 36, 86);
      targetLook.set(-12, 6, -12);
    }
    phaseEnd("player");
    const landWildlifeVisible = aquatic === "land";
    critterBodies.visible =
      critterHeads.visible =
      critterEars.visible =
      critterEyes.visible =
      critterMuzzles.visible =
      critterBeaks.visible =
      critterLegs.visible =
      critterPlumes.visible =
      critterThinTails.visible =
        landWildlifeVisible;
    if (landWildlifeVisible) {
      let changed=false;
      critters.forEach((critter, i) => {
        const playerDistance=distance(critter.point,player);
        if (playerDistance>45){critterPoseAt[i]=-Infinity;return;}
        const dogDistance=distance(critter.point,dog);
        const threat=dogDistance<6.5?dog:
          playerDistance<3.2?player:null;
        const next=stepCritterLocomotion(critter,dt,elapsed,threat,isWater);
        critter.point=next.motion.point;
        critter.heading=next.motion.heading;
        critter.phase=next.motion.phase;
        critter.panicUntil=next.motion.panicUntil;
        critter.fleeFrom=next.motion.fleeFrom;
        const step=next.step;
        // Keep locomotion and dog threat checks at the original rate. Only distant visual poses are throttled.
        if(!wildlifePoseDue(playerDistance,dogDistance,elapsed-critterPoseAt[i])){if(perfAudit)wildlifeSkipped++;return;}
        critterPoseAt[i]=elapsed;changed=true;if(perfAudit)wildlifePoses++;
        const groundY=terrainHeight(critter.point.x,critter.point.z);

        const gaitBob =
          critter.kind === "lizard"
            ? 0
            : Math.sin(critter.phase * 8) * Math.min(0.025, step * 0.7);
        const bodyY =
          groundY +
          critter.bodyScale.y * (critter.kind === "lizard" ? 0.75 : 1.0) +
          gaitBob;
        dummy.position.set(critter.point.x, bodyY, critter.point.z);
        dummy.rotation.set(0, critter.heading, 0);
        dummy.scale.set(
          critter.bodyScale.x,
          critter.bodyScale.y,
          critter.bodyScale.z,
        );
        dummy.updateMatrix();
        critterBodies.setMatrixAt(i, dummy.matrix);

        const forwardX = Math.sin(critter.heading);
        const forwardZ = Math.cos(critter.heading);
        const rightX = Math.cos(critter.heading);
        const rightZ = -Math.sin(critter.heading);
        const headX = critter.point.x + forwardX * critter.headForward;
        const headZ = critter.point.z + forwardZ * critter.headForward;
        const headY = bodyY + critter.headLift;
        dummy.position.set(headX, headY, headZ);
        dummy.rotation.set(0, critter.heading, 0);
        dummy.scale.set(
          critter.headScale.x,
          critter.headScale.y,
          critter.headScale.z,
        );
        dummy.updateMatrix();
        critterHeads.setMatrixAt(i, dummy.matrix);

        for (const eyeIndex of critterEyeIndicesByCritter[i]) {
          const eyePart = critterEyeParts[eyeIndex];
          const eyeForward = critter.headScale.z * 0.73;
          const eyeSide = critter.headScale.x * 0.56;
          dummy.position.set(
            headX + forwardX * eyeForward + rightX * eyePart.side * eyeSide,
            headY + critter.headScale.y * 0.12,
            headZ + forwardZ * eyeForward + rightZ * eyePart.side * eyeSide,
          );
          dummy.rotation.set(0, critter.heading, 0);
          dummy.scale.set(
            Math.max(0.012, critter.headScale.x * 0.12),
            Math.max(0.012, critter.headScale.y * 0.11),
            Math.max(0.009, critter.headScale.z * 0.08),
          );
          dummy.updateMatrix();
          critterEyes.setMatrixAt(eyeIndex, dummy.matrix);
        }

        const muzzleInstance = critterMuzzleInstanceByCritter.get(i);
        if (muzzleInstance !== undefined) {
          const muzzleScale =
            critter.kind === "lizard"
              ? { x: 0.082, y: 0.048, z: 0.13 }
              : critter.kind === "mouse"
                ? { x: 0.06, y: 0.05, z: 0.082 }
                : critter.kind === "woodrat"
                  ? { x: 0.072, y: 0.058, z: 0.094 }
                  : critter.kind === "rabbit"
                    ? { x: 0.082, y: 0.065, z: 0.1 }
                    : { x: 0.072, y: 0.058, z: 0.092 };
          const muzzleForward = critter.headScale.z * 0.88;
          dummy.position.set(
            headX + forwardX * muzzleForward,
            headY - critter.headScale.y * 0.12,
            headZ + forwardZ * muzzleForward,
          );
          dummy.rotation.set(0, critter.heading, 0);
          dummy.scale.set(muzzleScale.x, muzzleScale.y, muzzleScale.z);
          dummy.updateMatrix();
          critterMuzzles.setMatrixAt(muzzleInstance, dummy.matrix);
        }

        const beakInstance = critterBeakInstanceByCritter.get(i);
        if (beakInstance !== undefined) {
          const beakForward = critter.headScale.z * 0.95;
          dummy.position.set(
            headX + forwardX * beakForward,
            headY - 0.015,
            headZ + forwardZ * beakForward,
          );
          dummy.rotation.set(Math.PI / 2, critter.heading, 0);
          dummy.scale.set(0.042, 0.105, 0.042);
          dummy.updateMatrix();
          critterBeaks.setMatrixAt(beakInstance, dummy.matrix);
        }

        for (const legIndex of critterLegIndicesByCritter[i]) {
          const legPart = critterLegParts[legIndex];
          const legHeight =
            critter.kind === "lizard"
              ? 0.07
              : critter.kind === "mouse"
                ? 0.09
                : critter.kind === "woodrat"
                  ? 0.11
                  : critter.kind === "rabbit"
                    ? 0.18
                    : critter.kind === "quail"
                      ? 0.16
                      : 0.13;
          const legRadius =
            critter.kind === "rabbit"
              ? 0.035
              : critter.kind === "quail"
                ? 0.021
                : 0.026;
          const stride =
            critter.kind === "lizard"
              ? Math.sin(critter.phase * 7 + legPart.side * 0.7 + legPart.fore) * 0.025
              : Math.sin(critter.phase * 8 + (legPart.side === legPart.fore ? 0 : Math.PI)) *
                Math.min(0.045, step * 1.15);
          const longitudinal =
            legPart.fore === 0
              ? 0.02
              : legPart.fore * critter.bodyScale.z * 0.48 + stride;
          const lateral = legPart.side * critter.bodyScale.x * 0.62;
          dummy.position.set(
            critter.point.x + forwardX * longitudinal + rightX * lateral,
            groundY + legHeight * 0.48,
            critter.point.z + forwardZ * longitudinal + rightZ * lateral,
          );
          dummy.rotation.set(0, critter.heading, 0);
          dummy.scale.set(legRadius, legHeight, legRadius);
          dummy.updateMatrix();
          critterLegs.setMatrixAt(legIndex, dummy.matrix);
        }

        for (const earIndex of critterEarIndicesByCritter[i]) {
          const earPart = critterEarParts[earIndex];
          const ear = critter.earScale!;
          const sideOffset = earPart.crest ? 0 : earPart.side * critter.headScale.x * 0.58;
          const forwardOffset = earPart.crest ? 0.035 : -0.015;
          dummy.position.set(
            headX + rightX * sideOffset + forwardX * forwardOffset,
            headY + critter.headScale.y * 0.72 + ear.y * 0.42,
            headZ + rightZ * sideOffset + forwardZ * forwardOffset,
          );
          dummy.rotation.set(
            earPart.crest ? -0.24 : 0,
            critter.heading,
            earPart.crest ? 0.18 : -earPart.side * 0.1,
          );
          dummy.scale.set(ear.x, ear.y, ear.z);
          dummy.updateMatrix();
          critterEars.setMatrixAt(earIndex, dummy.matrix);
        }

        for (const plumeIndex of critterPlumeIndicesByCritter[i]) {
          const plumePart = critterPlumeParts[plumeIndex];
          const fraction = (plumePart.segment + 0.55) / plumePart.segments;
          let behind = critter.bodyScale.z * 0.62 + critter.tailLength * fraction;
          let lift = 0.03;
          let lateral = 0;
          let sx = critter.tailRadius;
          let sy = critter.tailRadius;
          let sz = critter.tailLength / plumePart.segments;
          if (critter.tailStyle === "plume") {
            lift = 0.05 + Math.sin(fraction * Math.PI) * 0.34 + fraction * 0.08;
            lateral = Math.sin(critter.phase * 0.6 + fraction * 1.8) * 0.035;
            sx *= 1.45 - fraction * 0.3;
            sy *= 1.7 - fraction * 0.35;
            sz *= 0.9;
          } else if (critter.tailStyle === "puff") {
            behind = critter.bodyScale.z * 0.72;
            lift = 0.055;
            sx = sy = sz = critter.tailRadius;
          } else {
            lift = -0.01 - fraction * 0.035;
            sx *= 0.72;
            sy *= 0.55;
            sz *= 1.05;
          }
          dummy.position.set(
            critter.point.x - forwardX * behind + rightX * lateral,
            bodyY + lift,
            critter.point.z - forwardZ * behind + rightZ * lateral,
          );
          dummy.rotation.set(0, critter.heading, critter.tailStyle === "plume" ? -0.08 : 0);
          dummy.scale.set(sx, sy, sz);
          dummy.updateMatrix();
          critterPlumes.setMatrixAt(plumeIndex, dummy.matrix);
        }

        for (const thinIndex of critterThinTailIndicesByCritter[i]) {
          const tailState = critterThinTailParts[thinIndex];
          const f0 = tailState.segment / tailState.segments;
          const f1 = (tailState.segment + 1) / tailState.segments;
          const tailRootDistance = critter.bodyScale.z * 0.62;
          const curveAmplitude = critter.kind === "lizard" ? 0.08 : 0.055;
          const pointAt = (fraction: number) => {
            const curve =
              Math.sin(critter.phase * 0.7 + fraction * Math.PI * 1.3) *
              curveAmplitude *
              fraction;
            return new THREE.Vector3(
              critter.point.x -
                forwardX * (tailRootDistance + critter.tailLength * fraction) +
                rightX * curve,
              bodyY - 0.02 - (critter.kind === "lizard" ? fraction * 0.025 : 0),
              critter.point.z -
                forwardZ * (tailRootDistance + critter.tailLength * fraction) +
                rightZ * curve,
            );
          };
          const tailSegment = segment(
            pointAt(f0),
            pointAt(f1),
            critter.tailRadius * (1 - f0 * 0.58),
          );
          dummy.position.set(tailSegment.x, tailSegment.y, tailSegment.z);
          dummy.quaternion.copy(tailSegment.q!);
          dummy.scale.set(tailSegment.sx, tailSegment.sy, tailSegment.sz);
          dummy.updateMatrix();
          critterThinTails.setMatrixAt(thinIndex, dummy.matrix);
        }
      });
      if(changed){
      critterBodies.instanceMatrix.needsUpdate = true;
      critterHeads.instanceMatrix.needsUpdate = true;
      critterEars.instanceMatrix.needsUpdate = true;
      critterEyes.instanceMatrix.needsUpdate = true;
      critterMuzzles.instanceMatrix.needsUpdate = true;
      critterBeaks.instanceMatrix.needsUpdate = true;
      critterLegs.instanceMatrix.needsUpdate = true;
      critterPlumes.instanceMatrix.needsUpdate = true;
      critterThinTails.instanceMatrix.needsUpdate = true;
      }
    }else{critterPoseAt.fill(-Infinity);}
    phaseEnd("wildlife");

    const chaseBefore = dogChase;
    dogChase = stepChase(dogChase, elapsed, dog, player, critters.map(c => c.point),
      discGolf.phase==="off" && skimHeat.phase==="off" && aquatic === "land" && caveLayer === "surface");
    dogInterestCritterIndex = dogChase.target;
    if (dogChase.target !== null && dogChase.target !== chaseBefore.target) dogTargetSwitches++;
    const nearbyCritter = discGolf.phase!=="off"||dogInterestCritterIndex === null ?
      null : critters[dogInterestCritterIndex];
    canvas.dataset.dogBehavior = dogChase.mode;
    const playerWaterZone = waterZone(player);
    const shoreWait = playerWaterZone === "north-shore"
      ? {
          // Shasta watches from dry sand rather than following a rider
          // into the ocean or running to the distant west-coast shore.
          x: THREE.MathUtils.clamp(player.x,-14,14),
          z: northShoreZ(THREE.MathUtils.clamp(player.x,-14,14))-6.8,
        }
      : {
          x: playerWaterZone === "lagoon"
            ? eastCoastlineX(player.z)-2.6
            : coastlineX(player.z)+2.6,
          z: THREE.MathUtils.clamp(player.z,WORLD_BOUNDS.minZ+4,WORLD_BOUNDS.maxZ-4),
        };
    // The game's carved chamber sits beneath an alpine region. Geometry,
    // not whichever open-air region marker is closest, owns cave behavior.
    const dogWaitsAtCaveEntrance =
      shastaWaitsAtArcadeEntrance(player,caveLayer,aquatic);
    // Queue the Ski celebration until actual alpine snow is reached.
    // Never play while the disc is being fetched or another mode is active.
    const snowAllowed=state.entered&&!state.paused&&state.activity==="ski"&&
      aquatic==="land"&&discGolf.phase==="off"&&!jetSki&&!jetChoosing&&
      caveLayer==="surface";
    const snowHere=terrainHeight(player.x,player.z)>10&&
      biomeAt(player).weights.alpine>.28;
    // Event choreography uses real elapsed wall-clock time, while physics
    // displacement/gait use the bounded simulation dt. Low-FPS software
    // renderers must not stretch an eight-second celebration into a minute.
    const snowNow=now*.001;
    shastaSnow=stepShastaSnowPlay(shastaSnow,snowNow,snowHere,snowAllowed);
    const snowPose=shastaSnowPose(shastaSnow,snowNow);
    const dogTarget = state.entered
      ? aquatic !== "land" || discGolfSurfaceIsWater(player)
        ? shoreWait
        : dogWaitsAtCaveEntrance
          ? { x: arcade.x - 2.0, z: arcade.z - 1.65 }
          : shastaSnow.stage==="zoom"?
            {x:player.x+Math.cos(snowPose.circle)*3.2,
             z:player.z+Math.sin(snowPose.circle)*3.2}
          : (shastaSnow.stage==="roll"||shastaSnow.stage==="shake")?
            dog
          : discGolf.phase!=="off"&&
            (discFetch.phase==="flight"||discFetch.phase==="landed")?
            dog
            : (discFetch.phase==="chase"||discFetch.phase==="found")&&
              discFetch.target&&discGolf.phase!=="off"?
              discFetch.target
            : nearbyCritter
              ? nearbyCritter.point
              : { x: player.x - travel.heading.x * 2.2 + travel.heading.z * 1.2, z: player.z - travel.heading.z * 2.2 - travel.heading.x * 1.2 }
      : { x: 4 + Math.sin(elapsed * 0.13) * 2, z: 12 };
    canvas.dataset.dogFetchStage=discFetch.phase;
    if(snowStagesSeen.at(-1)!==shastaSnow.stage){
      snowStagesSeen.push(shastaSnow.stage);
      if(snowStagesSeen.length>12)snowStagesSeen.shift();
    }
    snowMaxRoll=Math.max(snowMaxRoll,Math.abs(snowPose.roll));
    canvas.dataset.dogSnowStage=shastaSnow.stage;
    canvas.dataset.dogSnowHistory=snowStagesSeen.join(",");
    canvas.dataset.dogSnowMaxRoll=snowMaxRoll.toFixed(3);
    canvas.dataset.dogSnowQueued=String(shastaSnow.queued);
    canvas.dataset.dogCuriosity =
      aquatic !== "land"
        ? "shore"
        : dogWaitsAtCaveEntrance
          ? "cave-entrance"
          : nearbyCritter?.kind ?? "";
    canvas.dataset.caveDogClear = String(
      !dogWaitsAtCaveEntrance || distance(dog, arcadeWall) > 6.5,
    );

    // Cull the static collision field locally instead of scanning the whole
    // island on every step. A generous 10-unit margin covers body movement,
    // near-field trunk routing and the next bounded step.
    if(!dogObstacleAnchor||distance(dog,dogObstacleAnchor)>3.2){
      dogObstacleAnchor={...dog};
      dogLocalObstacles=obstacles.filter(o=>
        Math.hypot(o.x-dog.x,o.z-dog.z)<10+o.radius);
      dogObstacleRefreshes++;
    }
    canvas.dataset.dogObstacleRefreshes=String(dogObstacleRefreshes);
    canvas.dataset.dogNearbyObstacleCount=String(dogLocalObstacles.length);
    // Smooth the target itself, then steer velocity toward it with finite
    // acceleration/braking. This removes the start/stop jerk from direct pursuit.
    const dogMotionDt = Math.min(rawDelta, 0.1);
    if(discGolf.phase!=="off"&&
      (discFetch.phase==="flight"||discFetch.phase==="landed")){
      // Player teleports to the landing lie on impact. Shasta must NOT
      // treat that teleport as an invitation to sprint during the reveal.
      dogVelocity={x:0,z:0};
      dogSmoothedTarget={...dog};
    }
    const activelyFetching=discGolf.phase!=="off"&&
      discFetch.phase==="chase"&&discFetch.target!==null;
    if(activelyFetching&&discFetch.target){
      // A husky runs directly toward the disc, retaining one obstacle
      // waypoint until passed. Recomputing every frame caused lateral
      // steering oscillation and repeatedly scanned every island trunk.
      fetchRunRoute=stepFetchRunRoute(fetchRunRoute,dog,
        discFetch.target,dogLocalObstacles,fetchNow);
      const waypoint=fetchRunRoute.waypoint??discFetch.target;
      dogVelocity=steerFetchRun(dogVelocity,dog,waypoint,
        discFetch.target,dogMotionDt);
      canvas.dataset.dogFetchRouteChecks=String(fetchRunRoute.decisions);
      dogSmoothedTarget={...waypoint};
    }else{
      if(fetchRunRoute.goal!==null)fetchRunRoute=idleFetchRunRoute();
      const dogSteeringTarget=shastaDetour(dog,shastaRampWaypoint(dog,dogTarget),dogLocalObstacles,1);
      dogSmoothedTarget=smoothPoint(dogSmoothedTarget,
        discGolfSurfaceIsWater(dogSteeringTarget)?dogTarget:dogSteeringTarget,dogMotionDt);
      dogVelocity=steerShastaVelocity(dogVelocity,dog,
        dogSmoothedTarget,
        shastaSnow.stage==="zoom"?9.5:
        shastaSnow.stage==="roll"||shastaSnow.stage==="shake"?0:
        dogChase.mode==="return"?Math.max(travel.speed,6):travel.speed,
        dogMotionDt);
    }
    const dogBefore = { ...dog };
    const requestedDogStep = {
      x: dog.x + dogVelocity.x * dogMotionDt,
      z: dog.z + dogVelocity.z * dogMotionDt,
    };
    const candidate = constrainMove(dog, requestedDogStep, dogLocalObstacles);
    if (!discGolfSurfaceIsWater(candidate)||groveHalfpipeSurface(candidate)!==null) {
      dog = candidate;
      const requestedDistance = distance(dogBefore, requestedDogStep);
      const actualDistance = distance(dogBefore, dog);
      if (requestedDistance > 0.001 && actualDistance < requestedDistance * 0.72) {
        const inverseDt = 1 / Math.max(0.001, dogMotionDt);
        dogVelocity = {
          x: (dog.x - dogBefore.x) * inverseDt,
          z: (dog.z - dogBefore.z) * inverseDt,
        };
      }
    } else {
      dogVelocity = {
        x: dogVelocity.x * (1 - smoothingAlpha(dogMotionDt, 12)),
        z: dogVelocity.z * (1 - smoothingAlpha(dogMotionDt, 12)),
      };
    }

    // Catch up bounded real time on software WebGL / low-FPS hardware.
    // Shasta's chase previously advanced by at most 100ms per rendered frame
    // while its 12s fetch deadline used wall time. On slow machines the dog
    // could be nowhere near the disc when the cinematic timed out.
    if(activelyFetching&&discFetch.target){
      let remaining=Math.max(0,Math.min(rawDelta,.5)-dogMotionDt);
      while(remaining>1e-8){
        const step=Math.min(.1,remaining);
        fetchRunRoute=stepFetchRunRoute(fetchRunRoute,dog,
          discFetch.target,dogLocalObstacles,fetchNow-remaining);
        const waypoint=fetchRunRoute.waypoint??discFetch.target;
        const desiredVelocity=steerFetchRun(dogVelocity,dog,waypoint,
          discFetch.target,step);
        const advanced=constrainMove(dog,{
          x:dog.x+desiredVelocity.x*step,
          z:dog.z+desiredVelocity.z*step,
        },dogLocalObstacles);
        if(discGolfSurfaceIsWater(advanced)){
          dogVelocity={x:0,z:0};
          break;
        }
        const moved=distance(dog,advanced);
        dogVelocity=moved<.001?{x:0,z:0}:desiredVelocity;
        dog=advanced;
        remaining-=step;
      }
    }
    if(!activelyFetching&&aquatic==="land"){
      const ramp=stepShastaRamp(dogBefore,dog,shastaRampSliding,dogMotionDt);
      dog=ramp.point;shastaRampSliding=ramp.sliding;
      if(ramp.sliding)dogVelocity={x:dog.x>GROVE_HALFPIPE.center.x?-2.8:2.8,z:0};
    }else shastaRampSliding=false;
    shastaBellyBlend+=(Number(shastaRampSliding)-shastaBellyBlend)*smoothingAlpha(dogMotionDt,7);
    const dogStep = distance(dogBefore, dog);
    // Monotone motion evidence for browser QA; the gait *phase* intentionally
    // wraps every cycle and must not be used as a cumulative distance proxy.
    dogDistanceTraveled += dogStep;
    const dogActualSpeed = dogStep / Math.max(0.001,
      activelyFetching?Math.min(rawDelta,.5):dogMotionDt);
    dogAnimSpeed +=
      (dogActualSpeed - dogAnimSpeed) * smoothingAlpha(dogMotionDt, 9.5);
    const dogAcceleration =
      Math.abs(dogActualSpeed - lastDogSpeed) / Math.max(0.001, dogMotionDt);
    dogMaxAcceleration = Math.max(dogMaxAcceleration, dogAcceleration);
    lastDogSpeed = dogActualSpeed;

    const velocitySpeed = Math.hypot(dogVelocity.x, dogVelocity.z);
    const desiredDogYaw =
      velocitySpeed > 0.8
        ? Math.atan2(dogVelocity.x, dogVelocity.z)
        : dogYaw;
    const previousDogYaw = dogYaw;
    dogYaw = smoothAngle(dogYaw, desiredDogYaw, dogMotionDt);
    const appliedDogYawStep = Math.abs(
      Math.atan2(
        Math.sin(dogYaw - previousDogYaw),
        Math.cos(dogYaw - previousDogYaw),
      ),
    );
    dogMaxYawStep = Math.max(dogMaxYawStep, appliedDogYawStep);

    const dogHeading = { x: Math.sin(dogYaw), z: Math.cos(dogYaw) };
    // Fetch running keeps the torso level. It is the *feet*, not the
    // shoulders, that accommodate fine terrain bumps. Skip repeated slope
    // probes while chasing to avoid camera-visible high-frequency twitch.
    const poseAlpha=smoothingAlpha(dogMotionDt,4.0);
    if(activelyFetching){
      dogPitch*=1-poseAlpha;
      dogRoll*=1-poseAlpha;
    }else{
      const contact=terrainContact(dog,dogHeading,.58,.22,shastaSupport);
      dogPitch+=(contact.pitch-dogPitch)*poseAlpha;
      dogRoll+=(contact.roll-dogRoll)*poseAlpha;
    }

    // Use distance TRAVELLED: collisions or frame stalls never create
    // high-speed stepping in place.
    dogGaitPhase=advanceShastaStride(dogGaitPhase,dogStep,dogAnimSpeed);
    const targetMoveBlend = gaitBlendForSpeed(dogAnimSpeed);
    dogMoveBlend +=
      (targetMoveBlend - dogMoveBlend) * smoothingAlpha(dogMotionDt, 10.5);
    dogMaxMoveBlend = Math.max(dogMaxMoveBlend, dogMoveBlend);

    const targetDogY = shastaSupport(dog);
    dogGroundY +=
      (targetDogY - dogGroundY) * smoothingAlpha(dogMotionDt, 6.5);
    if(onSkateTransition(dog))dogGroundY=targetDogY;
    else dogGroundY=Math.max(targetDogY,dogGroundY);
    // Use a low-amplitude diagonal trot on the fetch, avoiding the
    // very rapid walk->trot->canter pose changes seen in the screenshots.
    const dogGait=shastaGaitPose(
      activelyFetching?Math.min(7.4,dogAnimSpeed):dogAnimSpeed,
      dogGaitPhase,dogMoveBlend);
    if(shastaBellyBlend>.01)for(const foot of dogGait.feet){foot.y+=shastaBellyBlend*.3;foot.z*=1-shastaBellyBlend*.25;}
    const dogBob=activelyFetching?0:dogGait.bodyBob*(1-shastaBellyBlend);
    const dogRenderY=dogGroundY+dogBob;
    dogMaxYStep = Math.max(dogMaxYStep, Math.abs(dogRenderY - lastDogRenderY));
    lastDogRenderY = dogRenderY;
    shasta.position.set(dog.x, dogRenderY, dog.z);
    shasta.rotation.set(
      dogPitch+(activelyFetching?0:dogGait.bodyPitch)+
        (discFetch.phase==="found"?.02:0),
      dogYaw+(shastaSnow.stage==="shake"?snowPose.headTilt:0),
      dogRoll+(activelyFetching?0:
        Math.sin(dogGaitPhase)*.008*dogMoveBlend),
    );
    // Mass-centered full-body roll with gradually lowered back-on-snow pose.
    shastaPose.rotation.z=snowPose.roll;
    shastaPose.rotation.x=snowPose.crouch*.33;
    shastaPose.position.y=.79-.37*Math.sin(snowPose.roll*.5)**2-
      snowPose.crouch*.19-shastaBellyBlend*.3;
    canvas.dataset.dogRampSlide=String(shastaRampSliding);
    canvas.dataset.dogGait=dogGait.gait;
    canvas.dataset.dogFootLiftMax=Math.max(
      ...dogGait.feet.map(p=>p.y-.055)).toFixed(3);
    canvas.dataset.dogBodyBob=dogBob.toFixed(4);
    canvas.dataset.dogSnowRoll=snowPose.roll.toFixed(3);

    canvas.dataset.dogYaw = dogYaw.toFixed(3);
    canvas.dataset.dogY = dogRenderY.toFixed(3);
    canvas.dataset.dogSpeed = dogActualSpeed.toFixed(3);
    canvas.dataset.dogMoveBlend = dogMoveBlend.toFixed(3);
    canvas.dataset.dogGaitPhase = dogGaitPhase.toFixed(3);
    canvas.dataset.dogDistanceTraveled = dogDistanceTraveled.toFixed(3);
    canvas.dataset.dogMaxYawStep = dogMaxYawStep.toFixed(3);
    canvas.dataset.dogMaxYStep = dogMaxYStep.toFixed(3);
    canvas.dataset.dogMaxMoveBlend = dogMaxMoveBlend.toFixed(3);
    canvas.dataset.dogMaxAcceleration = dogMaxAcceleration.toFixed(3);
    canvas.dataset.dogTargetSwitches = String(dogTargetSwitches);

    const explorerShadowVisible = aquatic === "land"&&!skateLoopRide&&!skateTunnelRide;
    placeContactShadow(
      0,
      explorer.position.x,
      aquatic === "land" ? supportHeight(player) + 0.04 : SEA_SURFACE,
      explorer.position.z,
      0.5,
      0.4,
      explorerShadowVisible,
    );
    contactShadows.instanceMatrix.needsUpdate = true;

    // Simple straight legs, deliberately no inverse kinematics or knee
    // articulation. Each paw follows its own lightly filtered terrain
    // sample while the leg connects directly to its stable body anchor.
    // These scratch vectors are allocated once with the character mesh.
    const limbUp=shastaLimbUp;
    const limbDir=shastaLimbDir;
    shastaLegs.forEach((leg,i)=>{
      const foot=dogGait.feet[i];
      const cosYaw=Math.cos(dogYaw),sinYaw=Math.sin(dogYaw);
      const worldX=dog.x+leg.x*cosYaw+foot.z*sinYaw;
      const worldZ=dog.z+foot.z*cosYaw-leg.x*sinYaw;
      const groundDelta=THREE.MathUtils.clamp(
        shastaSupport({x:worldX,z:worldZ})-dogGroundY,-.075,.075);
      dogFootGround[i]+=(groundDelta-dogFootGround[i])*
        smoothingAlpha(dogMotionDt,7);
      const pose=shastaStraightLeg(
        leg.z,foot.z,foot.y+dogFootGround[i],leg.z>0);
      const part=shastaCylinderParts[leg.legIndex];
      dummy.position.set(leg.x,
        (pose.hip.y+pose.paw.y)*.5,(pose.hip.z+pose.paw.z)*.5);
      limbDir.set(0,pose.hip.y-pose.paw.y,
        pose.hip.z-pose.paw.z).normalize();
      dummy.quaternion.setFromUnitVectors(limbUp,limbDir);
      dummy.scale.set(part.sx,pose.length,part.sz);
      dummy.updateMatrix();
      shastaCylinderMesh.setMatrixAt(leg.legIndex,dummy.matrix);

      // The paw is one small oval, not three cartoon toes. The pitch is
      // nearly flat with only a little slope compensation during stance.
      const pawPart=shastaRockParts[leg.pawIndex];
      const front=discGolfSurfaceHeight({x:worldX+sinYaw*.12,z:worldZ+cosYaw*.12});
      const back=discGolfSurfaceHeight({x:worldX-sinYaw*.12,z:worldZ-cosYaw*.12});
      // During fetch keep all paws nearly level rather than feeding
      // per-step micro-slope noise into tiny geometry rotations.
      const slopePitch=activelyFetching?0:foot.stance?
        THREE.MathUtils.clamp(Math.atan2(front-back,.24),-.045,.045):-.025;
      dummy.position.set(leg.x,pose.paw.y+.012,pose.paw.z+.018);
      dummy.rotation.set(slopePitch,0,0);
      dummy.scale.set(pawPart.sx,pawPart.sy,pawPart.sz);
      dummy.updateMatrix();
      shastaRockMesh.setMatrixAt(leg.pawIndex,dummy.matrix);
    });
    canvas.dataset.shastaLegRig="straight-four";
    canvas.dataset.shastaLegCount=String(shastaLegs.length);
    canvas.dataset.shastaPawWidth=p.paw.x.toFixed(3);
    canvas.dataset.shastaLegWidth=shastaCylinderParts[0].sx.toFixed(3);
    // A tiny articulated head/ear rig: curious side-glances while following,
    // nose-down sniff at the disc, alert ears for snow play. Keep the same
    // single instanced mesh draw calls as the original character.
    const headYaw=Math.sin(elapsed*.76)*.06+
      (shastaSnow.stage==="perk"?.07:0);
    const headPitch=discFetch.phase==="found"?.17:
      shastaSnow.stage==="roll"?.07:dogAnimSpeed<.4?.035:-.025;
    shastaHeadQuat.setFromEuler(new THREE.Euler(headPitch,headYaw,0));
    for(const index of shastaHeadIndices){
      const part=shastaRockParts[index];
      shastaHeadPos.set(part.x,part.y,part.z)
        .sub(shastaHeadPivot).applyQuaternion(shastaHeadQuat)
        .add(shastaHeadPivot);
      dummy.position.copy(shastaHeadPos);
      dummy.quaternion.copy(shastaHeadQuat);
      const isMouth=index===shastaMouthIndex;
      const isTongue=index===shastaTongueIndex;
      const pant=dogAnimSpeed>3||shastaSnow.stage!=="idle"||
        discFetch.phase==="found";
      dummy.scale.set(part.sx,
        part.sy*(isMouth?(pant?1.7:.6):isTongue?(pant?1.8:.25):1),
        part.sz);
      dummy.updateMatrix();
      shastaRockMesh.setMatrixAt(index,dummy.matrix);
    }
    for(let i=0;i<shastaEarParts.length;i++){
      const ear=shastaEarParts[i];
      shastaHeadPos.set(ear.x,ear.y,ear.z)
        .sub(shastaHeadPivot).applyQuaternion(shastaHeadQuat)
        .add(shastaHeadPivot);
      dummy.position.copy(shastaHeadPos);
      shastaEarQuat.copy(shastaHeadQuat);
      if(ear.q)shastaEarQuat.multiply(ear.q);
      dummy.quaternion.copy(shastaEarQuat);
      dummy.scale.set(ear.sx,ear.sy,ear.sz);
      dummy.updateMatrix();
      shastaEarMesh.setMatrixAt(i,dummy.matrix);
    }
    shastaEarMesh.instanceMatrix.needsUpdate=true;
    shastaCylinderMesh.instanceMatrix.needsUpdate = true;
    shastaRockMesh.instanceMatrix.needsUpdate = true;
    const wagEnergy=discFetch.phase==="found"?.8:
      snowPose.wag>0?snowPose.wag:dogMoveBlend*.25;
    shastaTail.rotation.z=SHASTA_CHARACTER.tail.restAngleZ+
      Math.sin(elapsed*2.6)*.027+Math.sin(elapsed*8.3)*.09*wagEnergy;
    shastaTail.rotation.y=SHASTA_CHARACTER.tail.restAngleY+
      Math.sin(elapsed*(wagEnergy>1?10:4.3)+.4)*(.035+wagEnergy*.17);
    const inSnowPlay=shastaSnow.stage==="zoom"||
      shastaSnow.stage==="roll"||shastaSnow.stage==="shake";
    snowPuffs.visible=inSnowPlay;
    if(inSnowPlay){
      const puffCycle=(snowNow-shastaSnow.started)*3.1;
      for(let i=0;i<12;i++){
        const angle=i*2.399+puffCycle*.19;
        const r=.23+(i%4)*.22;
        const px=dog.x+Math.cos(angle)*r,pz=dog.z+Math.sin(angle)*r;
        const age=((puffCycle*.75+i*.381)%1+1)%1;
        dummy.position.set(px,terrainHeight(px,pz)+.08+age*.21,pz);
        dummy.rotation.set(0,angle,0);
        const size=(.045+age*.11)*(shastaSnow.stage==="zoom"?1:.65);
        dummy.scale.set(size,size*.5,size);
        dummy.updateMatrix();snowPuffs.setMatrixAt(i,dummy.matrix);
      }
      snowPuffs.instanceMatrix.needsUpdate=true;
    }
    // A large fallen-sequoia shell can visually fill the entire shore
    // viewport even while the player remains correctly on the beach.
    // Reframe only the presentation camera; leave sport collision untouched.
    const shoreCameraActive=aquatic==="land"&&state.activity!=="ski"&&
      !skateTunnelRide&&!skateLoopRide&&skimHeat.phase!=="riding"&&
      galleryPhase==="outside"&&discGolf.phase==="off"&&
      bigAir.phase==="idle"&&!jetSki&&
      Math.abs(player.x)<23&&player.z>northShoreZ(player.x)-10&&
      player.z<northShoreZ(player.x)+11;
    if(shoreCameraActive){
      const pose=resolveNorthShoreCamera(targetCamera,targetLook,
        (x,z)=>worldFloorHeight(x,z));
      if(pose.adjusted)
        targetCamera.set(pose.point.x,pose.point.y,pose.point.z);
      canvas.dataset.northShoreCameraAdjusted=String(pose.adjusted);
      canvas.dataset.northShoreCandidateClear=String(pose.clear);
    }else{
      canvas.dataset.northShoreCameraAdjusted="n/a";
      canvas.dataset.northShoreCandidateClear="n/a";
    }
    if(showingDiscGolfIntro || snapDiscCamera || snapSkiCamera){
      // A direct time-derived pose starts on the basket instead of slowly
      // drifting there from a camera that previously followed the player.
      camera.position.copy(targetCamera);
      look.copy(targetLook);
      snapDiscCamera=false;snapSkiCamera=false;
    }else{
      // Fast enough to keep the flying disc on screen, with smooth
      // cinematic blends instead of jumping between subjects.
      const cinematicRate=nativeScooter?scooterCamera.followRate:skateLoopRide||skateTunnelRide||skateRailGapRide?7.8:
        discGolf.phase!=="off"&&discFetch.phase==="flight"?8:
        discGolf.phase!=="off"&&discFetch.phase!=="idle"?5.2:3.6;
      camera.position.lerp(targetCamera, 1 - Math.exp(-dt * cinematicRate));
      look.lerp(targetLook, 1 - Math.exp(-dt * (cinematicRate+.4)));
    }
    // Even a clear target can pass through the giant log while the actual
    // camera is easing there. Reject that intermediate occluded shot.
    if(shoreCameraActive&&northShoreLogBlocksView(camera.position,look)){
      camera.position.copy(targetCamera);look.copy(targetLook);
    }
    if(forestArrivalFraming&&lastForestCameraSolve&&
      !cameraVisibility.clear(camera.position,lastForestCameraSolve.focus)){
      // The smooth orbit can pass THROUGH the trunk between two safe shots.
      // Cut directly to the safe composition before submitting this frame.
      camera.position.copy(lastForestCameraSolve.position);
      look.copy(lastForestCameraSolve.focus);
    }
    canvas.dataset.northShoreRenderedCameraClear=shoreCameraActive?
      String(!northShoreLogBlocksView(camera.position,look)):"n/a";
    if(aquatic==="dive"&&galleryPhase==="outside"){
      // A safe destination alone does not protect intermediate frames
      // from cutting through a headland or the shallow entry shelf.
      const floor=seaFloorHeight(camera.position.x,camera.position.z);
      if(!isWater(camera.position)||floor+1.05>SEA_SURFACE-.28){
        camera.position.copy(targetCamera);
        look.copy(targetLook);
      }else{
        camera.position.y=THREE.MathUtils.clamp(camera.position.y,floor+1.05,SEA_SURFACE-.28);
        look.y=Math.min(look.y,SEA_SURFACE-.3);
      }
    }
    // South snorkel lens must not interpolate above the water plane after
    // diving, nor slip below the sampled seabed. Other regions are untouched.
    if(aquatic==="dive"&&waterZone(player)==="south-channel"&&
       maxDiveDepth(player)>1.2&&galleryPhase==="outside"){
      const camFloor=seaFloorHeight(camera.position.x,camera.position.z);
      if(camFloor+1.05<=SEA_SURFACE-.65){
        camera.position.y=THREE.MathUtils.clamp(
          camera.position.y,camFloor+1.05,SEA_SURFACE-.65);
        look.y=Math.min(look.y,SEA_SURFACE-.55);
      }
    }
    if(skiCameraActive){
      // Clear the actual ski contact, not only a lagging look target.
      skiFootFocus.copy(explorer.position);skiFootFocus.y+=.12;
      constrainSkiCamera(skiFootFocus,camera.position,p=>worldFloorHeight(p.x,p.z));
      look.lerp(targetLook,1-Math.exp(-dt*12));
    }
    const bunkerCameraKey=bunker?bunker.id+":"+(bunker.phase==="inside"?"inside":"swing"):"";
    if(bunkerCameraKey!==lastBunkerCameraKey){
      camera.position.copy(targetCamera);look.copy(targetLook);
      lastBunkerCameraKey=bunkerCameraKey;
    }
    if(bunker?.phase==="inside"){
      const room=bunkerById(bunker.id)!,r=room.room,m=.32;
      const inTunnel=player.x<r.x0+.4;
      camera.position.x=THREE.MathUtils.clamp(camera.position.x,inTunnel?room.faceX+.5:r.x0+m,r.x1-m);
      camera.position.z=inTunnel&&camera.position.x<r.x0+m
        ?THREE.MathUtils.clamp(camera.position.z,room.tunnel.z0+m,room.tunnel.z1-m)
        :THREE.MathUtils.clamp(camera.position.z,r.z0+m,r.z1-m);
      camera.position.y=THREE.MathUtils.clamp(camera.position.y,r.floorY+1.0,
        (inTunnel&&camera.position.x<r.x0?room.tunnel.roofY:r.roofY)-.25);
    }
    if(galleryPhase!==lastGalleryCameraPhase){
      camera.position.copy(targetCamera);look.copy(targetLook);
      lastGalleryCameraPhase=galleryPhase;
    }
    // The *interpolated* lens can cross foliage even if both ends of
    // the blend are clear. Reject that intermediate pose and snap onto the
    // validated shot so a second throw is never framed from inside a leaf.
    if(lastDiscCameraSolve){
      if(!cameraVisibility.clear(camera.position,lastDiscCameraSolve.focus)){
        camera.position.copy(lastDiscCameraSolve.position);
        look.copy(targetLook);
      }
      canvas.dataset.discGolfRenderedCameraClear=String(
        sceneryCamera.field.clear(camera.position,lastDiscCameraSolve.focus));
      canvas.dataset.discGolfRenderedCameraDistance=
        camera.position.distanceTo(lastDiscCameraSolve.position).toFixed(2);
    }else canvas.dataset.discGolfRenderedCameraClear="true";
    if (
      (caveLayer === "arcade" && arcadeInside(player)) ||
      (caveLayer === "paper" && paperCaveInside(player))
    ) {
      const c=constrainMove(player,{x:camera.position.x,z:camera.position.z},caveSolids);
      const inArcade = caveLayer === "arcade" && arcadeInside(player);
      const centerX = inArcade ? 16 : -20;
      const z = THREE.MathUtils.clamp(c.z, inArcade ? -81.6 : PAPER_CAVE.backZ+.65, inArcade ? -63.7 : PAPER_CAVE.z-.3);
      const half = (inArcade ? caveHalfWidth(z) : paperCaveHalfWidth(z)) - .85;
      camera.position.x=THREE.MathUtils.clamp(c.x,centerX-half,centerX+half);camera.position.z=z;
      camera.position.y=THREE.MathUtils.clamp(camera.position.y,playerY+1.5,
        inArcade?playerY+3:playerY+1.85);
    }
    if(galleryPhase!=="outside"){
      const anchor=galleryPhase==="inside"&&galleryFocusIndex!==null
        ? galleryFocusedViewpoint(gallerySlots[galleryFocusIndex],camera.aspect)
        : player;
      const bounded=galleryPhase==="inside"
        ? galleryConstrainMove(anchor,{x:camera.position.x,z:camera.position.z})
        : {x:SHRINE_GALLERY.entrance.x+.48,z:SHRINE_GALLERY.entrance.z+.48};
      camera.position.x=bounded.x;camera.position.z=bounded.z;
      camera.position.y=THREE.MathUtils.clamp(camera.position.y,
        SHRINE_GALLERY.floorY+1.15,
        galleryPhase==="inside"?SHRINE_GALLERY.roofY-.45:
          SEA_SURFACE-maxDiveDepth(SHRINE_GALLERY.entrance)+1.15);
    }
    // The follow camera also lives in 3D water. Solve against the same
    // submerged rock silhouettes as the diver, or the lens can pass through
    // anemone-covered walls even when the swimmer's body is properly blocked.
    if(aquatic!=="land"&&reefCanyonNear(player)){
      const clearCamera=reefCanyonConstrainSwim(player,{
        x:camera.position.x,z:camera.position.z,
      },camera.position.y,true);
      camera.position.x=clearCamera.x;
      camera.position.z=clearCamera.z;
    }
    if(aquatic!=="land"&&waterZone(player)==="south-channel"){
      // Render-time camera clearance is as important as the swim collision:
      // a legal player can still be photographed through a basalt column.
      const safe=constrainSouthRockMove(player,
        {x:camera.position.x,z:camera.position.z},1.0);
      camera.position.x=safe.x;camera.position.z=safe.z;
      canvas.dataset.southCameraRockClearance=southRockClearance(safe).toFixed(3);
    }else canvas.dataset.southCameraRockClearance="";
    // Last-resort cutaway also covers an obstructed interpolated pose or
    // a lie surrounded by foliage where no unobstructed boom exists.
    const visibilityFocus=lastDiscCameraSolve?.focus??
      (forestArrivalFraming?lastForestCameraSolve?.focus:null);
    const cutawayCount=visibilityFocus?
      sceneryCamera.cutaway(camera.position,visibilityFocus):
      (sceneryCamera.restore(),0);
    canvas.dataset.discGolfCameraCutaways=String(lastDiscCameraSolve?cutawayCount:0);
    if(forestArrivalFraming&&lastForestCameraSolve){
      const blockers=sceneryCamera.field.blockingIndices(
        camera.position,lastForestCameraSolve.focus).length;
      canvas.dataset.forestRenderedCameraClear=String(blockers===0||cutawayCount>=blockers);
      canvas.dataset.forestCameraCutaways=String(cutawayCount);
    }else{
      canvas.dataset.forestRenderedCameraClear="n/a";
      canvas.dataset.forestCameraCutaways="0";
    }
    // A 47° outdoor lens crops the carved photo pediment at 2.45m. The
    // 74° inspection lens frames desktop art; an adaptive phone viewing
    // distance and 92° lens show the entire horizontal gilded border.
    // Walking retains the original 68° first-person museum framing.
    const museumFov=nativeScooter?47+scooterCamera.fovBoost:bunker?.phase==="inside"?64:galleryPhase==="inside"
      ? galleryFocusIndex===null?68:galleryFocusedFov(gallerySlots[galleryFocusIndex],camera.aspect)
      : caveLayer==="paper"&&paperCaveInside(player)?62:47;
    // Cinematic focus should ease the lens change instead of popping the
    // entire 74°/92° portrait-mobile composition in one render frame.
    if(camera.fov!==museumFov){
      const response=1-Math.exp(-Math.max(0,Math.min(rawDelta,.25))*18);
      camera.fov+= (museumFov-camera.fov)*response;
      if(Math.abs(camera.fov-museumFov)<.07)camera.fov=museumFov;
      camera.updateProjectionMatrix();
    }
    canvas.dataset.hiddenGalleryFov=camera.fov.toFixed(1);
    const targetGalleryExposure=galleryPhase==="inside"?1.10:1.05;
    renderer.toneMappingExposure+=
      (targetGalleryExposure-renderer.toneMappingExposure)*
      (1-Math.exp(-Math.max(0,Math.min(rawDelta,.15))*4));
    if(aquatic==="dive"&&waterZone(player)==="south-channel"){
      // Exact-frame camera proof, not a target/desired pose; useful for
      // verifying the diver remains visible and avoiding first-person clipping.
      canvas.dataset.southCameraActualDistance=Math.hypot(
        camera.position.x-player.x,camera.position.z-player.z).toFixed(3);
      canvas.dataset.southCameraPos=[camera.position.x,camera.position.y,camera.position.z].map(v=>v.toFixed(2)).join(",");
      canvas.dataset.southPlayerY=playerY.toFixed(2);
      canvas.dataset.southCameraFocus=[look.x,look.y,look.z].map(v=>v.toFixed(2)).join(",");
    }else canvas.dataset.southCameraActualDistance="";
    // Look at the actual bike rider rather than only the raised camera aim.
    // A clear camera *position* can still see nothing but steep foreground snow.
    const bikeViewActive=state.activity==="bike"&&aquatic==="land"&&
      caveLayer==="surface"&&galleryPhase==="outside"&&discGolf.phase==="off"&&
      bigAir.phase==="idle"&&!jetSki;
    // The classic camera can clear the ground yet lose the skier behind
    // the crest. Check the final interpolated shot against the ride surface.
    const ridgeView=state.entered&&aquatic==="land"&&caveLayer==="surface"&&
      galleryPhase==="outside"&&discGolf.phase==="off"&&bigAir.phase==="idle"&&
      !jetSki&&!nativeScooter&&!skiCameraActive&&skimHeat.phase==="off"&&
      (state.activity==="ski"||(player.z< -19&&playerY>6&&
        (state.activity==="run"||state.activity==="skate")));
    if(ridgeView){
      skiFootFocus.set(player.x,playerY+.68,player.z);
      const sight=resolveBikeTerrainSightline(camera.position,skiFootFocus,rideTerrainHeight);
      if(sight.adjusted&&sight.clear)camera.position.set(sight.point.x,sight.point.y,sight.point.z);
      skiFocus.set(player.x,playerY+1.1,player.z);
      look.lerp(skiFocus,1-Math.exp(-dt*12));
      camera.lookAt(look);
      camera.updateMatrixWorld();
      skiProbe.copy(skiFocus).project(camera);
      if(Math.abs(skiProbe.x)>.56||Math.abs(skiProbe.y)>.52||Math.abs(skiProbe.z)>1)
        look.copy(skiFocus);
      canvas.dataset.ridgeSightlineClear=String(sight.clear);
    }else canvas.dataset.ridgeSightlineClear="n/a";
    if(bikeViewActive){
      bikeCameraFocus.set(player.x,playerY+1.25,player.z);
      const shot=resolveBikeTerrainSightline(camera.position,bikeCameraFocus,rideTerrainHeight);
      if(shot.adjusted&&shot.clear)
        camera.position.set(shot.point.x,shot.point.y,shot.point.z);
      look.lerp(bikeCameraFocus,1-Math.exp(-Math.min(dt,.1)*9));
      camera.lookAt(look);camera.updateMatrixWorld();
      bikeScreenProbe.copy(bikeCameraFocus).project(camera);
      const framed=()=>Number.isFinite(bikeScreenProbe.x)&&
        Number.isFinite(bikeScreenProbe.y)&&bikeScreenProbe.z>=-1&&
        bikeScreenProbe.z<=1&&Math.abs(bikeScreenProbe.x)<.68&&
        Math.abs(bikeScreenProbe.y)<.62;
      if(!framed()){
        look.copy(bikeCameraFocus);camera.lookAt(look);camera.updateMatrixWorld();
        bikeScreenProbe.copy(bikeCameraFocus).project(camera);
      }
      canvas.dataset.bikePlayerFramed=String(framed());
      canvas.dataset.bikePlayerScreen=[bikeScreenProbe.x,bikeScreenProbe.y,bikeScreenProbe.z]
        .map(v=>v.toFixed(3)).join(",");
      canvas.dataset.bikeCameraSightlineClear=String(shot.clear);
      canvas.dataset.bikeCameraClearanceLift=shot.lift.toFixed(2);
      canvas.dataset.bikeCameraBoomRatio=shot.boomRatio.toFixed(3);
    }else{
      camera.lookAt(look);
      canvas.dataset.bikePlayerFramed="n/a";
      canvas.dataset.bikePlayerScreen="";
      canvas.dataset.bikeCameraSightlineClear="n/a";
      canvas.dataset.bikeCameraClearanceLift="0";
      canvas.dataset.bikeCameraBoomRatio="1";
    }
    if(forestArrivalFraming&&lastForestCameraSolve){
      camera.updateMatrixWorld();
      const focusOnScreen=lastForestCameraSolve.focus.clone().project(camera);
      canvas.dataset.forestPlayerFramed=String(
        Number.isFinite(focusOnScreen.x)&&Number.isFinite(focusOnScreen.y)&&
        Math.abs(focusOnScreen.x)<.72&&Math.abs(focusOnScreen.y)<.72&&
        focusOnScreen.z>=-1&&focusOnScreen.z<=1);
      canvas.dataset.forestPlayerScreen=
        [focusOnScreen.x,focusOnScreen.y,focusOnScreen.z].map(v=>v.toFixed(3)).join(",");
    }else{
      canvas.dataset.forestPlayerFramed="n/a";
      canvas.dataset.forestPlayerScreen="";
    }
    if(skiCameraActive){
      camera.updateMatrixWorld();skiProbe.copy(skiFocus).project(camera);
      if(Math.abs(skiProbe.x)>.65||Math.abs(skiProbe.y)>.65){
        look.copy(targetLook);camera.lookAt(look);camera.updateMatrixWorld();
        skiProbe.copy(skiFocus).project(camera);
      }
      canvas.dataset.skiPlayerScreen=[skiProbe.x,skiProbe.y,skiProbe.z].map(v=>v.toFixed(3)).join(",");
    }else canvas.dataset.skiPlayerScreen="";
    if(lastDiscCameraSolve){
      camera.updateMatrixWorld();
      let projected=lastDiscCameraSolve.focus.clone().project(camera);
      const playerOnScreen=(p:THREE.Vector3)=>Math.abs(p.x)<.78&&
        Math.abs(p.y)<.76&&p.z>-1&&p.z<1;
      if(!playerOnScreen(projected)){
        // A clear camera is still unplayable if basket-biased framing puts
        // the release point offscreen. Preserve the safe camera position,
        // but reacquire the thrower before they can aim their next shot.
        look.copy(lastDiscCameraSolve.focus);
        camera.lookAt(look);
        camera.updateMatrixWorld();
        projected=lastDiscCameraSolve.focus.clone().project(camera);
      }
      canvas.dataset.discGolfPlayerFramed=String(playerOnScreen(projected));
      // Report the actual rendered-scenery visibility after local cutaways.
      // Do not overwrite the diagnostic with an unconditional success.
      const obstructing=sceneryCamera.field.blockingIndices(
        camera.position,lastDiscCameraSolve.focus).length;
      canvas.dataset.discGolfRenderedCameraClear=String(
        obstructing===0||cutawayCount>=obstructing);
    }
    // Projection diagnostics are read-only: the raycast still decides whether
    // a real click has struck an unoccluded target in the current camera.
    if(state.entered&&aquatic==="land"&&isBoostActivity(state.activity)&&
      !jetSki&&!jetChoosing&&discGolf.phase==="off"&&bigAir.phase!=="flying"){
      camera.updateMatrixWorld();
      const aimed=rideVisual.visibleAimTarget(state.activity,player,
        travel.speed,elapsed,rideBoost,camera,ground);
      canvas.dataset.rideBoostAim=aimed?
        [aimed.x.toFixed(3),aimed.y.toFixed(3),aimed.id].join(","):"";
    }else canvas.dataset.rideBoostAim="";
    canvas.dataset.skiCameraActive=String(skiCameraActive);
    canvas.dataset.skiCameraPosition=camera.position.toArray().map(v=>v.toFixed(3)).join(",");
    canvas.dataset.skiCameraLook=look.toArray().map(v=>v.toFixed(3)).join(",");
    canvas.dataset.cameraTargetError=camera.position.distanceTo(targetCamera).toFixed(2);

    // Underwater atmosphere and biome work are keyed by the water zone. The cold
    // kelp shelf and warm lagoon never render/animate together.
    phaseEnd("dogCamera");
    const underwater = aquatic === "dive";
    const currentWaterZone = waterZone(player);
    reefRoot.visible = aquatic !== "land" && currentWaterZone === "kelp"
      && galleryPhase==="outside";
    tropicalReefRoot.visible = aquatic !== "land" && currentWaterZone === "lagoon"
      && galleryPhase==="outside";
    southPassageRoot.visible=aquatic!=="land"&&currentWaterZone==="south-channel"
      && galleryPhase==="outside";
    bubbles.visible = aquatic !== "land" && galleryPhase==="outside";
    // Shasta has no offshore swim animation. Keep him off the water plane
    // in South Shore; other land/coastal presence behavior is unchanged.
    const dogCanAttend=!underwater&&currentWaterZone!=="south-channel";
    shasta.visible=dogCanAttend;
    dogContactVisible=dogCanAttend;
    const underwaterColor =
      currentWaterZone === "south-channel" ? "#145c7a" :
      currentWaterZone === "lagoon" ? "#167f91" : "#0b6170";
    const underwaterFog =
      currentWaterZone === "south-channel" ? "#266989" :
      currentWaterZone === "lagoon" ? "#2f8f91" : "#196b72";
    if (scene.background instanceof THREE.Color)
      scene.background.set(galleryPhase!=="outside" ? "#272c29" :
        underwater ? underwaterColor : "#67b7ef");
    if (scene.fog instanceof THREE.Fog) {
      if(galleryPhase!=="outside")scene.fog.color.set("#444037");
      else if (underwater) scene.fog.color.set(underwaterFog);
      scene.fog.near = galleryPhase!=="outside" ? 12 : underwater ? 7 : 85;
      scene.fog.far = galleryPhase!=="outside" ? 55 :
        underwater ? (currentWaterZone === "lagoon" ? 70 : 58) : 270;
    }

    // Ski-mode snowfall follows the player anywhere in the world.
    snowfall.visible = state.activity === "ski" && aquatic !== "dive";
    canvas.dataset.snowing = String(snowfall.visible);
    canvas.dataset.reef = String(reefRoot.visible || tropicalReefRoot.visible || southPassageRoot.visible);
    canvas.dataset.southPassage=String(southPassageRoot.visible);
    canvas.dataset.southPassageSwimmable=String(currentWaterZone==="south-channel"&&aquatic!=="land");
    canvas.dataset.reefZone = currentWaterZone ?? "";
    if (snowfall.visible) {
      snowfall.position.set(player.x, playerY - 4, player.z);
      const snowAttribute = snowGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < snowAttribute.count; i++) {
        let y = snowAttribute.getY(i) - dt * (3.8 + (i % 7) * 0.42);
        if (y < 0) y += 25;
        snowAttribute.setY(i, y);
      }
      snowAttribute.needsUpdate = true;
    }

    coastalRayVisual.update(coastalRayMotion.matches?0:elapsed,galleryPhase!=="inside"&&caveLayer==="surface");
    canvas.dataset.coastalRayCount=String(coastalRayVisual.count);
    canvas.dataset.coastalRayBatches=String(coastalRayVisual.draws);
    // Reef animals move on simple deterministic paths so the coast feels alive.
    // Skip all aquatic animation work while the reef group is hidden on land.
    if (reefRoot.visible) {
      reefSwimmers.forEach((swimmer, i) => {
        const a = elapsed * swimmer.speed + swimmer.phase;
        swimmer.object.position.set(
          -51 + Math.cos(a) * swimmer.radius * 0.72,
          swimmer.baseY + Math.sin(a * 1.8 + i) * 0.55,
          10 + Math.sin(a) * swimmer.radius * 0.58,
        );
        swimmer.object.rotation.y = -a + Math.PI / 2;
      });
      sharks.forEach((shark, i) => {
        const a = elapsed * (0.1 + i * 0.018) + i * 2.2;
        const centerX = i === 0 ? -49 : -57;
        const radiusX = i === 0 ? 8.5 : 11.5;
        const radiusZ = i === 0 ? 11 : 17;
        shark.position.set(
          centerX + Math.cos(a) * radiusX,
          -4.2 - i * 1.1,
          10 + Math.sin(a) * radiusZ,
        );
        shark.rotation.y = -a + Math.PI / 2;
        shark.rotation.z = Math.sin(a * 2) * 0.04;
      });
      rays.forEach((rayGroup, i) => {
        const a = elapsed * (0.08 + i * 0.012) + i * 1.7;
        const centerX = i === 0 ? -47 : -55;
        const radiusX = i === 0 ? 6 : 9;
        const radiusZ = i === 0 ? 8 : 12;
        rayGroup.position.set(
          centerX + Math.cos(a) * radiusX,
          -5.1 - i * 0.6 + Math.sin(a * 2) * 0.35,
          11 + Math.sin(a) * radiusZ,
        );
        rayGroup.rotation.y = -a + Math.PI / 2;
        rayGroup.rotation.z = Math.sin(elapsed * 1.7 + i) * 0.09;
      });
      octopuses.forEach((o, i) => {
        o.rotation.y = Math.sin(elapsed * 0.42 + i) * 0.28;
        o.position.y += Math.sin(elapsed * 0.9 + i) * 0.0008;
      });
      eels.forEach((eel, i) => {
        eel.rotation.y = Math.sin(elapsed * 1.25 + i * 1.8) * 0.28;
        eel.rotation.x = Math.sin(elapsed * 0.8 + i) * 0.05;
      });
      jellies.forEach((jelly, i) => {
        const a = i * 1.9;
        jelly.position.set(
          -45 - (i % 3) * 4 + Math.sin(elapsed * 0.19 + a) * 2,
          -3.2 - (i % 2) * 2 + Math.sin(elapsed * 0.65 + a) * 0.75,
          5 + i * 6,
        );
        jelly.scale.y = 0.92 + Math.sin(elapsed * 1.8 + i) * 0.08;
      });

      reefMotes.rotation.y = Math.sin(elapsed * 0.08) * 0.018;
      reefMotes.position.y = Math.sin(elapsed * 0.22) * 0.05;
    }

    if (tropicalReefRoot.visible) {
      tropicalFishStates.forEach((fish, i) => {
        const a = elapsed * fish.speed + fish.phase;
        const x = fish.centerX + Math.cos(a) * fish.radiusX;
        const z = fish.centerZ + Math.sin(a) * fish.radiusZ;
        const y = fish.baseY + Math.sin(a * 1.7 + i * 0.4) * 0.34;
        const tx = -Math.sin(a) * fish.radiusX;
        const tz = Math.cos(a) * fish.radiusZ;
        const yawFish = Math.atan2(tx, tz);
        const forwardX = Math.sin(yawFish);
        const forwardZ = Math.cos(yawFish);
        const rightX = Math.cos(yawFish);
        const rightZ = -Math.sin(yawFish);
        const bodyRoll = Math.sin(a * 2 + i) * 0.035;

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, yawFish, bodyRoll);
        dummy.scale.set(
          fish.size * fish.bodyX,
          fish.size * fish.bodyY,
          fish.size * fish.bodyZ,
        );
        dummy.updateMatrix();
        tropicalFishBodies.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          x - forwardX * fish.size * fish.bodyZ * 0.9,
          y,
          z - forwardZ * fish.size * fish.bodyZ * 0.9,
        );
        dummy.rotation.set(0, yawFish, 0);
        dummy.scale.set(
          fish.size,
          fish.size * fish.bodyY * 1.5,
          fish.size * 0.45,
        );
        dummy.updateMatrix();
        tropicalFishTails.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          x - forwardX * fish.size * 0.05,
          y + fish.size * fish.bodyY * 0.82,
          z - forwardZ * fish.size * 0.05,
        );
        dummy.rotation.set(0, yawFish, bodyRoll * 0.6);
        dummy.scale.set(
          fish.size,
          fish.size * fish.bodyY * 0.9,
          fish.size * 0.45,
        );
        dummy.updateMatrix();
        tropicalFishDorsals.setMatrixAt(i, dummy.matrix);

        for (const side of [-1, 1] as const) {
          const pectoralIndex = i * 2 + (side === -1 ? 0 : 1);
          dummy.position.set(
            x +
              rightX * side * fish.size * fish.bodyX * 0.82 -
              forwardX * fish.size * 0.02,
            y - fish.size * fish.bodyY * 0.05,
            z +
              rightZ * side * fish.size * fish.bodyX * 0.82 -
              forwardZ * fish.size * 0.02,
          );
          dummy.rotation.set(
            0,
            yawFish,
            -side * (0.82 + Math.sin(a * 2.1 + side) * 0.08),
          );
          dummy.scale.set(
            fish.size,
            fish.size * fish.bodyX * 0.62,
            fish.size * 0.28,
          );
          dummy.updateMatrix();
          tropicalFishPectorals.setMatrixAt(pectoralIndex, dummy.matrix);
        }

        for (const side of [-1, 1]) {
          const eyeIndex = i * 2 + (side === -1 ? 0 : 1);
          dummy.position.set(
            x +
              forwardX * fish.size * fish.bodyZ * 0.58 +
              rightX * side * fish.size * fish.bodyX * 0.72,
            y + fish.size * fish.bodyY * 0.16,
            z +
              forwardZ * fish.size * fish.bodyZ * 0.58 +
              rightZ * side * fish.size * fish.bodyX * 0.72,
          );
          dummy.rotation.set(0, yawFish, 0);
          dummy.scale.set(
            fish.size * 0.045,
            fish.size * 0.045,
            fish.size * 0.03,
          );
          dummy.updateMatrix();
          tropicalFishEyes.setMatrixAt(eyeIndex, dummy.matrix);
        }
      });
      tropicalFishBodies.instanceMatrix.needsUpdate = true;
      tropicalFishTails.instanceMatrix.needsUpdate = true;
      tropicalFishDorsals.instanceMatrix.needsUpdate = true;
      tropicalFishPectorals.instanceMatrix.needsUpdate = true;
      tropicalFishEyes.instanceMatrix.needsUpdate = true;

      tropicalRays.forEach((rayState, i) => {
        const a = elapsed * rayState.speed + rayState.phase;
        const centerZ = 9 + (i - 1) * 5;
        const centerX = eastCoastlineX(centerZ) + 11 + i * 1.6;
        rayState.object.position.set(
          centerX + Math.cos(a) * rayState.radiusX,
          rayState.baseY + Math.sin(a * 1.6 + i) * 0.4,
          centerZ + Math.sin(a) * rayState.radiusZ,
        );
        rayState.object.rotation.y = -a + Math.PI / 2;
        rayState.object.rotation.z = Math.sin(elapsed * 1.5 + i) * 0.08;
      });

      tropicalSharks.forEach((shark, i) => {
        const a = elapsed * (0.075 + i * 0.012) + i * 2.0;
        const centerZ = -3 + i * 12;
        const centerX = eastCoastlineX(centerZ) + 12 + i * 1.4;
        shark.position.set(
          centerX + Math.cos(a) * (7.5 + i * 2),
          -3.8 - i * 0.65,
          centerZ + Math.sin(a) * (10 + i * 2.2),
        );
        shark.rotation.y = -a + Math.PI / 2;
        shark.rotation.z = Math.sin(a * 2) * 0.035;
      });
      tropicalMotes.rotation.y = Math.sin(elapsed * 0.07) * 0.015;
      tropicalMotes.position.y = Math.sin(elapsed * 0.2) * 0.045;
    }

    if (bubbles.visible) {
      const bubbleAttribute = bubbleGeo.attributes.position;
      for (let i = 0; i < bubbleAttribute.count; i++) {
        const rise = (elapsed * 0.72 + bubblePhase[i]) % 2.8;
        bubbleAttribute.setXYZ(
          i,
          player.x + bubbleOffset[i].x,
          playerY + 1.15 + rise,
          player.z + bubbleOffset[i].z,
        );
      }
      bubbleAttribute.needsUpdate = true;
    }

    // Detail culling: distant grass and synaptic particles need no GPU work.
    grassMesh.visible = camera.position.y < 45 && aquatic === "land";
    const mysticNearby=state.entered&&
      mysticGroveDistance(player)<MYSTIC_GROVE.revealRadius;
    fireflies.visible=mysticNearby;
    fireflies.position.y=Math.sin(elapsed*.4)*.12;
    // Electricity is visual-only. Run on the real animation timestamp,
    // not the .05 s capped physics delta, so it flows even at low FPS.
    mysticElectricity.update(now*.001,mysticNearby,mysticReducedMotion);
    // Observable state is updated only when the signal advances one tree.
    const pulseLink=mysticElectricity.activeLink;
    if(pulseLink!==lastMysticPulseLink){
      canvas.dataset.mysticPulseLink=String(pulseLink);
      lastMysticPulseLink=pulseLink;
    }
    neuralMat.emissiveIntensity=.4+Math.sin(elapsed*.65)*.18;
    particleMat.opacity=.48+Math.sin(elapsed)*.17;
    canvas.dataset.mysticElectricActive=String(mysticNearby);
    tides.position.x = Math.sin(elapsed * 0.2) * 0.5;
    // Animated surf is confined to the north beach. Every other biome should
    // avoid the dynamic vertex writes and normal recomputation entirely.
    // Rendering resumes from the current shared surf clock on return.
    const surfVisible=aquatic!=="dive"&&Math.abs(player.x)<38&&player.z>northShoreZ(player.x)-18;
    skimSurf.update(surfClock,surfVisible);
    waterMaterial.opacity=oceanOpacity(underwater,aquatic==="surface",surfVisible);
    // Publish this rendered frame, including the first frame after fast travel.
    canvas.dataset.skimWaterOpacity=waterMaterial.opacity.toFixed(3);
    canvas.dataset.skimSurfVisible=String(surfVisible);
    shoreFoam.position.x = Math.sin(elapsed * 0.7) * 0.11;
    shoreFoam.position.y = Math.sin(elapsed * 1.25) * 0.018;
    shoreFoamMat.opacity = 0.52 + Math.sin(elapsed * 0.9) * 0.08;
    fallingWater.position.y = -(elapsed * 3.5 % 0.4);
    splash.scale.setScalar(1 + Math.sin(elapsed * 2) * 0.05);
    waterRibbonMat.opacity = .66 + Math.sin(elapsed * 3) * .025;
    waterfall.visible = true;
    if (reefRoot.visible || tropicalReefRoot.visible) {
      const rp=rayGeo.attributes.position;
      for(let i=0;i<rp.count;i++)rp.setZ(i,rayOriginal[i*3+2]+Math.sin(elapsed*1.6+Math.abs(rayOriginal[i*3])*1.2)*.09*Math.abs(rayOriginal[i*3]));
      rp.needsUpdate=true;
      rayGeo.computeVertexNormals();
    }
    reefGarden.update(elapsed);
    const reducedFlightMotion=coastalRayMotion.matches;
    marineSchools.update(elapsed,reducedFlightMotion);
    rayPassage.update(elapsed,reducedFlightMotion,{x:player.x,y:playerY,z:player.z});
    southChannelLife.update(elapsed,reducedFlightMotion);
    southEcology.update(elapsed,{x:player.x,z:player.z},reducedFlightMotion);
    discGolfObjects.update(discGolf);
    // Bound prediction to ~2 Hz while a disc is being aimed. The preview
    // runs the same solver as the throw, but intentionally assumes a
    // centered release; actual late/early timing changes its trajectory.
    if(state.discGolfPreview!==lastDiscPreview ||
      discGolf.phase!==lastDiscPreviewPhase ||
      discGolf.clock-lastPreviewTick>.6){
      discGolfObjects.updatePreview(discGolf,state.discGolfPreview,obstacles);
      lastDiscPreview=state.discGolfPreview;
      lastDiscPreviewPhase=discGolf.phase;
      lastPreviewTick=discGolf.clock;
    }
    flyingBirds.update(bigAir,elapsed,reducedFlightMotion);
    canvas.dataset.bigAirBirdsFollowing=String(flyingBirds.active);
    habitats.update(player,elapsed);
    visitors.update(player,dt,state.entered && state.activity==="run" && caveLayer==="surface" &&
      galleryPhase==="outside" && !bunker && !jetSki && !jetChoosing && !nativeScooter &&
      discGolf.phase==="off" && skimHeat.phase==="off" && bigAir.phase==="idle" &&
      !climb && !grind && aquatic!=="surface", aquatic==="dive", lensActive, reducedFlightMotion);
    if(renderAudit)canvas.dataset.fieldVisitor=visitors.captureTargets[0]?.animalId??"";
    alpineWildlife.update(player,aquatic==="land"&&caveLayer==="surface"&&galleryPhase==="outside",elapsed,reducedFlightMotion);
    shoreLife.update(elapsed,player);
    canvas.dataset.shoreLifeVisible=String(shoreLife.visible);
    canvas.dataset.shoreFish=String(shoreLife.visible?shoreLife.counts.baitfish:0);
    canvas.dataset.shoreRays=String(shoreLife.visible?shoreLife.counts.stingray:0);
    skimWake.update(player,travel.heading,skimHeat.speed,surfClock,
      skimHeat.phase==="riding"&&skimHeat.air<.06,
      p=>skimWaterHeight(p,surfClock,SEA_SURFACE));
    if(aquatic === "land" && scene.fog instanceof THREE.Fog) {
      const w = biomeAt({x:camera.position.x,z:camera.position.z}).weights;
      const fogTarget = new THREE.Color("#c4d9df").lerp(new THREE.Color("#d7c7ae"),w.desert).lerp(new THREE.Color("#a8c4af"),w.rainforest+w.redwood*.35);
      scene.fog.color.lerp(fogTarget,1-Math.exp(-Math.min(rawDelta,.1)*2));
    }
    canvas.dataset.biome = biomeAt(player).primary;
    // The water-mode transition already changes atmosphere; cull upland
    // meshes for every dive depth so shallow lagoon and deep kelp share
    // the same draw-call budget without an additional mid-dive pop.
    const hideUpland=underwater;
    if (hideUpland) camera.layers.disable(uplandLayer);
    else camera.layers.enable(uplandLayer);
    canvas.dataset.dryCliffCulled = String(hideUpland ? dryCliffDecor.length : 0);
    for(const decoration of submergedSurfaceDecor)
      decoration.visible=!hideUpland;
    canvas.dataset.underwaterDecorCulled=String(
      hideUpland?submergedSurfaceDecor.length:0);
    hiddenShrineGallery.exterior.visible=aquatic!=="land" &&
      distance(player,SHRINE_GALLERY.entrance)<27;
    const focusedPhotoId=galleryFocusIndex===null?null:gallerySlots[galleryFocusIndex].id;
    // The descent is explicit entry intent: use the otherwise idle travel time
    // to request the first room's native images under the existing decoder cap.
    if(galleryPhase==="descending")hiddenShrineGallery.updateNearPhotos(SHRINE_GALLERY.entrance);
    if(galleryPhase==="inside"){
      const ahead=hiddenShrineGallery.predictivePreparation&&focusedPhotoId===null?galleryPreparationPoint(player,travel.heading,travel.speed,galleryConstrainMove):null;
      hiddenShrineGallery.updateNearPhotos(player,focusedPhotoId,ahead);
    }
    canvas.dataset.hiddenGalleryHD=String(hiddenShrineGallery.highResolutionPhotos());
    // Match the browser-facing data-hidden-gallery-hd attribute while also
    // keeping the older uppercase-acronym dataset property compatible.
    canvas.dataset.hiddenGalleryHd=canvas.dataset.hiddenGalleryHD;
    canvas.dataset.hiddenGalleryFocusedHd=String(focusedPhotoId!==null&&
      hiddenShrineGallery.highResolutionHasPhoto(focusedPhotoId));
    hiddenShrineGallery.updatePhotoTransitions(rawDelta);
    canvas.dataset.hiddenGalleryHdFade=hiddenShrineGallery.transitionOpacity(focusedPhotoId).toFixed(2);
    hiddenShrineGallery.interior.visible=galleryPhase!=="outside";
    applyLensView();
    jetskiVisual.updateParked(camera.position);
    const cliffDetails = cliffBunkers.updateDetail(camera.position);
    if (renderAudit) canvas.dataset.cliffDetails = String(cliffDetails);
    placeContactShadow(1, dog.x, shastaSupport(dog) + 0.04, dog.z, 0.5, 0.85, dogContactVisible);
    contactShadows.instanceMatrix.needsUpdate = true;
    phaseEnd("environment");
    if(renderAudit)renderSubmissions.clear();
    renderer.render(scene, camera);
    phaseEnd("renderSubmit");
    if(renderAudit){
      canvas.dataset.renderAuditFrame=String(++renderAuditFrame);
      canvas.dataset.renderAuditCalls=String(renderer.info.render.calls);
      canvas.dataset.renderAuditGroups=JSON.stringify([...renderSubmissions.entries()].sort((a,b)=>b[1]-a[1]).slice(0,20));
    }
    // This per-mode diagnostic is sampled from the *current underwater
    // render*, not a stale land-mode FPS window.
    if(underwater){
      canvas.dataset.underwaterDrawCalls=String(renderer.info.render.calls);
    }else if(canvas.dataset.underwaterDrawCalls){
      canvas.dataset.underwaterDrawCalls="";
    }
    const metrics = frameSampler.add(rawDelta);
    if (metrics) {
      const { fps } = metrics;
      if(perfAudit){canvas.dataset.worldPhaseTiming=JSON.stringify(phaseSampler.report());canvas.dataset.worldWildlifePoses=String(wildlifePoses);canvas.dataset.worldWildlifeSkipped=String(wildlifeSkipped);wildlifePoses=0;wildlifeSkipped=0;}
      canvas.dataset.frameP50 = metrics.p50.toFixed(2);
      canvas.dataset.frameP95 = metrics.p95.toFixed(2);
      canvas.dataset.sampleFrames = String(metrics.frames);
      canvas.dataset.fps = fps.toFixed(0);
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      if(perfAudit){
        canvas.dataset.worldResourceCounts=JSON.stringify({
          geometries:renderer.info.memory.geometries,
          textures:renderer.info.memory.textures,
          programs:renderer.info.programs?.length??0,
          scooterRig:scooterRigPool.stats,
        });
      }
      let visibleRenderables = 0;
      scene.traverseVisible((object) => {
        if (object instanceof THREE.Mesh ||
            object instanceof THREE.InstancedMesh ||
            object instanceof THREE.Points)
          visibleRenderables++;
      });
      canvas.dataset.visibleRenderables = String(visibleRenderables);
      canvas.dataset.player = `${player.x.toFixed(1)},${player.z.toFixed(1)}`;
      const nextDpr = quality.update(fps, dpr,dprCeiling,metrics.p95);
      if (nextDpr !== dpr) {
        dpr = nextDpr;
        renderer.setPixelRatio(dpr);
      }
      // DPR reduction is the first quality lever. If sustained load has already
      // pushed us to the floor, stop paying for the full shadow pass too.
      const shouldUseShadows = dpr > 0.75 || fps >= 24;
      if (adaptiveShadows !== shouldUseShadows) {
        adaptiveShadows = shouldUseShadows;
        renderer.shadowMap.enabled = adaptiveShadows;
        sun.castShadow = adaptiveShadows;
        if (adaptiveShadows) renderer.shadowMap.needsUpdate = true;
      }
      canvas.dataset.shadows = adaptiveShadows ? "on" : "off";
      canvas.dataset.dpr = dpr.toFixed(2);
    }
    raf = requestAnimationFrame(frame);
  }
  // Scenery is static; avoid redrawing its shadow map every animation frame.
  explorer.traverse((o) => {
    o.castShadow = false;
  });
  shasta.traverse((o) => {
    o.castShadow = false;
  });
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const lensListeners=new Set<(status:{ok:true}|{ok:false;code:'unavailable'|'context-lost'})=>void>();
  let lensActive = false;
  let lensPitch = 0;
  let lensSnapshot: { yaw:number; pitch:number; zoom:number; position:THREE.Vector3; quaternion:THREE.Quaternion; look:THREE.Vector3; player:Point; playerY:number; explorerVisible:boolean } | null = null;
  function applyLensView() {
    if (!lensActive) return;
    camera.position.set(player.x, aquatic === "land" ? playerY+1.55 : aquatic === "dive" ? Math.min(SEA_SURFACE-.15,playerY+.25) : SEA_SURFACE+.2, player.z);
    camera.lookAt(player.x-Math.sin(yaw)*Math.cos(lensPitch), camera.position.y+Math.sin(lensPitch), player.z-Math.cos(yaw)*Math.cos(lensPitch));
    camera.updateMatrixWorld(true);
    explorer.visible=false;
    if(renderAudit) {
      canvas.dataset.lensYaw=String(yaw); canvas.dataset.lensPitch=String(lensPitch);
      canvas.dataset.lensPosition=camera.position.toArray().join(",");
    }
  }
  const captureBridge = createWildLensCapture({ renderer, scene, camera,
    get targets() {
      return [...alpineWildlife.captureTargets, ...southEcology.captureTargets, ...rayPassage.captureTargets,
        ...habitats.captureTargets, ...visitors.captureTargets];
    }, catalog: WILDLENS_CAPTURE_CATALOG,
    eligible: () => !disposed && !document.hidden && state.entered && !state.paused &&
      state.activity === "run" && caveLayer === "surface" && !bunker &&
      galleryPhase === "outside" && !nativeScooter && !jetSki && !jetChoosing &&
      discGolf.phase === "off" && skimHeat.phase === "off" && !climb && !grind && airHeight < .04,
    region: () => waterZone(player)==="south-channel" ? "south-shore" : nearestRegion(player),
  });
  function restoreLens() {
    captureBridge.invalidate();
    if (!lensActive || !lensSnapshot) return;
    lensActive=false;
    yaw=lensSnapshot.yaw; pitch=lensSnapshot.pitch; zoom=lensSnapshot.zoom;
    const displacement=new THREE.Vector3(player.x-lensSnapshot.player.x,playerY-lensSnapshot.playerY,player.z-lensSnapshot.player.z);
    camera.position.copy(lensSnapshot.position).add(displacement);
    camera.quaternion.copy(lensSnapshot.quaternion); look.copy(lensSnapshot.look).add(displacement);
    explorer.visible=lensSnapshot.explorerVisible;
    keys.clear(); mobileJoysticks.clear(); drag=null; destination=null;
    lensSnapshot=null; canvas.dataset.wildlensActive="false";
    for(const listener of lensListeners)listener({ok:false,code:'unavailable'});
    if(!disposed&&!renderer.getContext().isContextLost())renderer.render(scene,camera);
  }
  const wildLens: typeof captureBridge = {
    ...captureBridge,
    enter() {
      const result=captureBridge.enter();
      if (!result.ok || lensActive) return result;
      lensSnapshot={yaw,pitch,zoom,position:camera.position.clone(),quaternion:camera.quaternion.clone(),look:look.clone(),player:{...player},playerY,explorerVisible:explorer.visible};
      keys.clear(); mobileJoysticks.clear(); drag=null; destination=null;
      lensPitch=0; lensActive=true; canvas.dataset.wildlensActive="true";
      applyLensView(); renderer.render(scene,camera);
      return result;
    },
    aim(dx,dy) {
      if (!lensActive || !Number.isFinite(dx) || !Number.isFinite(dy)) return;
      yaw-=Math.max(-200,Math.min(200,dx))*.003/camera.zoom;
      lensPitch=THREE.MathUtils.clamp(lensPitch-Math.max(-200,Math.min(200,dy))*.003/camera.zoom,-1.35,1.35);
      applyLensView();
    },
    move(key,held) { if (lensActive && ["w","a","s","d"].includes(key)) { if(held)keys.add(key); else keys.delete(key); } },
    clearInput() { keys.clear(); mobileJoysticks.clear(); },
    subscribe(listener) { lensListeners.add(listener);return ()=>{lensListeners.delete(listener);}; },
    capture(signal) { applyLensView(); return captureBridge.capture(signal); },
    exit() { restoreLens(); },
    invalidate() { restoreLens(); },
    dispose() { restoreLens(); captureBridge.dispose(); },
  };
  installRenderAudit();
  renderer.render(scene, camera);
  callbacks.onAquatic("land");
  callbacks.onSkim(skimHeat);
  callbacks.onReady();
  schedule();
  return {
    wildLens,
    setState(next) {
      if (next.paused || !next.entered || next.activity !== "run" || next.command !== state.command) wildLens.invalidate();
      const wasEntered = state.entered,
        wasPaused = state.paused;
      const changedActivity = next.activity !== state.activity;
      const scooterExit=nativeScooter&&(!next.scooterRequested||changedActivity)?scooterHandoff(nativeScooter.simulation.state,SCOOTER_SCALE):null;
      if(scooterExit){stopScooter();clearInput();}
      const requestedAction = next.actionSerial !== lastAction;
      const requestedWaterAction = next.waterActionSerial !== lastWaterAction;
      if (changedActivity) {
        halfpipeStall=null;stallControls.style.display="none";
        classicSkiSpin=initialClassicSkiSpin();
        skiTrickNotice.style.display="none";skiTrickNoticeUntil=0;
        // Do not turn a midair ski exit into an instant unsupported landing.
        const preserveFlight=bigAir.phase==="flying"||
          airHeight>.04||verticalSpeed>.1;
        if(preserveFlight){
          rideFlightContinuity=true;lastFlightExitAt=elapsed;
        }
        const airBefore=Math.max(.05,airHeight,playerY-supportHeight(player));
        const velocityBefore=verticalSpeed;
        if(bigAir.phase==="armed"||bigAir.phase==="flying"){
          bigAir={...bigAir,phase:"missed",reason:"Ski mode changed"};
          callbacks.onBigAir(bigAir);
        }
        clearInput();
        resetRideBoost();
        climb = null;
        grind = null;
        airHeight=preserveFlight?airBefore:0;
        verticalSpeed=preserveFlight?velocityBefore:0;
        rideRecovery={...rideRecovery,blockedFor:0};
        if(state.activity==="skate"||next.activity==="skate"){
          // Equipment changes start a fresh, independent trick line. The
          // player's best persists, while old landing cards never leak.
          skateTrick={...idleSkateTrick(),best:skateTrick.best};
          skateAssistAttempts=0;skateHasBeenAirborne=false;skateResultAt=-Infinity;
          skateBowlExits=0;skateLastTakeoff="";
          skateLoopRide=null;skateTunnelRide=null;skateRailGapRide=null;lastSkateLoopEnd=elapsed;
        skateBowlFlightActive=false;skateBowlLandings=skateBowlFailedLandings=0;
        skateBowlLastLanding="";skateBowlLastLandingSpeed=0;
        }
      }
      if(scooterExit?.airborne){
        travel={point:player,speed:scooterExit.speed,heading:scooterExit.heading};
        verticalSpeed=scooterExit.verticalSpeed;airHeight=Math.max(.04,airHeight);rideFlightContinuity=true;lastFlightExitAt=elapsed;
      }
      state = next;
      if(next.skiSpinSerial!==lastSkiSpinSerial){
        lastSkiSpinSerial=next.skiSpinSerial;
        requestClassicSkiSpin(next.skiSpinDegrees);
        canvas.focus({preventScroll:true});
      }
      if(next.sessionExitSerial!==lastSessionExit){
        lastSessionExit=next.sessionExitSerial;leaveWorldGames();
      }
      if(next.skimCommandSerial!==lastSkimCommand){
        lastSkimCommand=next.skimCommandSerial;
        doSkimAction(next.skimCommand,next.skimBoardIndex);
      }
      if(next.discGolfExitSerial!==lastDiscExit){
        lastDiscExit=next.discGolfExitSerial;
        discFetch=idleDiscGolfFetch();
        discGolfIntro=null;
        discGolf=idleDiscGolf();callbacks.onDiscGolf(discGolf);
      }
      if(next.discGolfStartSerial!==lastDiscStart &&
         next.entered&&!next.paused&&!occupiedByOtherMode("disc")&&skimHeat.phase==="off"){
        // Consume the start request only after the world can actually start.
        // Previously an early/paused request was discarded forever.
        lastDiscStart=next.discGolfStartSerial;
        clearChallengeResults();
          const hole=DISC_GOLF_HOLES[next.discGolfHoleIndex]??DISC_GOLF_HOLES[0];
          discGolf=startDiscGolf(next.discGolfHoleIndex,discGolfSurfaceHeight,elapsed);
          canvas.dataset.discGolfLastShot="pending";
          canvas.dataset.discGolfHandoff="none";
          canvas.dataset.discGolfHandoffReason="none";
          canvas.dataset.discGolfHandoffPending="false";
          discFetch=idleDiscGolfFetch();
          player={...hole.tee};playerY=groundHeight(player);
          const basket=discGolfNextTarget(discGolf);
          const heading=discGolfFacingHeading(player,basket,
            DISC_GOLF_HOLES[discGolf.holeIndex].target,travel.heading);
          travel={point:player,speed:0,heading};
          explorer.rotation.y=Math.atan2(heading.x,heading.z);
          yaw=Math.atan2(-heading.x,-heading.z);
          const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          // Hole 2 starts *on the open pier*, facing the fairway. Skip the
          // basket flyover that previously placed its opening shot in trees.
          const pierTee=discGolf.holeIndex===1;
          discGolfIntro=pierTee?null:{startedAt:elapsed,reducedMotion};
          snapDiscCamera=pierTee;
          const teePose=discGolfThrowCameraPose(player,basket,playerY);
          const introStart=pierTee?
            {camera:teePose.camera,look:teePose.look}:
            discGolfIntroPose(player,basket,teePose.camera,teePose.look,
              0,p=>worldFloorHeight(p.x,p.z),reducedMotion);
          canvas.dataset.discGolfTeeSite=pierTee?"pier":"land";
          canvas.dataset.discGolfTeeHeight=discGolfSurfaceHeight(player).toFixed(3);
          camera.position.set(introStart.camera.x,introStart.camera.y,introStart.camera.z);
          look.set(introStart.look.x,introStart.look.y,introStart.look.z);
          sceneryCamera.restore();lastDiscCameraSolve=null;
          camera.lookAt(look);
          airHeight=verticalSpeed=swimDepth=targetDepth=0;
          climb=grind=null;caveLayer="surface";bunker=null;bunkerPose=null;bunkerVeil.style.opacity="0";
          setAquaticMode("land");clearInput();
          bigAir=idleBigAir();
          if(trial.phase==="running"||trial.phase==="armed"){
            trial=abortJoshuaTrial(trial,"Disc golf started");callbacks.onChallenge(trial);
          }
          dog={x:player.x+1.8,z:player.z-1.8};
          dogVelocity={x:0,z:0};dogSmoothedTarget={...dog};
          dogGroundY=discGolfSurfaceHeight(dog);
          dogFootGround.fill(0);dogCameraAnchor=null;
          callbacks.onDiscGolf(discGolf);
      }
      if(next.discGolfShotSerial!==lastDiscShot){
        lastDiscShot=next.discGolfShotSerial;
        if(next.discGolfShot&&discGolf.phase!=="off"){
          if(discGolf.presentationPending){
            // Ignore synthetic, double-click or stale shot commands while
            // the previous disc is still being retrieved.
            canvas.dataset.discGolfLastShot="waiting-fetch";
          }else{
            if(discGolfIntro){discGolfIntro=null;snapDiscCamera=true;}
            const beforeShot=discGolf.phase;
            discGolf=discGolfThrow(discGolf,next.discGolfShot,discGolfSurfaceHeight);
            const accepted=discGolf.phase==="flying"&&beforeShot!=="flying";
            if(accepted){
              canvas.dataset.discGolfLastPower=next.discGolfShot.power.toFixed(2);
              canvas.dataset.discGolfLastAim=next.discGolfShot.aimOffset.toFixed(2);
              canvas.dataset.discGolfLastLoft=next.discGolfShot.loft.toFixed(2);
              discFetch=startDiscGolfFetch(performance.now()*.001);
              discGolf={...discGolf,presentationPending:true};
              canvas.dataset.discGolfHandoff="waiting";
            }
            canvas.dataset.discGolfLastShot=accepted?"accepted":"rejected";
            callbacks.onDiscGolf(discGolf);
          }
        }
      }
      if(next.paused && discGolfIntro){
        discGolfIntro=null;snapDiscCamera=true;
      }
      if(next.paused && (bigAir.phase==="armed"||bigAir.phase==="flying")){
        bigAir={...bigAir,phase:"missed",reason:"Jump interrupted"};
        callbacks.onBigAir(bigAir);
      }
      if(next.paused && (trial.phase==="armed"||trial.phase==="running")) {
        trial=abortJoshuaTrial(trial,"Interrupted by menu or pause");
        callbacks.onChallenge(trial);
      }
      if (next.entered && !wasEntered) {
        // Welcome mode has its own ambient dog wandering. Gait continuity metrics
        // judge entered-world following, so start that measurement at the moment
        // exploration begins instead of carrying welcome-transition motion forward.
        dogVelocity = { x: 0, z: 0 };
        dogSmoothedTarget = { ...dog };
        dogAnimSpeed = 0;
        dogInterestCritterIndex = null;
        dogChase = { ...initialChaseState(), cooldown: elapsed + 0.8 };
        dogTargetSwitches = 0;
        dogMaxYawStep = 0;
        dogMaxYStep = 0;
        dogMaxMoveBlend = 0;
        dogMaxAcceleration = 0;
        lastDogSpeed = 0;
        lastDogRenderY = shasta.position.y;
      }
      if(changedActivity){
        snowStagesSeen=[];snowMaxRoll=0;
        shastaSnow=next.activity==="ski"?
          queueShastaSnowPlay(idleShastaSnowPlay()):
          idleShastaSnowPlay();
      }
      if (next.entered && !next.paused && (changedActivity || requestedAction || requestedWaterAction))
        canvas.focus({ preventScroll: true });
      if(next.bigAirSerial!==lastBigAirSerial) {
        lastBigAirSerial=next.bigAirSerial;
        if(next.entered&&!next.paused&&!occupiedByOtherMode("ski")&&skimHeat.phase==="off"){
          clearChallengeResults();
          player={...BIG_AIR.start};
          travel={point:player,heading:{...BIG_AIR.heading},speed:0};
          yaw=Math.atan2(-BIG_AIR.heading.x,-BIG_AIR.heading.z);
          playerY=groundHeight(player);
          airHeight=verticalSpeed=swimDepth=targetDepth=0;
          rideRecovery=initialRideRecovery(player);
          rideFlightContinuity=false;lastFlightExitAt=-Infinity;
          climb=grind=null;
          caveLayer="surface";bunker=null;bunkerPose=null;bunkerVeil.style.opacity="0";
          setAquaticMode("land");
          destination=null;
          clearInput();
          dog={x:player.x+2,z:player.z-2};
          dogVelocity={x:0,z:0};
          dogSmoothedTarget={...dog};
          dogGroundY=discGolfSurfaceHeight(dog);
          dogFootGround.fill(0);dogCameraAnchor=null;
          bigAir=armBigAir();
          lastRampAt=elapsed-2;
          resetRideBoost();
          callbacks.onBigAir(bigAir);
          canvas.focus({preventScroll:true});
        }
      }
      if(next.challengeSerial!==lastChallengeSerial) {
        lastChallengeSerial=next.challengeSerial;
        if(next.entered && !next.paused && !occupiedByOtherMode("trial")&&skimHeat.phase==="off") {
          clearChallengeResults();
          const start=JOSHUA_GATES[0];
          // Explicit challenge selection moves the player to a safe start
          // approach, never to an arbitrary point mid-air or inside a gap.
          player={x:start.point.x-start.forward.x*1.5,
            z:start.point.z-start.forward.z*1.5};
          travel={point:player,speed:0,heading:{...start.forward}};
          yaw=Math.atan2(-start.forward.x,-start.forward.z);
          playerY=groundHeight(player);
          airHeight=verticalSpeed=swimDepth=targetDepth=0;
          climb=grind=null;
          setAquaticMode("land");
          caveLayer="surface";bunker=null;bunkerPose=null;bunkerVeil.style.opacity="0";
          destination=null;
          clearInput();
          dog={x:player.x+2,z:player.z+2};
          dogVelocity={x:0,z:0};
          dogSmoothedTarget={...dog};
          dogGroundY=discGolfSurfaceHeight(dog);
          dogFootGround.fill(0);dogCameraAnchor=null;
          trial=armJoshuaTrial();
          resetRideBoost();
          callbacks.onChallenge(trial);
          canvas.focus({preventScroll:true});
        }
      }
      if (next.actionSerial !== lastAction) {
        lastAction = next.actionSerial;
        performAction();
      }
      if (next.waterActionSerial !== lastWaterAction) {
        lastWaterAction = next.waterActionSerial;
        applyWaterAction(next.waterAction);
      }
      if ((next.bunkerActionSerial ?? 0) !== lastBunkerAction) {
        lastBunkerAction = next.bunkerActionSerial ?? 0;
        const action = next.bunkerAction;
        if (action?.kind === "descend") startBunkerDescent(action.id);
        else if (action?.kind === "ascend") startBunkerAscent();
      }
      if (next.entered && (!wasEntered || (wasPaused && !next.paused)))
        canvas.focus({ preventScroll: true });
      if (next.command && next.command.serial !== lastSerial) {
        if(nativeScooter||state.scooterRequested)stopScooter(true);
        classicSkiSpin=initialClassicSkiSpin();
        skiTrickNotice.style.display="none";skiTrickNoticeUntil=0;
        if(skimHeat.phase!=="off"){
          skimHeat=idleSkimHeat();callbacks.onSkim(skimHeat);
        }
        if(discGolf.phase!=="off"){
          discFetch=idleDiscGolfFetch();
          discGolfIntro=null;
          discGolf=idleDiscGolf();callbacks.onDiscGolf(discGolf);
        }
        bigAir=idleBigAir();callbacks.onBigAir(bigAir);
        // Region fast travel is an explicit run invalidation, even if it
        // lands on a future checkpoint or is performed between frame ticks.
        trial={phase:"idle",nextGate:0,elapsedMs:0,splitsMs:[]};callbacks.onChallenge(trial);
        resetRideBoost();
        // Region transfer invalidates airborne tricks and manuals. A fast
        // travel cannot impersonate a landing or credit an unfinished line.
        skateTrick={...idleSkateTrick(),best:skateTrick.best};
        skateHasBeenAirborne=false;skateCarveLean=0;skateResultAt=-Infinity;
        skateBowlExits=0;skateLastTakeoff="";
        // Region travel is not a completed loop. Do not impose an exit
        // cooldown on the first high-speed run-in to either loop mouth.
        skateLoopRide=null;skateTunnelRide=null;skateRailGapRide=null;lastSkateLoopEnd=-Infinity;
        skateBowlFlightActive=false;skateBowlLandings=skateBowlFailedLandings=0;
        skateBowlLastLanding="";skateBowlLastLandingSpeed=0;
        ride=null;tracks?.reset();
        lastSerial = next.command.serial;
        const r = REGIONS.find((r) => r.id === next.command!.region)!;
        const jetPierStart=next.command.sportDestination==="jet-pier";
        const galleryStart=next.command.galleryDestination;
        const bunkerStart=next.command.bunkerDestination?bunkerById(next.command.bunkerDestination):undefined;
        const flowStart=next.command.skateDestination==="canyon-flow"&&
          next.command.activity==="skate";
        jetSki=null;jetRivals=[];jetHud.style.display="none";
        callbacks.onJetSkiMode(false);
        if(jetChoosing){jetChoosing=false;jetChooser.hidden=true;}
        const loopStart=next.command.skateDestination==="loop-rollin"&&next.command.activity==="skate";
        const reverseStart=next.command.skateDestination==="loop-reverse"&&next.command.activity==="skate";
        const tubeStart=next.command.skateDestination==="hollow-log"&&next.command.activity==="skate";
        const reversePose=skateLoopSample(beginSkateLoop(0,0,SKATE_LOOP.center.z,0,-1));
        player=jetPierStart?{x:JET_SKI_PIER.rampEndX+1.3,z:JET_SKI_PIER.centerZ}:
          reverseStart?{x:reversePose.point.x-reversePose.heading.x*7,z:reversePose.point.z-reversePose.heading.z*7}:
          tubeStart?{x:GROVE_TUNNEL.center.x+GROVE_TUNNEL.halfLength+3,z:GROVE_TUNNEL.center.z}:loopStart?{x:SKATE_LOOP.center.x+SKATE_LOOP.leadLength,z:SKATE_LOOP.center.z}:flowStart?{...CANYON_FLOW.start}:
          (next.command.activity && activityLanding(next.command.activity)) ||
          regionLanding(r.id);
        clearInput();
        travel = { point: player, speed: 0, heading:
          reverseStart?reversePose.heading:tubeStart?{x:-1,z:0}:loopStart?{x:-1,z:0}:flowStart?{x:1,z:0}:
          next.command.activity==="skate"&&insideSkatePark(player)?
          skateGroveStartHeading():
          next.command.activity==="ski"?{x:0,z:1}:
          {x:0,z:r.id==="north-shore"||r.id==="canyon"?1:-1} };
        airHeight = verticalSpeed = swimDepth = targetDepth = 0;
        galleryPhase="outside";lastGalleryCameraPhase="outside";
        galleryReturn=null;galleryFocusIndex=null;
        delete canvas.dataset.hiddenGalleryLastExit;
        climb = null;
        grind = null;
        const arrivalIsCanyon=r.id==="canyon"&&!flowStart&&!galleryStart;
        const arrivalSouthShore=r.id==="south-shore"&&!galleryStart;
        setAquaticMode(arrivalIsCanyon?"dive":arrivalSouthShore?"surface":"land");
        if(arrivalIsCanyon){
          swimDepth=targetDepth=Math.min(3.2,maxDiveDepth(player));
        }
        caveLayer = "surface";bunker=null;bunkerPose=null;bunkerVeil.style.opacity="0";
        playerY = arrivalIsCanyon?SEA_SURFACE-swimDepth:
          arrivalSouthShore?SOUTH_ENTRY_SURFACE_Y:
          jetPierStart ? (jetSkiPierHeight(player) ?? groundHeight(player)) : groundHeight(player);
        rideRecovery=initialRideRecovery(player);
        rideFlightContinuity=false;lastFlightExitAt=-Infinity;
        dog = { x: player.x + 2, z: player.z - 2 };
        dogVelocity = { x: 0, z: 0 };
        dogSmoothedTarget = { ...dog };
        dogGroundY = terrainHeight(dog.x, dog.z);
        dogFootGround.fill(0);dogCameraAnchor=null;
        dogPitch = 0;
        dogRoll = 0;
        dogMoveBlend = 0;
        dogAnimSpeed = 0;
        dogInterestCritterIndex = null;
        dogChase = { ...initialChaseState(), cooldown: elapsed + 0.8 };
        dogTargetSwitches = 0;
        dogMaxYawStep = 0;
        dogMaxYStep = 0;
        dogMaxMoveBlend = 0;
        dogMaxAcceleration = 0;
        lastDogSpeed = 0;
        lastDogRenderY = dogGroundY;
        destination = null;
        if(galleryStart==="photos"){
          player={x:SHRINE_GALLERY.entrance.x,z:SHRINE_GALLERY.entrance.z};
          galleryPhase="inside";caveLayer="surface";
          swimDepth=targetDepth=SEA_SURFACE-SHRINE_GALLERY.floorY-.04;
          setAquaticMode("dive");
          playerY=SHRINE_GALLERY.floorY+.04;
          travel={point:player,speed:0,heading:{x:-1,z:0}};
          yaw=Math.PI/2;pitch=.32;zoom=7;
          // A human-height view faces into the first doorway, leaving the
          // photography visible rather than the player's entire backpack.
          galleryFocusIndex=null;
          camera.position.set(player.x,SHRINE_GALLERY.floorY+GALLERY_VIEWING.eyeHeight,player.z);
          look.set(player.x-3,SHRINE_GALLERY.floorY+GALLERY_VIEWING.eyeHeight,player.z);
          camera.lookAt(look);
          // First world frame snaps to the validated gallery camera rather
          // than slowly blending across walls under a throttled WebGL renderer.
          lastGalleryCameraPhase="outside";
        }else if(bunkerStart){
          // On the cliff top a step inland of the anchor, facing the sea.
          player={x:bunkerStart.top.x+1.2,z:bunkerStart.z};
          playerY=groundHeight(player);
          travel={point:player,speed:0,heading:{x:-1,z:0}};
          explorer.rotation.y=-Math.PI/2;
          // Camera out over the water, looking back at the cliff and the visitor on its lip.
          yaw=-Math.PI/2;pitch=.36;zoom=Math.min(zoom,10);
        }else if(galleryStart==="papers"){
          player={x:-20,z:-33.8};
          caveLayer="paper";
          playerY=paperCaveFloorHeight(player);
          travel={point:player,speed:0,heading:{x:0,z:-1}};
          // W must move deeper into the waterfall museum (-Z), not turn
          // the visitor back toward its entrance.
          yaw=0;pitch=.3;zoom=7;
          camera.position.set(-20,playerY+1.65,player.z);
          look.set(-20,playerY+1.65,player.z-3);camera.lookAt(look);
        }
        // A deep-linked museum arrival owns its own heading. The generic
        // coastal/mountain orientation must never turn the first WASD stride
        // into a sideways collision with an interior stone wall.
        if(galleryStart==="photos"||galleryStart==="papers"||bunkerStart){
          // yaw is already authored by the corresponding room entrance.
        }else if(!next.command.activity && (r.id==="mountain"||r.id==="desert")){
          // Face downhill or across the basin without flying through solid rock.
          yaw=r.id==="mountain"?Math.PI:-Math.PI/2;
          pitch=r.id==="mountain" ? .48 : .58;
          zoom=12;
          const dx=Math.sin(yaw),dz=Math.cos(yaw);
          travel.heading={x:-dx,z:-dz};
          explorer.rotation.y=Math.atan2(-dx,-dz);
          look.set(player.x,playerY+1.4,player.z);
          const cx=player.x+dx*zoom*Math.cos(pitch),cz=player.z+dz*zoom*Math.cos(pitch);
          camera.position.set(cx,Math.max(look.y+zoom*Math.sin(pitch),rideTerrainHeight(cx,cz)+2),cz);
          camera.lookAt(look);
        }else if (next.command.activity === "ski") {
          // Classic Granite Ridge spawn faces the original timber kicker.
          yaw=Math.PI;
          if(skiPresentation)snapSkiCamera=true;
          pitch=.34;
          zoom=Math.min(zoom,11);
        } else {
          yaw =
            // The reef entry is south of the canyon: W faces north (+Z),
            // rather than swimming away from the passage into open water.
            r.id === "canyon" ? Math.PI :
            r.id === "rainforest" ? Math.PI/2 :
            r.id === "cavern"
              ? Math.PI
              : r.id === "coast"
                ? 1.15
                : r.id === "lagoon"
                  ? -1.15
                 : r.id === "south-shore" ? 0
                 : r.id === "north-shore" ? Math.PI
                  : r.id === "neural"
                    ? -0.6
                    : 0.25;
        }
        if((arrivalSouthShore||arrivalIsCanyon)&&!jetPierStart){
          // Do not blend across the island on a direct ocean arrival.
          pitch=.32;
          zoom=11;
          const lensZ=player.z+(arrivalSouthShore?9:-9);
          camera.position.set(player.x,arrivalSouthShore?SEA_SURFACE+4.4:
            Math.max(playerY+.8,seaFloorHeight(player.x,lensZ)+1.05),lensZ);
          look.set(player.x,playerY+.65,player.z);
          camera.lookAt(look);
        }
        if (r.id === "cavern") {
          yaw = Math.PI;
          pitch = 0.22;
          zoom = Math.min(zoom, 15);
          // A warp from forest, coast, or mountain otherwise sweeps the camera
          // through the solid Granite Ridge terrain for several frames.
          // Snap only the lens, NOT the player, to an exterior clear-air view.
          const pose=arcadeEntranceCameraPose();
          camera.position.set(
            pose.position.x,pose.position.y,pose.position.z);
          look.set(pose.look.x,pose.look.y,pose.look.z);
          camera.lookAt(look);
        }
        if(flowStart){
          yaw=-Math.PI/2;pitch=.37;zoom=19;
        }
        if(loopStart||reverseStart||tubeStart){
          yaw=Math.atan2(-travel.heading.x,-travel.heading.z);pitch=.4;zoom=9;
          look.set(player.x,playerY+2.8,player.z);
          camera.position.set(player.x+Math.sin(yaw)*zoom*Math.cos(pitch),
            look.y+zoom*Math.sin(pitch),player.z+Math.cos(yaw)*zoom*Math.cos(pitch));
          camera.lookAt(look);
        }

        if(next.command.activity==="skate"&&insideSkatePark(player)){
          // The old north-facing warp cropped the whole redwood centerpiece.
          // Approach from the timber halfpipe with the tree bowl in front:
          // W rides naturally toward the hollow trunk, with no cinematic lock.
          const heading=skateGroveStartHeading();
          yaw=Math.atan2(-heading.x,-heading.z);
          pitch=.42;zoom=21;
        }
        // This shortcut opens the established pier chooser, not an automatic
        // race. Its dialog must keep focus instead of being stolen by canvas.
        if (jetPierStart) {
          yaw=-Math.PI / 2; pitch=.3; zoom=11;
          openJetChooser();
        } else if (next.entered && !next.paused) {
          canvas.focus({preventScroll:true});
        }
      }
      if (state.paused) {
        stallControls.style.display="none";
        mobileJoysticks.setVisible(false);
        clearInput();
        resetRideBoost();
        cancelAnimationFrame(raf);
        raf = 0;
      } else schedule();
    },
    dispose() {
      wildLens.dispose();
      stopScooter();scooterRigPool.dispose();
      skiTrickNotice.remove();
      tracks?.dispose();
      skiSoleVisuals.forEach(sole=>sole.dispose());
      arcadeGraffiti.dispose();
      cliffBunkers.dispose();bunkerVeil.remove();gamePanels.dispose();
      mysticElectricity.dispose();
      mysticForest.dispose();
      coastalRayVisual.dispose();
      stallControls.remove();
      skateGrove.dispose();groveHalfpipe.dispose();
      mobileJoysticks.dispose();

      shoreLife.dispose();
      skimWake.dispose();
      skimSurf.dispose();
      discGolfObjects.dispose();
      scene.remove(slingGuide);slingGeometry.dispose();slingMaterial.dispose();
      jetskiCoast.dispose();
      rideVisual.dispose();rideHud.remove();rideReticle.remove();rideAnnounce.remove();
      skateHud.remove();skateTouch.remove();skateResult.remove();arcadeTrailHud.remove();
      jetHud.remove();jetAnnounce.remove();jetTouch.remove();jetNotice.remove();jetChooser.remove();
      jetskiVisual.root.traverse(object=>{
        if(object instanceof THREE.Mesh){if(object instanceof THREE.InstancedMesh)object.dispose();object.geometry.dispose();
          const mat=object.material;
          if(Array.isArray(mat))mat.forEach(m=>m.dispose());else mat.dispose();}
      });
      scene.remove(jetskiVisual.root);
      flyingBirds.dispose();
      technicalFeatures.dispose();
      sceneryCamera.restore();
      habitats.dispose();
      visitors.dispose();
      alpineWildlife.dispose();
      reefGarden.dispose();
      marineSchools.dispose();
      rayPassage.dispose();
      southChannelLife.dispose();
      southEcology.dispose();
      goldenTridents.dispose();
      shrineCorals.dispose();
      mossCanyonReef.dispose();
      hiddenShrineGallery.dispose();
      paperGallery.dispose();
      if(galleryReturnVeilFrame)cancelAnimationFrame(galleryReturnVeilFrame);
      galleryReturnVeil.remove();
      shrineHint.remove();
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", cancelPointer);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("blur", onCanvasBlur);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", clearHeldJetControls);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", contextLost);
      scene.traverse((o) => {
        if (o instanceof THREE.InstancedMesh) o.dispose();
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
