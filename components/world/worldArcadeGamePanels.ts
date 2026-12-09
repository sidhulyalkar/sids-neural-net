import * as THREE from "three/src/Three.Core.js";
import {
  ARCADE_GAME_SHOWCASE, SHOWCASE_PANEL, showcasePanelSlots, type GameShowcase, type ShowcasePanel,
} from "@/lib/world/arcadeGameShowcase";

/**
 * Description boards beside each arcade game bay: four per game, from the project READMEs.
 * Each board is a clickable mesh (discovery "game-panel:<game>:<panel>") that opens the game's card.
 */
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

function wrap(c: CanvasRenderingContext2D, text: string, width: number) {
  const words = text.split(/\s+/), lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (c.measureText(next).width > width && line) {lines.push(line); line = word;}
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws one board; text sizes shrink until everything fits. */
export function paintShowcasePanel(c: CanvasRenderingContext2D, game: GameShowcase, panel: ShowcasePanel,
  index: number, w: number, h: number) {
  const pad = w * .085, inner = w - pad * 2;
  c.clearRect(0, 0, w, h);
  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#17232a"); bg.addColorStop(1, "#0d1519");
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = game.accent; c.fillRect(0, 0, w, h * .012);
  c.strokeStyle = game.accent + "66"; c.lineWidth = 4; c.strokeRect(10, 10, w - 20, h - 20);
  for (let scale = 1; scale > .5; scale -= .05) {
    const kickerSize = 28 * scale * w / 768, titleSize = 74 * scale * w / 768, bodySize = 41 * scale * w / 768;
    c.font = `600 ${kickerSize}px ${SANS}`;
    const kicker = `${String(index + 1).padStart(2, "0")} · ${panel.kicker.toUpperCase()}`;
    c.font = `800 ${titleSize}px ${SANS}`;
    const titleLines = wrap(c, panel.title, inner);
    c.font = `400 ${bodySize}px ${SANS}`;
    const bodyLines = panel.lines.map((l) => wrap(c, l, inner - bodySize * 1.1));
    const statSize = 36 * scale * w / 768;
    const total = pad * 1.2 + kickerSize * 1.9 + titleLines.length * titleSize * 1.08 + titleSize * .55 +
      bodyLines.reduce((n, l) => n + l.length * bodySize * 1.32 + bodySize * .55, 0) +
      (panel.stat ? statSize * 2.4 : 0) + kickerSize * 2.6 + pad;
    if (total > h && scale > .55) continue;
    let y = pad * 1.2 + kickerSize;
    c.textBaseline = "alphabetic";
    c.font = `600 ${kickerSize}px ${SANS}`; c.fillStyle = game.accent;
    c.fillText(kicker, pad, y);
    y += kickerSize * .9 + titleSize;
    c.font = `800 ${titleSize}px ${SANS}`; c.fillStyle = "#f6f1e6";
    for (const line of titleLines) {c.fillText(line, pad, y); y += titleSize * 1.08;}
    y += titleSize * .1;
    c.fillStyle = game.ink; c.fillRect(pad, y - titleSize * .45, inner * .22, Math.max(3, h * .004));
    y += titleSize * .3;
    c.font = `400 ${bodySize}px ${SANS}`;
    for (const lines of bodyLines) {
      c.fillStyle = game.accent;
      c.beginPath(); c.arc(pad + bodySize * .28, y - bodySize * .33, bodySize * .16, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#d9e2e2";
      for (const line of lines) {c.fillText(line, pad + bodySize * 1.1, y); y += bodySize * 1.32;}
      y += bodySize * .55;
    }
    if (panel.stat) {
      c.font = `700 ${statSize}px ${SANS}`; c.fillStyle = game.accent;
      c.fillText(panel.stat, pad, h - pad - kickerSize * 2.4);
    }
    c.font = `600 ${kickerSize}px ${SANS}`; c.fillStyle = "#8ea3a6";
    c.fillText(game.title.toUpperCase(), pad, h - pad);
    return scale;
  }
  return 0;
}

export function createArcadeGamePanels(scene: THREE.Scene) {
  const slots = showcasePanelSlots();
  const root = new THREE.Group(); root.name = "arcade-game-description-panels";
  const P = SHOWCASE_PANEL;
  const boardGeo = new THREE.BoxGeometry(P.width + .06, P.height + .06, .05);
  const faceGeo = new THREE.PlaneGeometry(P.width, P.height);
  const frame = new THREE.MeshStandardMaterial({color: "#22292c", roughness: .6, metalness: .4});
  const materials: THREE.Material[] = [frame];
  const textures: THREE.Texture[] = [];
  const targets: THREE.Mesh[] = [];
  for (const slot of slots) {
    const game = ARCADE_GAME_SHOWCASE.find((g) => g.gameIndex === slot.gameIndex)!;
    const canvas = document.createElement("canvas");
    canvas.width = 768; canvas.height = Math.round(768 * P.height / P.width);
    const c = canvas.getContext("2d");
    if (!c) throw Error("panel canvas unavailable");
    paintShowcasePanel(c, game, game.panels[slot.panel], slot.panel, canvas.width, canvas.height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.generateMipmaps = true; texture.minFilter = THREE.LinearMipmapLinearFilter;
    textures.push(texture);
    const material = new THREE.MeshStandardMaterial({
      map: texture, roughness: .75, emissive: new THREE.Color("#ffffff"), emissiveMap: texture, emissiveIntensity: .55,
    });
    materials.push(material);
    const board = new THREE.Mesh(boardGeo, frame);
    board.position.set(slot.centre.x - slot.normal.x * .02, slot.centre.y, slot.centre.z - slot.normal.z * .02);
    board.rotation.y = slot.yaw;
    board.raycast = () => {};
    root.add(board);
    const face = new THREE.Mesh(faceGeo, material);
    face.position.set(slot.centre.x + slot.normal.x * .007, slot.centre.y, slot.centre.z + slot.normal.z * .007);
    face.rotation.y = slot.yaw;
    face.name = slot.id;
    face.userData.discovery = slot.id;
    root.add(face);
    targets.push(face);
  }
  scene.add(root);
  return {
    root, targets, slots,
    slotFor: (id: string) => slots.find((s) => s.id === id) ?? null,
    dispose() {
      scene.remove(root);
      boardGeo.dispose(); faceGeo.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      root.clear();
    },
  };
}
