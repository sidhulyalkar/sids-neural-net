"use client";
import { CORAL_CAIRNS, REGION_HIGHLIGHT_SPORT } from "@/lib/world/highlightCairns";
import { HighlightShelf } from "./HighlightShelf";
import {worldGameSession} from "@/lib/world/gameMode";
import type {Trick} from "@/lib/world/scooter/simulation";
import {Bike, ChevronDown, Disc3, MountainSnow, Waves, Trees, Camera, BookOpen} from "lucide-react";
import type { WildLensPort } from "@/lib/world/wildlens/contracts";
import { EMPTY_COMPARISON_MANIFEST, type PublicComparisonManifest } from "@/lib/world/wildlens/comparisonManifest";
import { createWildLensJournal } from "@/lib/world/wildlens/journalAdapter";
import { WILDLENS_CAPTURE_CATALOG, WILDLENS_CAPTURE_REGIONS } from "@/lib/world/wildlens/captureRoster";
import wildLensStyles from "./wildlensPilot.module.css";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {parseGalleryDestination,photoArchiveHref} from "@/lib/world/galleryLinks";
import {visualArchive} from "@/src/data/visualArchive";
import {LINEUP_POSTERS,lineupPosterByYear,lineupPosterSrc} from "@/lib/world/lineupPosters";
import {bunkerById,isBunkerId} from "@/lib/world/cliffBunkers";
import {LOCKER_ROOM_TEAMS,LOCKER_SPORTS,SPORTS_ACHIEVEMENTS,lockerSport,lockerTeam} from "@/lib/world/lockerRoom";
import {athletePanel,gamePanel,posterPanel,sportPanel,teamPanel,turntablePanel,type PanelInfo} from "@/lib/world/panelInfo";
import {arcadeGames} from "@/src/data/arcadeGames";
import type {BunkerState} from "./worldRenderer";
import type {GalleryPhase} from "@/lib/world/hiddenShrineGallery";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  useState,
  type ReactNode,
} from "react";
import {
  MEMORY_POINTS,
  WILDLIFE_DISCOVERIES,
  REGIONS,
  type RegionId,
  type WorldCommand,
  type WorldContent,
} from "@/lib/world/model";
import { ACTIVITIES, activityConfig, type Activity, type AquaticMode } from "@/lib/world/activities";
import type {ClassicSkiSpinCommand} from "@/lib/world/ski/classicAerial";
import { COASTAL_FLORA, MARINE_LIFE } from "@/lib/world/ecology";
import {cairnStoryFor,REGION_CAIRN_PHOTOS} from "@/lib/world/cairnStories";
import { UNDERWATER_TRIDENTS } from "@/lib/world/artifacts";
import { JOSHUA_TRIAL, JOSHUA_GATES, type TrialState } from "@/lib/world/trials";
import { JOSHUA_GHOSTS } from "@/lib/world/joshuaGhostRace";
import { WorldDiscGolfHUD } from "./WorldDiscGolfHUD";
import { idleDiscGolf,type DiscShot,type DiscGolfState,type DiscGolfSwingStage } from "@/lib/world/discGolf";
import {emptyDiscGolfRound,loadDiscGolfRound,persistDiscGolfRound,recordDiscGolfHole,nextUnplayedDiscGolfHole,discGolfRoundSummary} from "@/lib/world/discGolfRound";
import {newDiscGolfNameSeed} from "@/lib/world/discGolfNames";
import { idleSkimHeat, SKIM_BOARDS, type SkimHeat } from "@/lib/world/skimboarding";
import {
  BIG_AIR,bigAirBirdCallout,mountainJumpOutwardGain,idleBigAir,type BigAirState,
} from "@/lib/world/bigAir";
import styles from "./world.module.css";

const WorldScene = dynamic(() => import("./WorldScene"), { ssr: false });
const WildLensPilot = dynamic(() => import("./WildLensPilot").then(m => m.WildLensPilot), { ssr: false });
const WildLensVisitorJournal = dynamic(() => import("./WildLensVisitorJournal").then(m => m.WildLensVisitorJournal), { ssr: false });
// Publicly available crop of the Erik Jepsen lightning photograph.
// Click through to the source post showing the full image.
const GEISEL_PHOTO = "https://standardsmichigan.com/wp-content/uploads/2019/08/Lightning-strikes-last-night-over-Geisel-Library.-Photo-by-Erik-Jepsen-UC-San-Diego-california-facebook-timeline-1922-721-700x300.jpg";
const GEISEL_SOURCE = "https://www.reddit.com/r/UCSD/comments/plr8rs";
class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const LINKS = [
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Research", "/ideas"],
  ["Photography", "/photography"],
  ["Games", "/arcade"],
  ["Athlete", "/athlete"],
  ["Lineups", "/lineups"],
  ["Life", "/life"],
  ["Frontier", "/frontier"],
  ["Publications", "/publications"],
  ["Resume", "/resume"],
  ["Contact", "/contact"],
];
const INTRO: Record<RegionId, { title: string; text: string }> = {
  waterfall: { title: "Fern falls.", text: "Snowmelt from Granite ridge." },
  canyon: { title: "Submerged Moss Canyon.", text: "Coral reef passage." },
  desert: {title:"Joshua basin.",text:"Warm granite, open washes and desert trails."},
  rainforest: {title:"Rainforest.",text:"A shaded path from canopy to coast."},
  cavern: { title: "Arcade cavern.", text: "Playable games carved into stone." },
  grove: { title: "Redwood grove.", text: "Neuroscience · engineering · Shasta." },
  mountain: { title: "Granite ridge.", text: "Selected builds." },
  neural: { title: "Strange grove.", text: "Research questions." },
  coast: { title: "Wild coast.", text: "Cold water · trails · photographs." },
  lagoon: { title: "Lagoon reef.", text: "Bora Bora · Tahiti · Mo’orea." },
  "north-shore": { title: "North shore.", text: "Skim the shorebreak." },
  "south-shore": { title: "Eagle Ray Passage.", text: "Snorkel the southern arch and discover the reef." },
};

const ROUTE_LABELS: Record<string, string> = Object.fromEntries(
  LINKS.map(([label, href]) => [href, label]),
);

type SportShortcut = "disc" | "race" | "jet" | "jump" | "park";

// Entry needs hydrated event handlers; WebGL preloading may wait for a frame.
const subscribeHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
// Integrated preview: visible by default, still explicitly mounted by the visitor.
// Keep an explicit URL kill switch for flag-off regression and safe fallback.
const scooterOptIn = () => new URLSearchParams(window.location.search).get("scooter")!=="0";
const wildLensOptIn = () => new URLSearchParams(window.location.search).get("wildlens")==="1";

function PanelFacts({info}: {info: PanelInfo}) {
  return (
    <>
      <p className={styles.panelIntro}>{info.context}</p>
      <dl className={styles.panelFacts}>
        {info.facts.map((f) => (
          <div key={f.label} className={styles.panelFact}>
            <dt>{f.label}</dt><dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
function PanelActions({info, close, backLabel}: {info: PanelInfo; close: () => void; backLabel: string}) {
  return (
    <div className={styles.museumPhotoActions}>
      <button type="button" onClick={close}>{backLabel}</button>
      {info.actions.map((a) => a.external
        ? <a key={a.href + a.label} href={a.href} target="_blank" rel="noreferrer">{a.label}</a>
        : <Link key={a.href + a.label} href={a.href} prefetch={false}>{a.label}</Link>)}
    </div>
  );
}

export function WorldHome({ content, comparisonManifest = EMPTY_COMPARISON_MANIFEST }: { content: WorldContent; comparisonManifest?: PublicComparisonManifest }) {
  const router=useRouter();
  const [galleryPhase,setGalleryPhase]=useState<GalleryPhase>("outside");
  const [enabled, setEnabled] = useState(false);
  const entryInteractive = useSyncExternalStore(subscribeHydration, clientReady, serverReady);
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  // The WebGL initialization callback is authoritative even if React cannot
  // flush the state update before a saturated software-rendering frame.
  const rendererReadyRef=useRef(false);
  const [failed, setFailed] = useState(false);
  const [activity, setBaseActivity] = useState<Activity>("run");
  const [scooterSelected,setScooterSelected]=useState(false);
  const [scooterGrindHeld,setScooterGrindHeld]=useState(false);
  const [scooterTrick,setScooterTrick]=useState<{serial:number;trick:Trick}>({serial:0,trick:"whip"});
  const setActivity=useCallback((next:Activity)=>{setScooterSelected(false);setScooterGrindHeld(false);setBaseActivity(next);},[]);
  const scooterAvailable=useSyncExternalStore(subscribeHydration,scooterOptIn,serverReady);
  const exitScooter=useCallback(()=>{setScooterSelected(false);setScooterGrindHeld(false);},[]);
  const [cairnPhotoReturn,setCairnPhotoReturn]=useState<RegionId|null>(null);
  const [sportsOpen, setSportsOpen] = useState(false);
  const [skim, setSkim] = useState<SkimHeat>(idleSkimHeat);
  const [skimNearby, setSkimNearby] = useState<number|null>(null);
  const [skimCommand, setSkimCommand] = useState<"pickup"|"drop"|"pop"|"shuvit"|"big-spin"|"three-sixty"|"wrap"|"exit"|"restart">("pickup");
  const [skimCommandSerial, setSkimCommandSerial] = useState(0);
  const [skimBoardIndex, setSkimBoardIndex] = useState(0);
  const [skimBest, setSkimBest] = useState<number|null>(()=>{
    if(typeof window==="undefined")return null;
    try { const v=Number(window.localStorage.getItem("sid-world:skim-heat-v2")); return v>0&&Number.isFinite(v)?v:null; }
    catch {return null;}
  });
  const onSkim=useCallback((heat:SkimHeat)=>{
    setSkim(heat);
    if(heat.phase==="ready")setActivity("run");
    if(heat.phase==="finished" && heat.score>0){
      setSkimBest(current=>current===null?heat.score:Math.max(current,heat.score));
      try{
        const stored=Number(window.localStorage.getItem("sid-world:skim-heat-v2"))||0;
        if(heat.score>stored)
          window.localStorage.setItem("sid-world:skim-heat-v2",String(heat.score));
      }catch{/* private browsing or storage unavailable */}
    }
  },[setSkim,setSkimBest,setActivity]);
  const issueSkim=(action:typeof skimCommand,board=0)=>{
    if(action==="pickup")setActivity("run");
    setSkimCommand(action);setSkimBoardIndex(board);setSkimCommandSerial(n=>n+1);
    requestAnimationFrame(()=>worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));
  };
  const [skiSpinDegrees,setSkiSpinDegrees]=useState<ClassicSkiSpinCommand>(180);
  const [skiSpinSerial,setSkiSpinSerial]=useState(0);
  const requestSkiSpin=(degrees:ClassicSkiSpinCommand)=>{
    setSkiSpinDegrees(degrees);setSkiSpinSerial(n=>n+1);
    requestAnimationFrame(()=>worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));
  };
  const [actionSerial, setActionSerial] = useState(0);
  const [challengeSerial,setChallengeSerial]=useState(0);
  const [bigAirSerial,setBigAirSerial]=useState(0);
  const [sessionExitSerial,setSessionExitSerial]=useState(0);
  const [discGolf,setDiscGolf]=useState<DiscGolfState>(idleDiscGolf);
  const [discGolfRound,setDiscGolfRound]=useState(loadDiscGolfRound);
  const [discGolfScorecardOpen,setDiscGolfScorecardOpen]=useState(false);
  useEffect(()=>{persistDiscGolfRound(discGolfRound);},[discGolfRound]);
  const [discPreviewShot,setDiscPreviewShot]=useState<DiscShot|null>(null);
  const onDiscPreview=useCallback((shot:DiscShot|null)=>setDiscPreviewShot(shot),[]);
  const [discGolfStage,setDiscGolfStage]=useState<DiscGolfSwingStage>("idle");
  const [discGolfSwingAmount,setDiscGolfSwingAmount]=useState(0);
  const onDiscSwing=useCallback((progress:number)=>setDiscGolfSwingAmount(progress),[]);
  const [discGolfStartSerial,setDiscGolfStartSerial]=useState(0);
  const [discGolfHoleIndex,setDiscGolfHoleIndex]=useState(0);
  const [discGolfShotSerial,setDiscGolfShotSerial]=useState(0);
  const [discGolfShot,setDiscGolfShot]=useState<DiscShot|null>(null);
  const [discGolfExitSerial,setDiscGolfExitSerial]=useState(0);
  const lastDiscGolfPhase=useRef<DiscGolfState["phase"]>("off");
  const previousFetchPending=useRef(false);
  const onDiscGolf=useCallback((g:DiscGolfState)=>{
    setDiscGolf(g);
    const wasPending=previousFetchPending.current;
    previousFetchPending.current=!!g.presentationPending;
    // Scoring commits as soon as chains catch, but the scorecard should not
    // hide the fetch POV. Show it when Shasta's animation has finished.
    if(wasPending&&!g.presentationPending&&g.phase==="holed")
      setDiscGolfScorecardOpen(true);
    const changed=g.phase!==lastDiscGolfPhase.current;
    lastDiscGolfPhase.current=g.phase;
    if(!changed)return;
    if(g.phase==="holed"){
      setDiscGolfRound(previous=>recordDiscGolfHole(previous,g.holeIndex,g.strokes));
      if(!g.presentationPending)setDiscGolfScorecardOpen(true);
    }
    if(g.phase==="landed"||g.phase==="water"||g.phase==="holed"||g.phase==="off"){
      setDiscGolfStage("idle");setDiscGolfSwingAmount(0);
    }
    if((g.phase==="landed"||g.phase==="water"||g.phase==="ready")&&
       !g.presentationPending)
      setDiscPreviewShot({power:65,accuracy:0,loft:22,aimOffset:0});
    if(g.presentationPending||g.phase==="off"||g.phase==="flying"||
       g.phase==="holed")setDiscPreviewShot(null);
  },[setDiscGolf,setDiscGolfStage,setDiscPreviewShot,setDiscGolfSwingAmount]);
  const startDiscHole=(index:number)=>{
    if(skim.phase!=="off")return;
    // Start commands and throws carry separate serials. Do not carry a stale
    // shot payload across a hole transition.
    setDiscGolfShot(null);
    setDiscGolfScorecardOpen(false);
    setDiscGolfStage("idle");setDiscGolfSwingAmount(0);setDiscGolfHoleIndex(index);
    setDiscPreviewShot({power:65,accuracy:0,loft:22,aimOffset:0});
    setBigAir(idleBigAir());
    setTrial({phase:"idle",nextGate:0,elapsedMs:0,splitsMs:[]});
    setActivity("run");
    setDiscGolfStartSerial(n=>n+1);
  };
  const restartDiscRound=()=>{
    setDiscGolfRound(current=>emptyDiscGolfRound(current.bestTotal,newDiscGolfNameSeed()));
    startDiscHole(0);
  };
  const takeDiscShot=(shot:DiscShot)=>{
    if(discGolf.presentationPending)return;
    // Never let the optional course overlay obscure an active flight.
    setDiscGolfScorecardOpen(false);
    setDiscGolfShot(shot);
    setDiscGolfShotSerial(n=>n+1);
  };
  const exitDiscGolf=()=>{
    setDiscGolfStage("idle");setDiscGolfSwingAmount(0);setDiscGolf(idleDiscGolf());
    setDiscPreviewShot(null);
    setDiscGolfExitSerial(n=>n+1);
  };
  const [bigAir,setBigAir]=useState<BigAirState>(idleBigAir);
  const [jetActive,setJetActive]=useState(false);
  const [bestFlight,setBestFlight]=useState<number|null>(()=>{
    if(typeof window==="undefined")return null;
    try{
      const raw=window.localStorage.getItem("sid-world:big-air:"+BIG_AIR.version);
      const value=raw?JSON.parse(raw) as {distance?:number}:null;
      return value&&typeof value.distance==="number"&&Number.isFinite(value.distance)&&
        value.distance>=0&&value.distance<300?value.distance:null;
    }catch{return null;}
  });
  const bestFlightRef=useRef(bestFlight);
  const [birdVoice,setBirdVoice]=useState(false);
  const birdVoiceRef=useRef(false);
  const lastSpokenFlightMarker=useRef(0);
  const toggleBirdVoice=()=>{
    if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){
      setBirdVoice(false);
      birdVoiceRef.current=false;
      return;
    }
    const next=!birdVoiceRef.current;
    birdVoiceRef.current=next;
    setBirdVoice(next);
    if(!next)window.speechSynthesis.cancel();
  };
  const [trial,setTrial]=useState<TrialState>({
    phase:"idle",nextGate:0,elapsedMs:0,splitsMs:[],
  });
  const [personalBest,setPersonalBest]=useState<number|null>(()=>{
    if(typeof window==="undefined")return null;
    try {
      const raw=window.localStorage.getItem("sid-world:trial:"+JOSHUA_TRIAL.version);
      if(!raw)return null;
      const best=JSON.parse(raw) as {elapsedMs?:number};
      return typeof best.elapsedMs==="number"&&Number.isFinite(best.elapsedMs)&&
        best.elapsedMs>0&&best.elapsedMs<3600000 ? best.elapsedMs : null;
    } catch {return null;}
  });
  const bestRef=useRef<number|null>(personalBest);
  const [aquatic, setAquatic] = useState<AquaticMode>("land");
  const [waterAction, setWaterAction] = useState<"dive" | "deeper" | "shallower" | "surface">("dive");
  const [waterActionSerial, setWaterActionSerial] = useState(0);
  const [bunkerAction, setBunkerAction] = useState<{kind:"descend"|"ascend";id:string}|null>(null);
  const [bunkerActionSerial, setBunkerActionSerial] = useState(0);
  const [bunker, setBunker] = useState<BunkerState|null>(null);
  const [quiet, setQuiet] = useState(false);
  const [region, setRegion] = useState<RegionId>("grove");
  const [nearby, setNearby] = useState<string | null>(null);
  const [panel, setPanel] = useState<string | null>(null);
  const wildLensEnabled = useSyncExternalStore(subscribeHydration, wildLensOptIn, serverReady);
  const [wildLensMode, setWildLensMode] = useState<"camera" | "journal" | null>(null);
  const [wildLensPort, setWildLensPort] = useState<WildLensPort | null>(null);
  const [wildLensJournal] = useState(createWildLensJournal);
  const [wildLensRevision, setWildLensRevision] = useState(0);
  const wildLensTrigger = useRef<HTMLButtonElement | null>(null);
  const closeWildLens = useCallback(() => {
    wildLensPort?.exit(); setWildLensMode(null);
    requestAnimationFrame(() => wildLensTrigger.current?.focus());
  }, [wildLensPort]);
  const [command, setCommand] = useState<WorldCommand | null>(null);
  const worldRoot = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const enterButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const onError = useCallback(() => {
    rendererReadyRef.current=false;
    setFailed(true);
    setEnabled(false);
    setReady(false);
  }, []);
  const onReady = useCallback(() => {
    rendererReadyRef.current=true;
    setReady(true);
  }, []);
  const onChallenge=useCallback((next:TrialState)=>{
    setTrial(next);
    if(next.phase==="complete" && Number.isFinite(next.elapsedMs) &&
      next.elapsedMs>0 && (!bestRef.current || next.elapsedMs<bestRef.current)){
      bestRef.current=next.elapsedMs;
      setPersonalBest(next.elapsedMs);
      try {
        window.localStorage.setItem("sid-world:trial:"+JOSHUA_TRIAL.version,
          JSON.stringify({version:JOSHUA_TRIAL.version,elapsedMs:next.elapsedMs}));
      } catch { /* A best remains visible during this session. */ }
    }
  },[]);
  const onBigAir=useCallback((next:BigAirState)=>{
    setBigAir(next);
    if(next.phase==="armed")lastSpokenFlightMarker.current=0;
    if(next.phase==="flying"){
      const milestone=Math.floor(next.distance/10)*10;
      if(milestone>=10&&milestone>lastSpokenFlightMarker.current){
        lastSpokenFlightMarker.current=milestone;
        if(birdVoiceRef.current&&"speechSynthesis" in window &&
          "SpeechSynthesisUtterance" in window){
          // Opt-in device speech, not a downloaded voice or automatically
          // playing audio. Discard queued old calls at each distance marker.
          const call=new SpeechSynthesisUtterance(milestone+" meters");
          call.rate=1.1;call.pitch=1.14;call.volume=.48;
          try{
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(call);
          }catch{/* Text labels always remain authoritative. */}
        }
      }
    }
    if(next.phase==="landed"&&
      (!bestFlightRef.current||(next.radialDistance??next.distance)>bestFlightRef.current)){
      bestFlightRef.current=next.radialDistance??next.distance;
      setBestFlight(next.radialDistance??next.distance);
      try{
        window.localStorage.setItem("sid-world:big-air:"+BIG_AIR.version,
          JSON.stringify({version:BIG_AIR.version,distance:next.radialDistance??next.distance}));
      }catch{/* Session results still work when storage is unavailable. */}
    }
  },[]);
  const onLocation = useCallback((r: RegionId, discovery: string | null) => {
    setRegion(r);
    setNearby(discovery);
  }, []);
  const open = useCallback((value: string) => {
    // Team banners and the athlete plaque open an informative panel first;
    // the official homepage / profile is the panel's primary action.
    // Cliff bunker vine trees and doorways start the swing instead of opening a dialog.
    if (value.startsWith("bunker:") || value.startsWith("bunker-exit:")) {
      const descend = value.startsWith("bunker:");
      setBunkerAction({kind: descend ? "descend" : "ascend", id: value.slice(value.indexOf(":") + 1)});
      setBunkerActionSerial(n => n + 1);
      requestAnimationFrame(() => worldRoot.current?.querySelector("canvas")?.focus({ preventScroll: true }));
      return;
    }
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setPanel(value);
  }, [setPanel]);
  const onWorldInteract=useCallback((id:string)=>{
    if(id.startsWith("gallery-paper:")){
      const index=Number(id.slice("gallery-paper:".length));
      const paper=Number.isInteger(index)?content.publications[index]:undefined;
      if(paper)router.push("/publications#"+encodeURIComponent(paper.id));
      return;
    }
    if(id.startsWith("gallery-photo:")){
      const photoId=id.slice("gallery-photo:".length);
      // Keep the player's museum and snorkeling position alive during
      // full-size inspection. The original photography deep link remains
      // available from the dialog as an explicit choice.
      if(visualArchive.some(photo=>photo.id===photoId))
        open("museum-photo:"+photoId);
      else router.push(photoArchiveHref(photoId));
      return;
    }
    open(id);
  },[open,router,content.publications]);
  const close = useCallback(() => {
    setPanel(null);
    setCairnPhotoReturn(null);
    // Return keyboard users to the action that opened the dialog.
    requestAnimationFrame(() => trigger.current?.focus());
  }, [setPanel]);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 760px), (pointer: coarse)");
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const frame = requestAnimationFrame(() => {
      if (!motion.matches && !small.matches && !connection?.saveData)
        setEnabled(true);
    });
    const change = () => {
      if (motion.matches) {
        setEnabled(false);
        setEntered(false);
        setReady(false);
      }
    };
    motion.addEventListener("change", change);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", change);
    };
  }, []);
  useEffect(() => {
    if (!enabled || ready || failed) return;
    // The old 15s watchdog could fire after WebGL had reported ready but
    // before React committed its state under a heavily throttled GPU.
    const galleryEntry=parseGalleryDestination(window.location.search);
    const timeout=window.setTimeout(()=>{
      if(rendererReadyRef.current)return;
      console.warn("[world] renderer readiness watchdog elapsed");
      onError();
    },galleryEntry?45000:15000);
    return () => window.clearTimeout(timeout);
  }, [enabled, ready, failed, onError]);
  // Panel state lives in the URL (?panel=locker:skiing) so a panel can be
  // shared and survives reload; ?bunker= deep links are preserved.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("panel");
    if (!initial) return;
    const frame = requestAnimationFrame(() => {
      setEnabled(true); setEntered(true); setPanel(initial);
    });
    return () => cancelAnimationFrame(frame);
  }, [setPanel]);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (panel) url.searchParams.set("panel", panel);
    else url.searchParams.delete("panel");
    window.history.replaceState(null, "", url);
  }, [panel]);
  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
    if (!panel && dialog.current?.open) dialog.current?.close();
    if (panel) dialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [panel]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (wildLensMode || event.altKey || event.ctrlKey || event.metaKey || event.repeat)
        return;
      const pressed=event.key.toLowerCase();
      // Modal inspection pauses WebGL and owns focus. E must still complete
      // the gallery exit instead of silently disappearing into that pause.
      if(pressed==="e"&&galleryPhase==="inside"&&
         panel?.startsWith("museum-photo:")){
        event.preventDefault();
        setPanel(null);
        setWaterAction("surface");setWaterActionSerial(n=>n+1);
        requestAnimationFrame(()=>worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));
        return;
      }
      if (pressed === "m" && !panel) {
        event.preventDefault();
        open("menu");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, panel, galleryPhase, wildLensMode]);
  function exploreWorld(){
    setSessionExitSerial(n=>n+1);
    setActivity("run");
    requestAnimationFrame(()=>worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));
  }
  function chooseScooter(){
    if(scooterSelected)return;
    if(!scooterAvailable||!ready||quiet||aquatic!=="land"||galleryPhase!=="outside"||!session.canChangeMovement)return;
    setActivity("run");setScooterSelected(true);setSportsOpen(false);
    requestAnimationFrame(()=>worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));
  }
  function chooseActivity(next: Activity) {
    if(!worldGameSession({jet:jetActive,ski:bigAir.phase,disc:discGolf.phase,
      trial:trial.phase,skim:skim.phase}).canChangeMovement)return;
    setSessionExitSerial(n=>n+1);
    setActivity(next);
    // A selected mode can be activated again without a React state change.
    // Restore movement focus on every activation, including that case.
    requestAnimationFrame(() => worldRoot.current?.querySelector("canvas")?.focus({ preventScroll: true }));
    if (next === "ski" || next === "boulder") {
      setCommand(previous => ({ region: "mountain", serial: (previous?.serial ?? 0) + 1, activity: next }));
    }
  }
  function launchSport(sport: SportShortcut) {
    // Game sessions retain movement ownership until a safe free-roam state.
    if (!ready || quiet || aquatic !== "land" || !session.canChangeMovement) return;
    setSportsOpen(false);
    if (sport === "disc") {
      const next = nextUnplayedDiscGolfHole(discGolfRound);
      startDiscHole(next ?? 0);
      if (next === null) setDiscGolfScorecardOpen(true);
    } else if (sport === "race") {
      setActivity("bike");
      setChallengeSerial(n => n + 1);
    } else if (sport === "jump") {
      setActivity("ski");
      setBigAirSerial(n => n + 1);
    } else if (sport === "jet") {
      // Boarding remains controlled by the pier's existing craft chooser.
      setActivity("run");
      setCommand(previous => ({
        region: "lagoon", serial: (previous?.serial ?? 0) + 1,
        sportDestination: "jet-pier",
      }));
      return; // Let the craft chooser receive keyboard focus.
    } else {
      setActivity("skate");
      setCommand(previous => ({
        region: "grove", serial: (previous?.serial ?? 0) + 1,
        activity: "skate",
      }));
    }
    requestAnimationFrame(() =>
      worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));
  }
  function waterControl(next: "dive" | "deeper" | "shallower" | "surface") {
    setWaterAction(next);
    setWaterActionSerial(n => n + 1);
    requestAnimationFrame(() => worldRoot.current?.querySelector("canvas")?.focus({ preventScroll: true }));
  }
  // A shared link should actually enter its gallery, not stop at the island
  // welcome screen and make the visitor discover the menu again.
  useEffect(()=>{
    const target=parseGalleryDestination(window.location.search);
    if(!target)return;
    const frame=requestAnimationFrame(()=>{
      setEnabled(true);setEntered(true);setFailed(false);setQuiet(false);
      setActivity("run");
      setCommand(prev=>({region:target==="photos"?"coast":"waterfall",
        serial:(prev?.serial??0)+1,galleryDestination:target,activity:"run"}));
    });
    return ()=>cancelAnimationFrame(frame);
  },[setActivity]);
  // ?bunker=listening-room arrives on the cliff top beside that bunker's anchor.
  useEffect(()=>{
    const id=new URLSearchParams(window.location.search).get("bunker");
    if(!id||!isBunkerId(id))return;
    const frame=requestAnimationFrame(()=>{
      setEnabled(true);setEntered(true);setFailed(false);setQuiet(false);
      setActivity("run");
      setCommand(prev=>({region:"coast",serial:(prev?.serial??0)+1,bunkerDestination:id,activity:"run"}));
    });
    return ()=>cancelAnimationFrame(frame);
  },[setActivity]);
  function enter() {
    setEnabled(true);
    setEntered(true);
    setFailed(false);
    // Optional shareable ride starts preserve real-loop browser QA without
    // exposing separate teleport buttons in the player-facing sports drawer.
    const ride = new URLSearchParams(window.location.search).get("skate-start");
    if (ride === "loop-rollin" || ride === "loop-reverse" ||
        ride === "hollow-log" || ride === "canyon-flow") {
      setActivity("skate");
      setCommand(previous => ({
        region: ride === "canyon-flow" ? "canyon" : "grove",
        serial: (previous?.serial ?? 0) + 1,
        activity: "skate", skateDestination: ride,
      }));
    }
  }
  function jump(id: RegionId) {
    setScooterSelected(false);
    setEnabled(true);
    setEntered(true);
    setQuiet(false);
    setFailed(false);
    setCommand((previous) => ({
      region: id,
      serial: (previous?.serial ?? 0) + 1,
    }));
    // A world jump is not a dialog dismissal: do not return focus to the
    // menu trigger. The renderer/canvas becomes the next interaction target.
    trigger.current = null;
    close();
    requestAnimationFrame(() =>
      worldRoot.current?.querySelector("canvas")?.focus({ preventScroll: true }),
    );
  }
  const nearbyGameIndex = nearby?.startsWith("game:") ? Number(nearby.slice(5)) : -1;
  const nearbyGame = Number.isInteger(nearbyGameIndex) ? content.games[nearbyGameIndex] : undefined;
  const nearbyPoster=nearby?.startsWith("lineup-poster:")?lineupPosterByYear(Number(nearby.slice(14))):undefined;
  const nearbyTeam=nearby?.startsWith("team:")?lockerTeam(nearby.slice(5)):undefined;
  const nearbySport=nearby?.startsWith("locker:")?lockerSport(nearby.slice(7)):undefined;
  const nearbyTrophy=nearby?.startsWith("trophy:")?SPORTS_ACHIEVEMENTS[Number(nearby.slice(7))]:undefined;
  const discoveryTitle =
    nearby?.startsWith("bunker:") ? "Grab vine · swing down" :
    nearby?.startsWith("bunker-exit:") ? "Grab vine · swing up" :
    nearby === "athlete-profile" ? "Athlete profile · by the numbers" :
    nearby === "turntable" ? "Turntable · now spinning" :
    nearbyTeam ? `${nearbyTeam.name} · ${nearbyTeam.league}` : nearbySport ? `${nearbySport.name} · ${nearbySport.family}` : nearbyTrophy ? nearbyTrophy.title :
    nearbyPoster ? `${nearbyPoster.name} · ${nearbyPoster.year}` :
    nearby === "paper-archive" ? "Paper Archive" : nearby === "secret"
      ? "Shasta"
      : (nearbyGame?.title ??
        content.videos.find((item) => item.id === nearby)?.title ??
        MEMORY_POINTS.find((m) => m.id === nearby)?.title ??
        REGIONS.find((r) => r.id === nearby)?.name ??
        UNDERWATER_TRIDENTS.find((a) => a.id === nearby)?.title ??
        CORAL_CAIRNS.find(c=>c.id===nearby)?.title ??
        WILDLIFE_DISCOVERIES.find((a)=>a.id===nearby)?.title);
  const current = REGIONS.find((r) => r.id === region)!;
  const selected = REGIONS.find((r) => r.id === panel);
  const cairnStory=selected?cairnStoryFor(selected.id):null;
  const cairnGalleryPhotos=selected
    ? content.photos.filter(p=>REGION_CAIRN_PHOTOS[selected.id]?.includes(p.id))
    : [];
  const cairnPhoto=cairnGalleryPhotos[0]??null;
  const cairnThumbnails=cairnGalleryPhotos.filter(p=>p.id!==cairnPhoto?.id);
  const carvedGameIndex = panel?.startsWith("game:") ? Number(panel.slice(5)) : -1;
  const carvedGame = Number.isInteger(carvedGameIndex) ? content.games[carvedGameIndex] : undefined;
  const photo = content.photos.find((p) => p.id === panel ||
    (panel === "sloth-portrait" && p.id === "photo-050"));
  const museumPhoto=panel?.startsWith("museum-photo:")
    ?visualArchive.find(p=>p.id===panel.slice("museum-photo:".length)):undefined;
  const lineupPoster=panel?.startsWith("lineup-poster:")?lineupPosterByYear(Number(panel.slice(14))):undefined;
  const lineupPosterIndex=lineupPoster?LINEUP_POSTERS.indexOf(lineupPoster):-1;
  const panelTeam=panel?.startsWith("team:")?lockerTeam(panel.slice(5)):undefined;
  const panelSport=panel?.startsWith("locker:")?lockerSport(panel.slice(7)):undefined;
  const panelTrophy=panel?.startsWith("trophy:")?SPORTS_ACHIEVEMENTS[Number(panel.slice(7))]:undefined;
  const bunkerRoom=bunker?bunkerById(bunker.id):undefined;
  const coralCairn = CORAL_CAIRNS.find(c=>c.id===panel);
  const video = content.videos.find((item) => item.id === panel);
  const caption = MEMORY_POINTS.find((m) => m.id === panel);
  const trident = UNDERWATER_TRIDENTS.find((a) => a.id === panel);
  const session=worldGameSession({jet:jetActive,ski:bigAir.phase,
    disc:discGolf.phase,trial:trial.phase,skim:skim.phase});
  const worldGameActive=!session.canChangeMovement;
  // Ordinary mountain skiing and the menu-authorized Ski Jump share controls.
  const skiAerialButtons=(
    <div className={styles.skiAerialControls} role="group" aria-label="Ski aerial tricks">
      <span className={styles.skiAerialHint}>{bigAir.phase==="armed"
        ?"APPROACH THE RIDGE LIP · SPIN AFTER TAKEOFF"
        :"SPACE HOP · SHIFT+SPACE TRICK HOP · W/S FLIP · A/D SPIN"}</span>
      <div className={styles.skiAerialGrid}>
        <button type="button" aria-label="Spin 180 left" disabled={!ready||quiet||bigAir.phase==="armed"}
          onClick={()=>requestSkiSpin(-180)}>↶ 180°</button>
        <button type="button" aria-label="Spin 180 right" disabled={!ready||quiet||bigAir.phase==="armed"}
          onClick={()=>requestSkiSpin(180)}>180° ↷</button>
        <button type="button" aria-label="Spin 360 left" disabled={!ready||quiet||bigAir.phase==="armed"}
          onClick={()=>requestSkiSpin(-360)}>↶ 360°</button>
        <button type="button" aria-label="Spin 360 right" disabled={!ready||quiet||bigAir.phase==="armed"}
          onClick={()=>requestSkiSpin(360)}>360° ↷</button>
      </div>
    </div>
  );

  return (
    <div
      ref={worldRoot}
      className={styles.world}
      data-viewfinder={wildLensMode==="camera"?"open":undefined}
      data-lens-tools={wildLensEnabled?"on":undefined}
      data-world-session={session.phase}
      data-world-game={session.active??"none"}
      data-world-state={failed ? "fallback" : entered ? "exploring" : "welcome"}
      data-world-nav-visible={String(entered&&!failed&&aquatic==="land"&&
        !worldGameActive&&skim.phase==="off")}
      data-world-sports-open={String(sportsOpen)}
      data-world-activity={scooterSelected?"scooter":activity}
    >
      <div className={styles.backdrop} aria-hidden="true" />
      {enabled && !failed && (
        <SceneBoundary key={failed ? "retry" : "scene"} onError={onError}>
          <WorldScene
            entered={entered}
            paused={!!panel || quiet || wildLensMode === "journal"}
            wildLensCameraOpen={wildLensMode === "camera"}
            onWildLensPort={setWildLensPort}
            command={command}
            activity={activity}
            scooterRequested={scooterAvailable&&scooterSelected}
            scooterTrick={scooterTrick}
            scooterGrindHeld={scooterSelected&&scooterGrindHeld}
            onScooterExit={exitScooter}
            actionSerial={actionSerial}
            challengeSerial={challengeSerial}
            bigAirSerial={bigAirSerial}
            skiSpinSerial={skiSpinSerial}
            skiSpinDegrees={skiSpinDegrees}
            sessionExitSerial={sessionExitSerial}
            discGolfStartSerial={discGolfStartSerial}
            discGolfHoleIndex={discGolfHoleIndex}
            discGolfShotSerial={discGolfShotSerial}
            discGolfShot={discGolfShot}
            discGolfPreview={discPreviewShot}
            discGolfExitSerial={discGolfExitSerial}
            discGolfSwingStage={discGolfStage}
            discGolfSwingAmount={discGolfSwingAmount}
            skimCommandSerial={skimCommandSerial}
            skimCommand={skimCommand}
            skimBoardIndex={skimBoardIndex}
            waterAction={waterAction}
            waterActionSerial={waterActionSerial}
            bunkerAction={bunkerAction}
            bunkerActionSerial={bunkerActionSerial}
            onBunker={setBunker}
            gameTitles={content.games.map(game => game.title)}
            publicationCards={content.publications}
            onAquatic={setAquatic}
            onGalleryPhase={setGalleryPhase}
            onReady={onReady}
            onError={onError}
            onLocation={onLocation}
            onInteract={onWorldInteract}
            onChallenge={onChallenge}
            onBigAir={onBigAir}
            onDiscGolf={onDiscGolf}
            onJetSkiMode={setJetActive}
            onSkim={onSkim}
            onSkimNearby={setSkimNearby}
          />
        </SceneBoundary>
      )}
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark} prefetch={false}>
          Sid Hulyalkar
        </Link>
        <div className={styles.headerActions}>
          <button
            className={styles.menuButton}
            onClick={() => open("menu")}
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
          >
            <span>Menu</span>
            <span aria-hidden="true">☰</span>
          </button>
          {entered && !failed && aquatic === "land" && (
             <nav className={styles.activityDock} aria-label="World movement and sports"
               style={{display:worldGameActive||skim.phase!=="off"||bunker?"none":undefined}}>
               <div className={styles.activityButtons} role="group" aria-label="Movement activity">
                 {ACTIVITIES.map(item => (
                   <button key={item.id} aria-label={item.name} aria-pressed={!scooterSelected&&activity === item.id}
                     title={item.name} disabled={!ready||quiet||!session.canChangeMovement}
                     onClick={() => chooseActivity(item.id)}>{item.label}</button>
                 ))}
                 {scooterAvailable&&<button aria-label="Scootering (experimental)" aria-pressed={scooterSelected} disabled={!ready||quiet||!session.canChangeMovement} onClick={chooseScooter}>Scoot</button>}
                 <button className={styles.actionButton} disabled={!ready || quiet}
                   aria-label={`${scooterSelected?"Hop":activityConfig(activity).action} · Space`}
                   title={scooterSelected?"W kick · S brake · A/D steer · Space hop":`${activityConfig(activity).hint} · Space`}
                   onClick={() => setActionSerial(n => n + 1)}>
                   {scooterSelected?"Hop":activityConfig(activity).action}
                 </button>
               </div>
               <button type="button" className={styles.sportsToggle}
                 aria-controls="world-sport-shortcuts" aria-expanded={sportsOpen}
                 aria-label={sportsOpen ? "Hide sport shortcuts" : "Show sport shortcuts"}
                 onClick={() => setSportsOpen(open => !open)}>
                 <span>SPORTS</span>
                 <ChevronDown size={15} strokeWidth={2.2} aria-hidden="true"
                   className={sportsOpen ? styles.sportsChevronOpen : styles.sportsChevron} />
               </button>
               <div id="world-sport-shortcuts" className={styles.sportsDrawer} hidden={!sportsOpen}
                 role="group" aria-label="Sport shortcuts">
                 <button title="Play disc golf" onClick={() => launchSport("disc")}
                   disabled={!ready||quiet||!session.canChangeMovement}>
                   <Disc3 aria-hidden="true"/><span>Disc golf</span>
                 </button>
                 <button title="Start the Joshua bike race" onClick={() => launchSport("race")}
                   disabled={!ready||quiet||!session.canChangeMovement}>
                   <Bike aria-hidden="true"/><span>Bike race</span>
                 </button>
                 <button title="Choose a jet ski at the pier" onClick={() => launchSport("jet")}
                   disabled={!ready||quiet||!session.canChangeMovement}>
                   <Waves aria-hidden="true"/><span>Jet ski</span>
                 </button>
                 <button title="Start the mountain ski jump" onClick={() => launchSport("jump")}
                   disabled={!ready||quiet||!session.canChangeMovement}>
                   <MountainSnow aria-hidden="true"/><span>Ski jump</span>
                 </button>
                 <button title="Explore the entire redwood skatepark" onClick={() => launchSport("park")}
                   disabled={!ready||quiet||!session.canChangeMovement}>
                   <Trees aria-hidden="true"/><span>Skatepark</span>
                 </button>
               </div>
               {activity==="ski"&&skiAerialButtons}
               {scooterSelected&&<div className={styles.skiAerialControls} role="group" aria-label="Scooter aerial tricks"><span className={styles.skiAerialHint}>W kick · S brake · A/D carve or spin · Hold Shift to compress, release to pump · hold F for coping</span><div className={styles.skiAerialGrid}>{(["whip","heel","bar"] as const).map(trick=><button key={trick} onClick={()=>{setScooterTrick(old=>({serial:old.serial+1,trick}));requestAnimationFrame(()=>worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));}}>{trick==="whip"?"Tailwhip":trick==="heel"?"Heelwhip":"Barspin"}</button>)}<button aria-pressed={scooterGrindHeld} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setScooterGrindHeld(true);}} onPointerUp={()=>setScooterGrindHeld(false)} onPointerCancel={()=>setScooterGrindHeld(false)} onLostPointerCapture={()=>setScooterGrindHeld(false)} onBlur={()=>setScooterGrindHeld(false)}>Hold grind</button><button onClick={()=>chooseActivity("run")}>Dismount</button></div></div>}
             </nav>
           )}
          {wildLensEnabled && entered && !failed && !worldGameActive && !panel && <div className={wildLensStyles.tools} role="group" aria-label="WildLens alpine pilot">
            <button type="button" aria-haspopup="dialog" disabled={!ready || !wildLensPort || quiet || !!bunker || activity !== "run" || scooterSelected || galleryPhase !== "outside"} onClick={e => { wildLensTrigger.current = e.currentTarget; setWildLensMode("camera"); }}><Camera size={17} aria-hidden="true" /> Camera</button>
            <button type="button" aria-haspopup="dialog" onClick={e => { wildLensTrigger.current = e.currentTarget; setWildLensMode("journal"); }}><BookOpen size={17} aria-hidden="true" /> Journal</button>
          </div>}
        </div>
      </header>
      {!entered || failed ? (
        <section className={styles.welcome} aria-labelledby="world-title">
          <h1 id="world-title">Welcome to <em>Sid’s iLand</em></h1>
          <div className={styles.actions}>
            <Link href="/" prefetch={false} className={styles.primary}>
              View site <span aria-hidden="true">↗</span>
            </Link>
            {!failed && (
              <button ref={enterButton} aria-label="Explore world" disabled={!entryInteractive} className={styles.exploreButton} onClick={enter}>
                Explore world <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
          {failed && (
            <p role="status" className={styles.fallbackText}>
              The 3D world couldn’t open on this device. All of my work is
              available in the menu.
            </p>
          )}

        </section>
      ) : (
        <>
          {!ready && (
            <div className={styles.loading} role="status">
              Loading world…{" "}
              <button onClick={() => open("menu")}>Browse the site</button>
            </div>
          )}
          <div className={styles.location} data-world-location="" style={{display:!worldGameActive&&skim.phase==="off"?undefined:"none"}}>
            {galleryPhase!=="inside" && !bunkerRoom && (
              <span className={styles.eyebrow}>
                {String(REGIONS.indexOf(current) + 1).padStart(2, "0")} / {String(REGIONS.length).padStart(2, "0")}
              </span>
            )}
            <p>{bunkerRoom?bunkerRoom.name:galleryPhase==="inside"?"Photography gallery":current.name}</p>
          </div>
          {nearby && ready && !worldGameActive && skim.phase==="off" && (
            <button className={styles.discovery} onClick={() => open(nearby)}>
              <span>{discoveryTitle}{nearbyPoster ? " · tap to focus" : ""}</span>
              <span className={styles.key}>Enter</span>
            </button>
          )}
          
           {skim.phase==="off" && skimNearby!==null && aquatic==="land" &&
            discGolf.phase==="off" && bigAir.phase!=="armed" && bigAir.phase!=="flying" &&
            trial.phase!=="armed" && trial.phase!=="running" && (
             <button className={styles.skimPickup} onClick={()=>issueSkim("pickup",skimNearby)}>
               Pick up {SKIM_BOARDS[skimNearby].label.toLowerCase()} skimboard · Enter
             </button>
           )}
           {skim.phase!=="off" && (
             <aside className={styles.skimHud} aria-label="North shore skimboarding heat" aria-live="polite">
               <div className={styles.skimHeader}><span>NORTH SHORE · SKIM HEAT</span><button onClick={()=>issueSkim("exit")}>Exit</button></div>
               {skim.trickCalloutTime>0&&skim.trickCallout&&(
                 <div className={styles.skimTrickCallout} role="status">{skim.trickCallout}</div>
               )}
               <div className={styles.skimReadout}><strong>{skim.score.toLocaleString()} <small>PTS</small></strong><strong>{skim.remaining.toFixed(0)} <small>SEC</small></strong></div>
               <div className={styles.skimMeter}><span style={{width:`${100*skim.remaining/90}%`}} /></div>
               <p>{skim.phase==="ready"?"Sprint toward the wet sand, then drop your board.":skim.phase==="riding"?
                 `Ride ${skim.rides+1} · ${Math.round(skim.ridePoints)} pending · ${skim.air>.1?"Airborne — Q / E / F":skim.waveRideSeconds>.2?"Riding the face":skim.lastTrick||"Build speed toward a breaking crest"}`:
                 skim.phase==="recovering"?skim.lastTrick: `Heat complete · ${skim.rides} rides`}</p>
               {skimBest!==null&&<small>Personal best {skimBest.toLocaleString()}</small>}
               <div className={styles.skimActions}>
                 {skim.phase==="ready"&&<button
                   onPointerDown={event=>{
                     // A second thumb does not generate a primary click while Move is held.
                     if(event.pointerType==="touch"&&!event.isPrimary){
                       event.preventDefault();
                       issueSkim("drop");
                     }
                   }}
                   onClick={()=>issueSkim("drop")}>Drop board · Space</button>}
                 {skim.phase==="riding"&&<>
                   <button onClick={()=>issueSkim("pop")}>Pop · Space</button>
                   <button onClick={()=>issueSkim("shuvit")}>Shuv-it · Q</button>
                   <button onClick={()=>issueSkim("big-spin")}>Big spin · E</button>
                   <button onClick={()=>issueSkim("three-sixty")}>360 · F</button>
                   <button onClick={()=>issueSkim("wrap")}>Wrap · R</button>
                 </>}
                 {skim.phase==="finished"&&<button onClick={()=>issueSkim("restart")}>New heat</button>}
               </div>
               <small className={styles.skimTouchHint}>{skim.phase==="ready"?"Hold Move forward to sprint. Tap Drop board with your other thumb.":skim.phase==="riding"?"Move left or right to carve. Push forward to pump.":""}</small>
               <small className={styles.skimKeyHint}>{skim.phase==="riding"?"A/D carve · R wrap a wave · Hit a crest fast for air · Q/E/F tricks":
                 "WASD move · Shift sprint · Run, drop and ride incoming waves"}</small>
             </aside>
           )}
           {discGolf.phase!=="off" && (
            <WorldDiscGolfHUD
              key={discGolfStartSerial+"-"+discGolf.holeIndex}
              game={discGolf}
              round={discGolfRound}
              scorecardOpen={discGolfScorecardOpen}
              onToggleScorecard={()=>setDiscGolfScorecardOpen(v=>!v)}
              onNewRound={restartDiscRound}
              onShot={takeDiscShot}
              onChangeHole={startDiscHole}
              onExit={exitDiscGolf}
              onStage={setDiscGolfStage}
              onPreview={onDiscPreview}
              onSwing={onDiscSwing}
            />
          )}
          {skim.phase==="off" && (trial.phase==="armed"||trial.phase==="running"||
              trial.phase==="complete"||trial.phase==="invalidated") && (
            <aside className={styles.trialHud} aria-label="Joshua dirt-bike ghost race"
              aria-live={trial.phase==="complete"||trial.phase==="invalidated"?"polite":"off"}>
              <span className={styles.eyebrow}>JOSHUA · GHOST RACE</span>
              <strong>{(trial.elapsedMs/1000).toFixed(1)} s</strong>
              <small>Position {trial.ghostPlace??1}/3 · vs {JOSHUA_GHOSTS.map(ghost=>ghost.name).join(" + ")}</small>
              <p>{trial.phase==="armed"?"Cross the starting line":
                trial.phase==="running" ?
                  `Gate ${Math.min(trial.nextGate,JOSHUA_GATES.length)} / ${JOSHUA_GATES.length}`:
                trial.phase==="complete"?"Lap complete":
                trial.reason??"Run interrupted"}</p>
              {personalBest!==null && (
                <small>Personal best {(personalBest/1000).toFixed(1)} s</small>
              )}
              {(trial.phase==="armed"||trial.phase==="running")&&<button onClick={exploreWorld}>Exit race</button>}
              {(trial.phase==="complete"||trial.phase==="invalidated") && (
                <div className={styles.trialActions}>
                  <button onClick={()=>{
                    setActivity("bike");setChallengeSerial(n=>n+1);
                  }}>Retry</button>
                  <button onClick={exploreWorld}>Explore</button>
                </div>
              )}
            </aside>
          )}
          {skim.phase==="off" && (bigAir.phase==="armed"||bigAir.phase==="flying"||
            bigAir.phase==="landed"||bigAir.phase==="missed") && (
            <aside className={styles.bigAirHud} aria-label="Alpine Big Air flight"
              aria-live={bigAir.phase==="landed"||bigAir.phase==="missed"?"polite":"off"}>
              <span className={styles.eyebrow}>MOUNTAIN · SKI JUMP</span>
              <strong>{(bigAir.radialDistance??0).toFixed(1)} m from center</strong>
              <p>{bigAir.phase==="armed"?"Selected ski jump: approach the marked ridge lip":
                bigAir.phase==="flying"?
                  (bigAirBirdCallout(bigAir.distance)??"Macaws joining your flight"):
                bigAir.phase==="landed"?"Clean landing":
                  bigAir.reason??"Flight ended"}</p>
              {bigAir.phase==="flying"&&(
                <small>Flight {bigAir.distance.toFixed(1)} m · {mountainJumpOutwardGain(bigAir)>=0?"+":""}{mountainJumpOutwardGain(bigAir).toFixed(1)} m outward · {bigAir.airtime.toFixed(1)} s airborne</small>
              )}
              {(bigAir.phase==="landed"||bigAir.phase==="missed")&&(
                <small>Traveled {bigAir.distance.toFixed(1)} m · {mountainJumpOutwardGain(bigAir)>=0?"+":""}{mountainJumpOutwardGain(bigAir).toFixed(1)} m outward · Peak clearance {(bigAir.maxClearance??0).toFixed(1)} m</small>
              )}
              {bestFlight!==null&&(
                <small>Furthest from mountain center {bestFlight.toFixed(1)} m</small>
              )}
              {(bigAir.phase==="armed"||bigAir.phase==="flying")&&skiAerialButtons}
              {(bigAir.phase==="armed"||bigAir.phase==="flying")&&<button onClick={exploreWorld}>Exit jump</button>}
              {(bigAir.phase==="armed"||bigAir.phase==="flying")&&(
                <button className={styles.birdVoiceToggle} aria-pressed={birdVoice}
                  onClick={toggleBirdVoice}>
                  Bird distance voice · {birdVoice?"On":"Off"}
                </button>
              )}
              {(bigAir.phase==="landed"||bigAir.phase==="missed")&&(
                <div className={styles.trialActions}>
                  <button onClick={()=>{
                    setActivity("ski");setBigAirSerial(n=>n+1);
                  }}>Retry jump</button>
                  <button onClick={exploreWorld}>Explore</button>
                </div>
              )}
            </aside>
          )}
          {galleryPhase==="inside" && skim.phase==="off" && (
            <div className={styles.waterDock} role="group" aria-label="Photo gallery exit">
              <button className={styles.surfaceButton} onClick={() => waterControl("surface")}>
                Exit gallery · resume snorkeling
              </button>
            </div>
          )}
          {aquatic !== "land" && galleryPhase!=="inside" && skim.phase==="off" && (
            <div className={styles.waterDock} role="group" aria-label="Swimming depth controls">
              <span className={styles.waterMode}>{aquatic === "surface" ? "Snorkeling" : "Diving"}</span>
              {aquatic === "surface" ? (
                <button onClick={() => waterControl("dive")}>Dive</button>
              ) : (
                <>
                  <button onClick={() => waterControl("deeper")}>Deeper</button>
                  <button onClick={() => waterControl("shallower")}>Shallower</button>
                  <button className={styles.surfaceButton} onClick={() => waterControl("surface")}>Surface</button>
                </>
              )}
            </div>
          )}
          <p className={styles.controls} style={{display:!worldGameActive&&skim.phase==="off"?undefined:"none"}}>
            {galleryPhase==="inside" ? (
              <>WASD / arrows to walk <span>·</span> F to inspect <span>·</span> Esc to stop inspecting <span>·</span> Click to open <span>·</span> E to resume snorkeling</>
            ) : scooterSelected&&aquatic==="land" ? (
              <>W kick · S brake · A/D steer or spin · Space hop · Q tailwhip · X heelwhip · R barspin · Shift pump · F hold for coping</>
            ) : aquatic === "land" ? (
              <>WASD / arrows to move <span>·</span> Drag to look <span>·</span>{" "}
                Space to {activityConfig(activity).action.toLowerCase()} <span>·</span> M for menu</>
            ) : aquatic === "surface" ? (
              <>WASD / arrows to swim <span>·</span> Drag to look <span>·</span> V to dive <span>·</span> M for menu</>
            ) : (
              <>WASD / arrows to swim <span>·</span> Q / E for depth <span>·</span> V to surface <span>·</span> M for menu</>
            )}
          </p>
          <div className={styles.touchHelp} style={{display:!worldGameActive&&skim.phase==="off"?undefined:"none"}}>
            {galleryPhase==="inside" ? "Tap artwork to inspect its frame · Tap again for the full photo · Exit gallery to resume swimming" :
              aquatic === "land" ? "Tap ground to move · Drag to look" : "Tap water to swim · Drag to look"}
          </div>
        </>
      )}
      {!entered && (
        <footer className={styles.homeFooter}>
          <Link href="/about" prefetch={false}>
            Get to know me
          </Link>
        </footer>
      )}
      {wildLensMode === "camera" && <WildLensPilot comparisonManifest={comparisonManifest} port={wildLensPort} journal={wildLensJournal} onClose={closeWildLens}
        onSaved={() => setWildLensRevision(n => n + 1)} onJournal={() => { wildLensPort?.exit(); setWildLensMode("journal"); }} />}
      {wildLensMode === "journal" && <WildLensVisitorJournal open onClose={closeWildLens} animals={WILDLENS_CAPTURE_CATALOG} evidenceCatalog={WILDLENS_CAPTURE_CATALOG} comparisonManifest={comparisonManifest}
        regions={WILDLENS_CAPTURE_REGIONS} journal={wildLensJournal} revision={wildLensRevision} scopeLabel="Installed wildlife preview" />}
      <dialog
        ref={dialog}
        className={`${styles.dialog} ${photo || museumPhoto || lineupPoster || panel === "trident-lagoon" ? styles.photoDialog : ""}`}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        aria-labelledby="world-panel-title"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            const step = event.key === "ArrowRight" ? 1 : -1;
            const series: string[] | null =
              lineupPoster ? LINEUP_POSTERS.map((p) => "lineup-poster:" + p.year) :
              panelTeam ? LOCKER_ROOM_TEAMS.map((t) => "team:" + t.id) :
              panelSport ? LOCKER_SPORTS.map((sp) => "locker:" + sp.id) :
              carvedGame ? content.games.map((_, i) => "game:" + i) : null;
            if (series && panel) {
              const next = series[series.indexOf(panel) + step];
              if (next) { event.preventDefault(); open(next); }
            }
            return;
          }
          if (event.key !== "Tab") return;
          const items = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              "button, a[href]",
            ),
          ).filter((el) => el.offsetParent !== null);
          const first = items[0],
            last = items[items.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className={styles.dialogBody}>
          <button
            className={styles.close}
            onClick={close}
            aria-label="Close panel"
          >
            ×
          </button>
          {panel === "menu" && (
            <>
              <p className={styles.eyebrow}>NAVIGATION</p>
              <h2 id="world-panel-title">Where to?</h2>
              <div className={styles.menuColumns}>
                <section>
                  <h3>Explore the world</h3>
                  <div className={styles.destinations}>
                    {REGIONS.map((r, i) => (
                      <button key={r.id} onClick={() => jump(r.id)}>
                        <span className={styles.destinationNumber}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>
                          {r.name}
                          <small>{r.meaning}</small>
                        </span>
                        <span aria-hidden="true">↗</span>
                      </button>
                    ))}
                  </div>
                </section>
                <nav aria-label="Portfolio">
                  <h3>Browse the site</h3>
                  <div className={styles.siteLinks}>
                    {LINKS.map(([label, href]) => (
                      <Link prefetch={false} key={href} href={href}>
                        {label}
                      </Link>
                    ))}
                  </div>
                </nav>
              </div>
              <div className={styles.menuFooter}>
                <button onClick={() => setPanel("field-notes")}>Field notes</button>
                <a href="https://github.com/sidhulyalkar">GitHub</a>
                <Link href="/" prefetch={false}>
                  View site · Fractal menu
                </Link>
                {enabled && (
                  <button
                    onClick={() => {
                      setQuiet(!quiet);
                      close();
                    }}
                  >
                    {quiet ? "Resume world" : "Pause world"}
                  </button>
                )}
              </div>
              <p className={styles.menuHint}>
                Move with WASD, arrows, or a tap. Drag to look. Space uses the equipped land action; V dives or surfaces in the ocean. Ski and Boulder take you to their terrain. Escape closes panels.
              </p>
            </>
          )}
          {panel === "field-notes" && (
            <>
              <p className={styles.eyebrow}>CALIFORNIA COAST</p>
              <h2 id="world-panel-title">Field notes</h2>
              <p className={styles.panelIntro}>California kelp coast · South Pacific lagoon · alpine ridge.</p>
              <div className={styles.projectList}>
                {COASTAL_FLORA.map(plant => <a key={plant.scientific} href={plant.source} target="_blank" rel="noreferrer">
                  <h3>{plant.common}</h3><p><i>{plant.scientific}</i> · {plant.habitat}</p><span>National Park Service ↗</span>
                </a>)}
                {MARINE_LIFE.map(animal => <a key={animal.common} href={animal.source} target="_blank" rel="noreferrer">
                  <h3>{animal.common}</h3><p>{animal.note}</p><span>Monterey Bay Aquarium ↗</span>
                </a>)}
              </div>
            </>
          )}
          {carvedGame && (() => {
            const rich = arcadeGames.find((g) =>
              carvedGame.href.endsWith("/" + g.slug) || g.title === carvedGame.title);
            const info = gamePanel(rich
              ? {...rich, href: carvedGame.href}
              : carvedGame, carvedGameIndex, content.games.length);
            return (
            <>
              <p className={styles.eyebrow}>{info.eyebrow}</p>
              <h2 id="world-panel-title">{info.title}</h2>
              <PanelFacts info={info} />
              <PanelActions info={info} close={() => setPanel("cavern")} backLabel="All games" />
              <p className={styles.panelHint}>← → step between games · Esc closes</p>
            </>
            );
          })()}
          {selected && (
            <>
              <p className={styles.eyebrow}>{selected.name}</p>
              <h2 id="world-panel-title">{INTRO[selected.id].title}</h2>
              {INTRO[selected.id].text && <p className={styles.panelIntro}>{INTRO[selected.id].text}</p>}
              <dl className={styles.panelFacts}>
                <div className={styles.panelFact}><dt>Meaning</dt><dd>{selected.meaning}</dd></div>
                <div className={styles.panelFact}><dt>Projects here</dt>
                  <dd>{content.projects.filter((p) => p.region === selected.id).length || "—"}</dd></div>
                <div className={styles.panelFact}><dt>Photographs</dt>
                  <dd>{cairnGalleryPhotos.length || "—"}</dd></div>
                <div className={styles.panelFact}><dt>Site section</dt><dd>{selected.href}</dd></div>
              </dl>
              {cairnStory && (
                <section className={styles.cairnStory} aria-label={`${selected.name} field story`}>
                  <div className={styles.cairnStoryLayout}>
                    <div className={styles.cairnStoryCopy}>
                      <p className={styles.cairnTheme}>{cairnStory.theme}</p>
                      <h3>{cairnStory.title}</h3>
                      <p>{cairnStory.lead}</p>
                      <details className={styles.cairnNotes}>
                        <summary>Behind this place</summary>
                        <p>{cairnStory.perspective}</p>
                      </details>
                    </div>
                    {cairnPhoto && (
                      <figure className={styles.cairnStoryPhoto}>
                        <button type="button"
                          onClick={()=>{setCairnPhotoReturn(selected.id);setPanel(cairnPhoto.id);}}
                          aria-label={`View photograph: ${MEMORY_POINTS.find(m=>m.id===cairnPhoto.id)?.title??cairnPhoto.alt}`}>
                          <Image src={cairnPhoto.src} alt={cairnPhoto.alt} width={540} height={420}
                            sizes="(max-width: 760px) 85vw, 300px" />
                        </button>
                        <figcaption>From my photography archive · View photograph</figcaption>
                      </figure>
                    )}
                  </div>
                  <nav aria-label="Related work" className={styles.cairnStoryLinks}>
                    {cairnStory.links.map(link=>(
                      <Link href={link.href} prefetch={false} key={link.href}>{link.label}</Link>
                    ))}
                  </nav>
                </section>
              )}
              {selected.id === "cavern" && <div className={styles.projectList}>
                {content.games.map((game, index) => <Link key={game.href} href={game.href} prefetch={false}>
                  {index === 0 && <span>FEATURED GAME</span>}
                  <h3>{game.title}</h3><p>{game.subtitle}</p><span>Play game ↗</span>
                </Link>)}
              </div>}
              <div className={styles.projectList}>
                {content.projects
                  .filter((p) => p.region === selected.id)
                  .map((p) => (
                    <Link prefetch={false} href={p.href} key={p.href}>
                      <h3>{p.title}</h3>
                      <p>{p.summary}</p>
                      <span>View project ↗</span>
                    </Link>
                  ))}
              </div>
              {cairnThumbnails.length>0 && (
                <div className={styles.memoryList}>
                  {cairnThumbnails.map((p) => {
                    const memory = MEMORY_POINTS.find((m) => m.id === p.id);
                    return (
                      <button
                        key={p.id}
                        aria-label={memory?.title ?? p.alt}
                        onClick={() => {setCairnPhotoReturn(selected.id);setPanel(p.id);}}
                      >
                        <Image
                          src={p.src}
                          alt={p.alt}
                          width={240}
                          height={150}
                          sizes="(max-width: 600px) 80vw, 240px"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
              <div className={styles.panelLinks}>
                <Link href={selected.href} prefetch={false}>
                  {ROUTE_LABELS[selected.href]}
                </Link>
                {selected.id === "neural" && (
                  <Link prefetch={false} href="/frontier">
                    Frontier
                  </Link>
                )}
                {selected.id === "grove" && (
                  <Link prefetch={false} href="/resume">
                    Resume
                  </Link>
                )}
              </div>
              {REGION_HIGHLIGHT_SPORT[selected.id] && <HighlightShelf key={selected.id} sport={REGION_HIGHLIGHT_SPORT[selected.id]}/>}
              <button type="button" className={styles.cairnReturn} onClick={close}>
                Return to the island
              </button>
            </>
          )}
          {coralCairn && <>
            <h2 id="world-panel-title">{coralCairn.title}</h2>
            <HighlightShelf key={coralCairn.id} sport="snorkel"/>
            <button type="button" onClick={close}>Back to the reef</button>
          </>}
          {video && (
            <>
              <h2 id="world-panel-title">{video.title}</h2>
              <video
                className={styles.memoryVideo}
                src={video.src}
                poster={video.posterSrc}
                controls
                playsInline
                preload="metadata"
              />
              <p className={styles.photoCaption}>{video.detail}</p>
              <button onClick={close}>Back to reef</button>
            </>
          )}
          {lineupPoster && (
            <section className={styles.museumPhotoInspection} aria-label="Auditory Cortex poster">
              <p className={styles.eyebrow}>AUDITORY CORTEX · {lineupPoster.year} · {lineupPoster.vibe.toUpperCase()}</p>
              <h2 id="world-panel-title">{lineupPoster.name}</h2>
              <Image
                className={`${styles.museumPhotoImage} ${styles.lineupPosterImage}`}
                src={lineupPosterSrc(lineupPoster.year)}
                alt={`${lineupPoster.name}, ${lineupPoster.year}: ${lineupPoster.headliners.join(", ")}`}
                width={600}
                height={800}
                sizes="(max-width: 760px) 80vw, 420px"
                style={{background:lineupPoster.bg}}
              />
              <PanelFacts info={posterPanel(lineupPoster, lineupPosterIndex, LINEUP_POSTERS.length)} />
              <div className={styles.museumPhotoActions}>
                <button type="button" onClick={close}>Back to the room</button>
                <Link href={`/lineups#y${lineupPoster.year}`} prefetch={false}>Open the flyer</Link>
                {lineupPoster.mix && (
                  <a href={`https://open.spotify.com/playlist/${lineupPoster.mix}`} target="_blank" rel="noreferrer">Play the mix ↗</a>
                )}
                <span className={styles.lineupPosterStep}>
                  <button type="button" aria-label="Previous year" disabled={lineupPosterIndex<=0}
                    onClick={()=>open("lineup-poster:"+LINEUP_POSTERS[lineupPosterIndex-1].year)}>←</button>
                  <button type="button" aria-label="Next year" disabled={lineupPosterIndex>=LINEUP_POSTERS.length-1}
                    onClick={()=>open("lineup-poster:"+LINEUP_POSTERS[lineupPosterIndex+1].year)}>→</button>
                </span>
              </div>
              <p className={styles.panelHint}>← → step through the years · Esc closes</p>
            </section>
          )}
          {panel === "turntable" && (() => {
            const info = turntablePanel(LINEUP_POSTERS[LINEUP_POSTERS.length - 1], LINEUP_POSTERS.length);
            return (
            <section className={styles.lockerPanel} aria-label="Turntable">
              <p className={styles.eyebrow}>{info.eyebrow}</p>
              <h2 id="world-panel-title">{info.title}</h2>
              <PanelFacts info={info} />
              <PanelActions info={info} close={close} backLabel="Back to the room" />
              <button type="button" className={styles.cairnReturn}
                onClick={() => open("lineup-poster:" + LINEUP_POSTERS[LINEUP_POSTERS.length - 1].year)}>
                See the flyer on the wall
              </button>
            </section>
            );
          })()}
          {panel === "athlete-profile" && (() => {
            const info = athletePanel();
            return (
            <section className={styles.lockerPanel} aria-label="Athlete profile">
              <p className={styles.eyebrow}>{info.eyebrow}</p>
              <h2 id="world-panel-title">{info.title}</h2>
              <PanelFacts info={info} />
              <PanelActions info={info} close={close} backLabel="Back to the room" />
            </section>
            );
          })()}
          {panelTeam && (
            <section className={styles.lockerPanel} aria-label="Team">
              <p className={styles.eyebrow}>LOCKER ROOM · {panelTeam.league.toUpperCase()}</p>
              <h2 id="world-panel-title">{panelTeam.name}</h2>
              <Image className={styles.lockerCrest} src={panelTeam.crest} alt={`${panelTeam.name} crest`}
                width={160} height={160} style={{background:panelTeam.colors[0]}} />
              <PanelFacts info={teamPanel(panelTeam)} />
              <div className={styles.museumPhotoActions}>
                <button type="button" onClick={close}>Back to the room</button>
                <a href={panelTeam.href} target="_blank" rel="noreferrer">{panelTeam.name} official site ↗</a>
                <span className={styles.lineupPosterStep}>
                  {LOCKER_ROOM_TEAMS.map(t=>(
                    <button key={t.id} type="button" aria-label={t.name} aria-pressed={t.id===panelTeam.id}
                      onClick={()=>open("team:"+t.id)} style={{background:t.colors[0],color:t.colors[1]}}>
                      {t.short.slice(0,3)}
                    </button>
                  ))}
                </span>
              </div>
              <p className={styles.lockerCredit}>{teamPanel(panelTeam).credit}</p>
              <p className={styles.panelHint}>← → step between teams · Esc closes</p>
            </section>
          )}
          {panelSport && (
            <section className={styles.lockerPanel} aria-label="Sport">
              <p className={styles.eyebrow}>LOCKER ROOM</p>
              <h2 id="world-panel-title" style={{color:panelSport.color}}>{panelSport.name}</h2>
              <PanelFacts info={sportPanel(panelSport)} />
              <div className={styles.museumPhotoActions}>
                <button type="button" onClick={close}>Back to the room</button>
                {panelSport.play && (
                  <button type="button" onClick={()=>{
                    const play=panelSport.play!;
                    setActivity(play.activity);
                    setCommand(prev=>({region:play.region,serial:(prev?.serial??0)+1,activity:play.activity}));
                    trigger.current=null;close();
                    requestAnimationFrame(()=>worldRoot.current?.querySelector("canvas")?.focus({preventScroll:true}));
                  }}>Play it on the island</button>
                )}
                <Link href={panelSport.highlights.href} prefetch={false}>{panelSport.highlights.label}</Link>
                <Link href={`/athlete#sport-${panelSport.id}`} prefetch={false}>Athlete profile</Link>
                <span className={styles.lineupPosterStep}>
                  <button type="button" aria-label="Previous sport"
                    disabled={LOCKER_SPORTS.indexOf(panelSport) <= 0}
                    onClick={() => open("locker:" + LOCKER_SPORTS[LOCKER_SPORTS.indexOf(panelSport) - 1].id)}>←</button>
                  <button type="button" aria-label="Next sport"
                    disabled={LOCKER_SPORTS.indexOf(panelSport) >= LOCKER_SPORTS.length - 1}
                    onClick={() => open("locker:" + LOCKER_SPORTS[LOCKER_SPORTS.indexOf(panelSport) + 1].id)}>→</button>
                </span>
              </div>
              <p className={styles.panelHint}>← → step between lockers · Esc closes</p>
            </section>
          )}
          {panelTrophy && (
            <section className={styles.lockerPanel} aria-label="Result">
              <p className={styles.eyebrow}>LOCKER ROOM{panelTrophy.year ? ` · ${panelTrophy.year}` : ""}</p>
              <h2 id="world-panel-title">{panelTrophy.title}</h2>
              {panelTrophy.detail && <p>{panelTrophy.detail}</p>}
              <div className={styles.museumPhotoActions}>
                <button type="button" onClick={close}>Back to the room</button>
              </div>
            </section>
          )}
          {museumPhoto && (
            <section className={styles.museumPhotoInspection} aria-label="Museum photograph inspection">
              <p className={styles.eyebrow}>SUBMERGED PHOTO MUSEUM · {museumPhoto.id}</p>
              <h2 id="world-panel-title">{museumPhoto.title ?? "From the visual archive"}</h2>
              <Image
                className={styles.museumPhotoImage}
                src={museumPhoto.src}
                alt={museumPhoto.alt}
                width={museumPhoto.width}
                height={museumPhoto.height}
                sizes="(max-width: 760px) 92vw, 1000px"
              />
              <p className={styles.photoCaption}>{museumPhoto.location} · {museumPhoto.alt}</p>
              <div className={styles.museumPhotoActions}>
                <button type="button" onClick={close}>Return to the gallery</button>
                <Link href={photoArchiveHref(museumPhoto.id)} prefetch={false}>
                  View in photography archive
                </Link>
              </div>
            </section>
          )}
          {photo && (
            <>
              <h2 id="world-panel-title">{caption?.title ?? "Sloth · rainforest"}</h2>
              <Image
                className={styles.memoryPhoto}
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 900px) 92vw, 1000px"
              />
              <p className={styles.photoCaption}>
                <a href={photo.mapUrl} target="_blank" rel="noopener noreferrer"
                   aria-label={`Open ${photo.location} on Google Maps`}>
                  {photo.location} ↗
                </a>
              </p>
              <div className={styles.panelLinks}>
                {cairnPhotoReturn && (
                  <button type="button" onClick={()=>setPanel(cairnPhotoReturn)}>
                    Back to {REGIONS.find(r=>r.id===cairnPhotoReturn)?.name} story
                  </button>
                )}
                <Link prefetch={false} href="/photography">Photography</Link>
              </div>
            </>
          )}

          {panel === "sloth-portrait" && !photo && (
            <>
              <h2 id="world-panel-title">A sloth in the canopy.</h2>
              <p className={styles.panelIntro}>
                Inspired by a real sloth photograph: a pale face with a dark
                eye mask, long gray-beige fur, and one extended forelimb
                wrapped around a rainforest trunk.
              </p>
              <Link href="/photography" prefetch={false}>My photography</Link>
              <button onClick={close}>Return to the forest</button>
            </>
          )}
          {trident && (
            <>
              <h2 id="world-panel-title">{trident.title}</h2>
              {trident.id === "trident-lagoon" ? (
                <>
                  <a className={styles.geiselPhoto} href={GEISEL_SOURCE}
                     target="_blank" rel="noopener noreferrer"
                     aria-label="View Geisel Library lightning photograph">
                    <Image src={GEISEL_PHOTO} width={700} height={300}
                       unoptimized priority={false}
                       sizes="(max-width: 900px) 92vw, 1000px"
                       alt="Geisel Library at UC San Diego under a sky of lightning at night." />
                    <span>View photo ↗</span>
                  </a>
                  <p className={styles.geiselCredit}>
                    Geisel Library · Photo: <a href={GEISEL_SOURCE} target="_blank"
                      rel="noopener noreferrer">Erik Jepsen / UC San Diego</a>
                  </p>
                </>
              ) : (
                <div className={styles.panelLinks}>
                  <Link href={trident.href} prefetch={false}>Explore</Link>
                </div>
              )}
              <button className={styles.geiselReturn} onClick={close}>Continue diving</button>
            </>
          )}
          {panel === "paper-archive" && <><h2 id="world-panel-title">Paper Archive.</h2><div className={styles.projectList}>{content.publications.map(p=><Link key={p.id} href={p.href} prefetch={false}><h3>{p.title}</h3>{p.year && <span>{p.year}</span>}</Link>)}</div><Link prefetch={false} href="/publications">Explore publications</Link></>}
          {panel === "secret" && (
            <>
              <h2 id="world-panel-title">Shasta.</h2>
              <p className={styles.panelIntro}>Sunset overlook.</p>
              <Image
                className={styles.secretPhoto}
                src="/visual-archive/web/photo-042.webp"
                alt="White dog sitting at a sunset overlook above dark hills and coastline."
                width={1800}
                height={1350}
                sizes="(max-width: 600px) 85vw, 400px"
              />
              <Link prefetch={false} href="/photography">
                Photography
              </Link>
            </>
          )}
        </div>
      </dialog>
      <noscript>
        <nav className={styles.noScript} aria-label="Browse without JavaScript">
          <p>
            Sidharth Hulyalkar · neuroscience, engineering, and the outdoors.
          </p>
          {LINKS.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </noscript>
    </div>
  );
}
