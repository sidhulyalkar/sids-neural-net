import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw new Error('Set PLAYWRIGHT_MODULE_ROOT to the installed playwright package directory.');
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const base = process.env.WORLD_BASE_URL || 'http://127.0.0.1:3000';
const output = process.env.WORLD_AUDIT_DIR || 'artifacts/world';
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.WORLD_BROWSER_EXECUTABLE ? { executablePath: process.env.WORLD_BROWSER_EXECUTABLE } : {}),
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const results = [], errors = [];
let diagnostics;
let activePage;
async function screenshot(page, name) { await page.screenshot({ path: path.join(output, `${name}.png`) }); }
async function enterLagoonWater(page) {
  // Slow software WebGL can advance fewer than two simulated seconds in a
  // 12-second timeout. Observe the true first water-entry frame in-page.
  await page.locator('canvas').evaluate(c=>{
    const record={seen:false,phases:[],entryAt:null};
    c.__lagoonEntry=record;
    const observer=new MutationObserver(()=>{
      const phase=c.dataset.aquatic??'unknown';
      if(record.phases.at(-1)!==phase)record.phases.push(phase);
      if(phase==='surface'&&!record.seen){
        record.seen=true;record.entryAt=c.dataset.player??null;
        window.dispatchEvent(new KeyboardEvent('keyup',
          {key:'w',code:'KeyW',bubbles:true}));
        observer.disconnect();
      }
    });
    c.__lagoonObserver=observer;
    observer.observe(c,{attributes:true,attributeFilter:['data-aquatic']});
  });
  await page.keyboard.press('Space');
  await page.keyboard.down('w');
  try{
    await page.waitForFunction(()=>
      document.querySelector('canvas')?.__lagoonEntry?.seen===true,
      null,{timeout:45000,polling:'raf'});
  }catch(error){
    const state=await page.locator('canvas').evaluate(c=>({
      record:c.__lagoonEntry,player:c.dataset.player,
      aquatic:c.dataset.aquatic,airborne:c.dataset.airborne,
      zone:c.dataset.reefZone,frameP95:c.dataset.frameP95,
    }));
    fs.writeFileSync(path.join(output,'lagoon-entry-failure.json'),
      JSON.stringify({state,error:String(error)},null,2)+'\n');
    await screenshot(page,'lagoon-entry-failure');
    throw error;
  }finally{
    await page.keyboard.up('w');
    await page.locator('canvas').evaluate(c=>c.__lagoonObserver?.disconnect())
      .catch(()=>{});
  }
  const entry=await page.locator('canvas').evaluate(c=>c.__lagoonEntry);
  assert.ok(entry.entryAt,'Lagoon jump must physically reach open water');
  assert.equal(await page.locator('canvas').getAttribute('data-aquatic'),'surface');
  return entry;
}
async function returnToShore(page, label) {
  // Observe the rendered world on the page side, not a 150ms/300ms remote
  // polling loop. SwiftShader frames can be slow enough to miss a brief
  // land transition while the test keeps holding the reverse key.
  await page.locator('canvas').evaluate(c => {
    const evidence={seen:false,transitions:[],landedAt:null};
    c.__shoreReturn=evidence;
    const observer=new MutationObserver(()=>{
      const mode=c.dataset.aquatic??'unknown';
      if(evidence.transitions.at(-1)!==mode) evidence.transitions.push(mode);
      if(mode==='land'&&!evidence.seen) {
        evidence.seen=true;
        evidence.landedAt=c.dataset.player??'';
        // The game listens to keyup on window. Clear the held swim input
        // in the SAME rendering turn as the shore collision, before another
        // simulation tick might walk back across the narrow shoreline.
        window.dispatchEvent(new KeyboardEvent('keyup',{
          key:'s',code:'KeyS',bubbles:true,
        }));
        observer.disconnect();
      }
    });
    c.__shoreObserver=observer;
    observer.observe(c,{attributes:true,attributeFilter:['data-aquatic']});
  });
  await page.keyboard.down('s');
  let evidence;
  try {
    await page.waitForFunction(() =>
      document.querySelector('canvas')?.__shoreReturn?.seen===true,
    null,{timeout:45000,polling:'raf'});
    evidence=await page.locator('canvas').evaluate(c=>c.__shoreReturn);
  } finally {
    await page.keyboard.up('s');
    await page.locator('canvas').evaluate(c=>c.__shoreObserver?.disconnect())
      .catch(()=>{});
  }
  assert.ok(evidence?.landedAt,
    label+' must physically reach a valid shore position: '+JSON.stringify(evidence));
  await page.waitForTimeout(650);
  const final=await page.locator('canvas').evaluate(c=>({
    aquatic:c.dataset.aquatic,player:c.dataset.player,
  }));
  assert.equal(final.aquatic,'land',
    label+' must remain on shore after movement release: '+
    JSON.stringify({evidence,final}));
  return {label,...evidence,final};
}
async function waitForScene(page) {
  // A canvas element alone is insufficient evidence that the scene has rendered.
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.drawCalls) > 0);
}
try {
  const page = activePage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', error => errors.push(error.message));
  const auditUrl=new URL(base);auditUrl.searchParams.set("world-render-audit","1");
  await page.goto(auditUrl.href);
  assert.equal(await page.getByRole('link', { name: 'View site', exact: true }).getAttribute('href'), '/');
  assert.equal(await page.getByRole('link', { name: 'Get to know me', exact: true }).getAttribute('href'), '/about');
  assert.equal(await page.getByRole('heading', { name: 'Welcome to Sid’s iLand', exact: true }).count(), 1);
  assert.equal(await page.getByRole('link', { name: 'Sid Hulyalkar', exact: true }).getAttribute('href'), '/');
  assert.equal(await page.getByText('CALIFORNIA, IN MIND').count(), 0);
  assert.equal(await page.getByText('Brains, machines,').count(), 0);
  assert.equal(await page.getByText('Neuroscience & engineering').count(), 0);
  await waitForScene(page);
  assert.equal(await page.locator('canvas').getAttribute('data-carved-games'), '3');
  assert.equal(await page.locator('canvas').getAttribute('data-reef-species'), '8');
  assert.equal(await page.locator('canvas').getAttribute('data-lagoon-species'), '8');
  assert.equal(await page.locator('canvas').getAttribute('data-land-wildlife'), '14');
  assert.equal(await page.locator('canvas').getAttribute('data-land-wildlife-style'), 'anatomical-v4');
  assert.equal(await page.locator('canvas').getAttribute('data-marine-wildlife-style'), 'anatomical-v3');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-sex'), 'male');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-profile'), 'husky-mix:lean-athletic');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-tail-parts'), '6');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-eye'), '#a87942');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-nose'), '#95645b');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-profile-version'), 'photo-profile-v4-almond-eyes');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-tail-style'), 'continuous-relaxed-plume');
  assert.equal(await page.locator('canvas').getAttribute('data-shasta-harness'), 'false');
  const lap=Number(await page.locator('canvas').getAttribute('data-desert-lap-length'));
  assert.ok(lap>300&&lap<330,`expanded Joshua lap ${lap}`);
  assert.equal(await page.locator('canvas').getAttribute('data-desert-gap-count'),'2');
  assert.equal(await page.locator('canvas').getAttribute('data-desert-bypasses'),'2');
  assert.equal(await page.locator('canvas').getAttribute('data-schooling-fish'),'84');
  assert.equal(await page.locator('canvas').getAttribute('data-golden-tridents'),'3');
  await screenshot(page, 'desktop-welcome');
  await page.getByRole('button', { name: 'Explore world', exact: true }).click();
  const before = await page.locator('canvas').getAttribute('data-player');
  const beforeDogDistance = Number(await page.locator('canvas').getAttribute('data-dog-distance-traveled'));
  await page.keyboard.down('w');
  await page.waitForTimeout(1400);
  await page.keyboard.up('w');
  await page.waitForFunction(old => document.querySelector('canvas')?.dataset.player !== old, before);
  await page.waitForFunction(
    () => Number(document.querySelector('canvas')?.dataset.dogMaxMoveBlend) > 0.15,
    null,
    { timeout: 4000 },
  );
  const dogMotion = await page.locator('canvas').evaluate(c => ({
    maxYawStep: Number(c.dataset.dogMaxYawStep),
    maxYStep: Number(c.dataset.dogMaxYStep),
    maxBlend: Number(c.dataset.dogMaxMoveBlend),
    maxAcceleration: Number(c.dataset.dogMaxAcceleration),
    targetSwitches: Number(c.dataset.dogTargetSwitches),
    speed: Number(c.dataset.dogSpeed),
    phase: Number(c.dataset.dogGaitPhase),
    distance: Number(c.dataset.dogDistanceTraveled),
  }));
  assert.ok(dogMotion.maxYawStep <= 0.19, `Shasta max frame yaw step ${dogMotion.maxYawStep}`);
  assert.ok(dogMotion.maxYStep < 0.16, `Shasta max frame height step ${dogMotion.maxYStep}`);
  assert.ok(dogMotion.maxBlend > 0.15, `Shasta max gait blend ${dogMotion.maxBlend}`);
  assert.ok(dogMotion.maxAcceleration < 15.5, `Shasta max acceleration ${dogMotion.maxAcceleration}`);
  assert.ok(dogMotion.targetSwitches <= 1, `Shasta curiosity target switches ${dogMotion.targetSwitches}`);
  assert.ok(Number.isFinite(dogMotion.speed));
  assert.ok(Number.isFinite(dogMotion.phase) &&
    dogMotion.phase >= 0 && dogMotion.phase < Math.PI*2,
    'Gait phase remains finite and wraps within one stride');
  assert.ok(dogMotion.distance > beforeDogDistance + .05,
    'Shasta advances along the ground instead of cycling in place');
  results.push('Keyboard walking changes player position');
  results.push('Shasta follow gait uses smooth acceleration, stable curiosity and articulated distance-phased motion');
  results.push('Shasta character profile uses male identity, natural coat geometry without harness/brow bulges, amber eyes, pink-brown nose and a continuous relaxed plume tail');
  results.push('Land wildlife uses anatomical-v4 silhouettes with eyes, grounded legs, species-specific muzzles/beaks, ears and tails');
  results.push('Marine wildlife uses anatomical-v3 fish fins, smooth ray/shark bodies and stronger facial cues');
  for (const [name, prompt, title] of [
    ['01 Redwood grove A little about me', 'Redwood grove', 'Redwood grove.'],
    ['02 Granite ridge Things I build', 'Granite ridge', 'Granite ridge.'],
    // Navigation says Mystic grove; its editorial modal heading is Strange grove.
    ['03 Mystic grove Things I explore', 'Mystic grove', 'Strange grove.'],
    ['04 Wild coast Cold-water coast', 'Wild coast', 'Wild coast.'],
    ['05 Lagoon reef South Pacific reef', 'Lagoon reef', 'Lagoon reef.'],
    ['06 Fern falls Follow the water', 'Fern falls', 'Fern falls.'],
    ['07 Submerged Moss Canyon Swim through a living reef passage', 'Submerged Moss Canyon', 'Submerged Moss Canyon.'],
    ['08 Arcade cavern Play my games', 'Arcade cavern', 'Arcade cavern.'],
    ['09 Joshua basin Granite and desert trails', 'Joshua basin', 'Joshua basin.'],
    ['10 Rainforest Canopy to coast', 'Rainforest', 'Rainforest.'],
    ['11 North shore Skimboarding · Shore break', 'North shore', 'North shore.'],
  ]) {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('button', { name, exact: true }).click();

    if (name.startsWith('08')) {
      const carvedTitles = ['Stretchicorn', 'uniRico', 'Unicorn Stampede'];
      assert.equal(await page.locator('canvas').getAttribute('data-cave-style'), 'backside-mountain-tunnel');
      assert.equal(await page.locator('canvas').getAttribute('data-cave-lantern'), 'true');
      assert.equal(await page.locator('canvas').getAttribute('data-cave-game-panels'), '3');
      assert.equal(await page.locator('canvas').getAttribute('data-cave-sealed'), 'true');
      assert.equal(await page.locator('canvas').getAttribute('data-cave-vegetation-clear'), 'true');
      assert.equal(await page.locator('canvas').getAttribute('data-cave-terrain-carved'), 'true');
      assert.notEqual(await page.locator('canvas').getAttribute('data-cave-inside'), 'true');
      await page.waitForTimeout(2200);
      const caveApproachCameraDistance = Number(
        await page.locator('canvas').getAttribute('data-camera-distance'),
      );
      assert.ok(
        caveApproachCameraDistance > 4.5 && caveApproachCameraDistance < 9.5,
        `Arcade cave approach camera distance ${caveApproachCameraDistance}`,
      );
      await screenshot(page, 'region-08-entrance');

      // V3 removed the obstructive solid baffle. Walk the open centerline:
      // the old lateral detour would stall at the cave sidewall and time out.
      const walkUntil = async (key, axis, target, greater) => {
        await page.keyboard.down(key);
        try {
          await page.waitForFunction(({axis,target,greater})=>{
            const p=(document.querySelector('canvas')?.dataset.player??'').split(',').map(Number);
            return greater?p[axis]>=target:p[axis]<=target;
          },{axis,target,greater},{timeout:110000});
          // The full-site audit runs Chromium on SwiftShader. Movement is
          // simulation-frame-bound, so real-world 22s is insufficient for
          // a 9m corridor despite valid running controls. Use the same
          // bounded 110s limit as the focused Arcade Cavern browser test.
        } finally {await page.keyboard.up(key);}
      };
      await walkUntil('w',1,-77,true);
      await walkUntil('w',1,-67.2,true);
      const clearPath=await page.locator('canvas').getAttribute('data-player');
      const [crossTrack]=String(clearPath).split(',').map(Number);
      assert.ok(Math.abs(crossTrack-16)<1.4,
        'Arcade entry must not require an invisible lateral baffle detour');
      await page.waitForFunction(
        () => document.querySelector('canvas')?.dataset.gazeGame?.startsWith('game:'),
        null,
        { timeout: 15000 },
      );
      assert.equal(
        await page.locator('canvas').getAttribute('data-cave-chamber'),
        'true',
      );
      assert.equal(
        await page.locator('canvas').getAttribute('data-cave-camera-clear'),
        'true',
      );
      // A true caveDogClear value is vacuously possible when the wait
      // behavior never starts. First prove Shasta actually entered his
      // cave-entrance behavior, then qualify physical clearance.
      await page.waitForFunction(
        () => document.querySelector('canvas')?.dataset.dogCuriosity === 'cave-entrance',
        null,
        { timeout: 9000 },
      );
      await page.waitForFunction(
        () => document.querySelector('canvas')?.dataset.caveDogClear === 'true' &&
          document.querySelector('canvas')?.dataset.dogCuriosity === 'cave-entrance',
        null,
        { timeout: 9000 },
      );
      const gazeId = await page.locator('canvas').getAttribute('data-gaze-game');
      const gazeIndex = Number(gazeId?.slice(5));
      assert.ok(Number.isInteger(gazeIndex) && carvedTitles[gazeIndex]);
      const gazeTitle = carvedTitles[gazeIndex];
      await page.waitForTimeout(350); // Dwell long enough to prove the selection is stable.
      assert.equal(await page.locator('canvas').getAttribute('data-gaze-game'), gazeId);
      await screenshot(page, `region-${name.slice(0, 2)}`);
      await page.keyboard.press('Enter');
      await page.getByRole('heading', { name: gazeTitle, exact: true }).waitFor();
      const directHref = await page.getByRole('link', { name: new RegExp(`Play ${gazeTitle}`) }).getAttribute('href');
      assert.ok(directHref?.startsWith('/arcade/'));
      assert.equal((await page.request.get(new URL(directHref,base).href)).status(), 200);
      await page.keyboard.press('Escape');
      // Side niches must independently select their own canonical game.
      for (const [dragX,index] of [[Math.PI/2/.005,0],[-Math.PI/.005,2]]) {
        await page.mouse.move(700,450);await page.mouse.down();
        await page.mouse.move(700+dragX,450,{steps:12});await page.mouse.up();
        await page.waitForFunction(i=>document.querySelector('canvas')?.dataset.gazeGame===`game:${i}`,index,{timeout:15000});
        await page.keyboard.press('Enter');
        await page.getByRole('heading',{name:carvedTitles[index],exact:true}).waitFor();
        await screenshot(page,`cave-niche-${index}`);
        await page.keyboard.press('Escape');
      }
      await page.keyboard.press('Enter');
      await page.getByRole('button', { name: 'All games', exact: true }).click();
      await page.getByRole('heading', { name: 'Arcade cavern.', exact: true }).waitFor();
      const games = await page.locator('dialog a[href^="/arcade/"]').evaluateAll(links => links.map(a => a.getAttribute('href')));
      assert.equal(games.length, 3);
      for (const href of games) assert.equal((await page.request.get(new URL(href,base).href)).status(), 200);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('dialog').evaluate(d => d.open), false);
      results.push('Arcade cavern lands outside a camera-safe flat backside tunnel, then gaze-selects three spaced carved games under lantern light');
      results.push(`Landmark, discovery, and dismissal: ${name}`);
      continue;
    }

    await page.getByRole('button', { name: new RegExp(prompt) }).waitFor();
    if(name.startsWith('01')||name.startsWith('06')) {
      const expected=name.startsWith('01')?'grove':'waterfall';
      await page.waitForFunction(region=>{
        const d=document.querySelector('canvas')?.dataset;
        return d?.currentRegion===region&&
          d.forestRenderedCameraClear==='true'&&d.forestPlayerFramed==='true';
      },expected,{timeout:25000,polling:'raf'});
    }
    await page.waitForTimeout(1800); // Allow the semantic camera transition to settle for visual review.
    await screenshot(page, `region-${name.slice(0, 2)}`);
    await page.getByRole('button', { name: new RegExp(prompt) }).click();
    await page.getByRole('heading', { name: title, exact: true }).waitFor();
    if (name.startsWith('02') || name.startsWith('03')) {
      const hrefs = await page.locator('dialog a[href^="/projects/"]').evaluateAll(links => links.map(link => link.getAttribute('href')));
      assert.equal(hrefs.length, 3);
      for (const href of hrefs) assert.equal((await page.request.get(new URL(href,base).href)).status(), 200, href);
    }
    if (name.startsWith('04')) for (const memory of ['Wet beach', 'Coastal flowers', 'Shasta · trail', 'Shasta · beach']) {
      await page.getByRole('button', { name: new RegExp(memory) }).click();
      await page.getByRole('heading', { name: memory, exact: true }).waitFor();
      await page.waitForFunction(() => { const img = document.querySelector('dialog img'); return img?.complete && img.naturalWidth > 0; });
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: new RegExp(prompt) }).click();
    }
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog').evaluate(d => d.open), false);
    results.push(`Landmark, discovery, and dismissal: ${name}`);
  }
  for (const [name, mode] of [['Trail running', 'run'], ['Skateboarding', 'skate'], ['Mountain biking', 'bike'], ['Skiing', 'ski'], ['Bouldering', 'boulder']]) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.waitForFunction(() => document.activeElement?.tagName === 'CANVAS');
    console.log(`Checking activity: ${mode}`);
    await page.waitForFunction(mode => document.querySelector('canvas')?.dataset.activity === mode, mode);
    if (mode === 'ski') {
      await page.waitForFunction(() => document.querySelector('canvas')?.dataset.snowing === 'true');
      results.push('Ski mode keeps snowfall active around the explorer');
    }
    await screenshot(page, `activity-${mode}`);
    if (mode === 'boulder') {
      const beforeHeight = Number(await page.locator('canvas').getAttribute('data-height'));
      await page.getByRole('button', { name: 'Climb · Space', exact: true }).click();
      await page.waitForFunction(h => Number(document.querySelector('canvas')?.dataset.height) > h + 0.8, beforeHeight);
      results.push('Boulder action climbs a real ledge');
    } else {
      await page.keyboard.press('Space');
      await page.waitForFunction(() => document.querySelector('canvas')?.dataset.airborne === 'true',null,{timeout:18000});
      await page.waitForFunction(() => document.querySelector('canvas')?.dataset.airborne === 'false');
    }
  }
  results.push('Five activity modes equip correctly; their actions work');
  assert.equal(await page.locator('canvas').getAttribute('data-coral-forms'),'9');
  assert.equal(await page.locator('canvas').getAttribute('data-water-source'),'snowmelt');

  // The redwood grove is no longer the skatepark starting line. The legacy
  // smoke test previously held W waiting for the grove-log grind from an old
  // spawn and timed out after the meadow park was integrated. Check the real
  // authored skatepark and an actual landed assisted trick here; dedicated
  // skatepark browser QA verifies its ramps, grinds, bowls and moving lines.
  await page.getByRole('button', { name: 'Skateboarding', exact: true }).click();
  await page.getByRole('button', { name: 'Show sport shortcuts' }).click();
  await page.getByRole('button', { name: 'Skatepark', exact: true }).click();
  await page.waitForFunction(() => {
    const d=document.querySelector('canvas')?.dataset;
    return d?.skatePark==='true' && d?.activity==='skate' && d?.skimPhase==='off';
  },null,{timeout:15000});
  await page.locator('canvas').focus();
  const priorResult=Number(await page.locator('canvas').getAttribute('data-skate-result-serial'))||0;
  await page.keyboard.press('Space');
  await page.waitForFunction(serial => {
    const d=document.querySelector('canvas')?.dataset;
    return Number(d?.skateResultSerial)>serial && d?.skateTrick==='' &&
      Number(d?.skateScore)>0 && d?.skatePark==='true';
  },priorResult,{timeout:26000});
  await screenshot(page,'activity-redwood-skatepark');
  results.push('Skatepark opens in the integrated south meadow and lands a scored trick');

  // The original Granite Ridge is now the canonical, lighter ski mode.
  // No halfpipe corridor, V3 solver or implicit scored Ski Jump may activate.
  await page.getByRole('button', { name: 'Skiing', exact: true }).click();
  await page.waitForFunction(() => {
    const d=document.querySelector('canvas')?.dataset;
    return d?.activity==="ski" && d.bigAirPhase==="idle" &&
      d.mountainHalfpipe==="absent" && d.mountainHalfpipeTriangles==="0";
  },null,{timeout:45000});
  const classicStart=(await page.locator("canvas").getAttribute("data-player")).split(",").map(Number);
  assert.ok(Math.abs(classicStart[0]-8)<.25&&Math.abs(classicStart[1]+54)<.25,
    "Skiing must begin on the original Granite Ridge shoulder");
  assert.equal(await page.locator("canvas").getAttribute("data-ski-ride-phase"),"");
  assert.equal(await page.locator("canvas").getAttribute("data-mountain-ski-jump-authorized"),"false");
  await page.locator("canvas").focus();
  await page.keyboard.down("w");
  try{
    await page.waitForFunction(startZ=>{
      const p=document.querySelector("canvas")?.dataset.player?.split(",").map(Number);
      return p?.length===2&&p.every(Number.isFinite)&&p[1]>startZ+.75;
    },classicStart[1],{timeout:70000,polling:"raf"});
  }finally{await page.keyboard.up("w")}
  assert.equal(await page.locator("canvas").getAttribute("data-big-air-phase"),"idle");
  assert.equal(await page.locator("canvas").getAttribute("data-mountain-ski-jump-authorized"),"false");
  await screenshot(page,"activity-granite-classic-ski");
  results.push("Original Granite Ridge ski descent is playable; no halfpipe, advanced solver or unrequested Ski Jump");

  // Reproduce the original steep-terrain failure mode on Granite Ridge. The rendered
  // gear root must stay above support terrain while pitch/roll remain finite.
  await page.getByRole('button', { name: 'Mountain biking', exact: true }).click();
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: '02 Granite ridge Things I build', exact: true }).click();
  await page.waitForFunction(() => document.activeElement?.tagName === 'CANVAS');
  for (const [name, mode] of [['Mountain biking', 'bike'], ['Skateboarding', 'skate']]) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.waitForFunction(expected => document.querySelector('canvas')?.dataset.activity === expected, mode);
    if(mode==="bike"){
      await page.waitForFunction(()=>{
        const d=document.querySelector("canvas")?.dataset;
        return d?.bikeCameraSightlineClear==="true"&&d.bikePlayerFramed==="true";
      },null,{timeout:30000,polling:"raf"});
      await screenshot(page,"activity-mountain-bike-camera-clear");
      results.push("Mountain bike camera clears the snow ridge and keeps the actual rider framed");
    }
    await page.keyboard.down('w');
    await page.waitForTimeout(1000);
    await page.keyboard.up('w');
    const contact = await page.locator('canvas').evaluate(c => ({
      clearance: Number(c.dataset.gearClearance),
      pitch: Number(c.dataset.surfacePitch),
      roll: Number(c.dataset.surfaceRoll),
      riderSeatError: Number(c.dataset.riderSeatError),
    }));
    assert.ok(contact.clearance >= 0.05, `${mode} clearance ${contact.clearance}`);
    assert.ok(Number.isFinite(contact.pitch) && Math.abs(contact.pitch) < 1.2, `${mode} pitch ${contact.pitch}`);
    assert.ok(Number.isFinite(contact.roll) && Math.abs(contact.roll) < 1.2, `${mode} roll ${contact.roll}`);
    if (mode === 'bike')
      assert.ok(contact.riderSeatError < 0.03, `bike rider seat error ${contact.riderSeatError}`);
  }
  results.push('Bike and skateboard stay surface-supported on Granite Ridge');

  // Qualify the full land -> surface snorkel -> dive -> surface -> shore loop.
  await page.getByRole('button', { name: 'Trail running', exact: true }).click();
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: '04 Wild coast Cold-water coast', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'land');
  await page.waitForFunction(() => document.activeElement?.tagName === 'CANVAS');

  // Enter the ocean through the actual jump path, not only by stepping across the
  // shoreline. This guards the airborne -> water -> snorkeling transition.
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.airborne === 'true');
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(
      () => document.querySelector('canvas')?.dataset.aquatic === 'surface',
      null,
      { timeout: 12000 },
    );
  } finally {
    await page.keyboard.up('w');
  }
  results.push('Jumping from shore transitions cleanly into snorkeling');
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.surfacePitch) > 1.42);
  assert.equal(await page.locator('canvas').getAttribute('data-reef'), 'true');
  await page.getByText('Snorkeling', { exact: true }).waitFor();
  await screenshot(page, 'activity-snorkel');
  await page.getByRole('button', { name: 'Dive', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'dive');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.cameraWater === 'true');
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.cameraDistance) >= 6);
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.surfacePitch) > 1.25);
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.depth) > 0.45);
  const initialDepth = Number(await page.locator('canvas').getAttribute('data-depth'));
  const initialMaxDepth = Number(await page.locator('canvas').getAttribute('data-max-depth'));
  assert.ok(initialMaxDepth >= initialDepth);

  // The entry shelf is intentionally shallow. Swim offshore until local bathymetry
  // actually permits a deeper dive, then qualify the Deeper control.
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(
      depth => Number(document.querySelector('canvas')?.dataset.maxDepth) > depth + 0.45,
      initialDepth,
      // Software WebGL can spend >600 ms per frame. Keep the depth criterion.
      { timeout: 30000, polling: "raf" },
    );
  } finally {
    await page.keyboard.up('w');
  }
  await page.getByRole('button', { name: 'Deeper', exact: true }).click();
  await page.waitForFunction(
    depth => Number(document.querySelector('canvas')?.dataset.depth) > depth + 0.2,
    initialDepth,
    { timeout: 8000 },
  );
  await page.waitForFunction(() => {
    const d=document.querySelector('canvas')?.dataset;
    return d?.aquatic==='dive'&&Number(d.underwaterDrawCalls)>0&&
      Number(d.underwaterDecorCulled)>0;
  },null,{timeout:10000});
  const diveDrawCalls=Number(await page.locator('canvas').getAttribute('data-underwater-draw-calls'));
  assert.ok(diveDrawCalls < 100, `underwater draw calls ${diveDrawCalls}`);
  await screenshot(page, 'activity-dive');
  results.push('Dive pose, framing, reef density and renderer budget stay bounded');
  await page.getByRole('button', { name: 'Surface', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'surface');
  const coastReturn=await returnToShore(page,'West coast');
  results.push('Land, snorkeling, dive depth, surfacing, and shore return all transition cleanly: '+
    JSON.stringify(coastReturn.transitions));

  // The east-side lagoon is a separate warm-water biome with its own shoreline,
  // atmosphere and batched fauna. Enter it through normal movement as well.
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: '05 Lagoon reef South Pacific reef', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'land');
  await page.waitForFunction(() => document.activeElement?.tagName === 'CANVAS');
  const lagoonEntry=await enterLagoonWater(page);
  results.push('Lagoon shore jump actually enters the reef: '+
    JSON.stringify(lagoonEntry.phases));
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.reefZone === 'lagoon');
  assert.equal(await page.locator('canvas').getAttribute('data-reef'), 'true');
  // The coral garden is intentionally shallow, and Dive itself requires more
  // than 0.8 world units of safe depth. On SwiftShader, movement advances more
  // slowly than wall time, so keep swimming offshore until the real control
  // threshold is satisfied instead of weakening the aquatic safety contract.
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(
      () => Number(document.querySelector('canvas')?.dataset.maxDepth) > 0.82,
      null,
      { timeout: 30000 },
    );
  } finally {
    await page.keyboard.up('w');
  }
  await screenshot(page, 'activity-lagoon-snorkel');
  await page.getByRole('button', { name: 'Dive', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'dive');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.cameraWater === 'true');
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.depth) > 0.35);
  await page.waitForFunction(() => {
    const d=document.querySelector('canvas')?.dataset;
    return d?.aquatic==='dive'&&Number(d.underwaterDrawCalls)>0&&
      Number(d.underwaterDecorCulled)>0;
  },null,{timeout:10000});
  const lagoonDrawCalls=Number(await page.locator('canvas').getAttribute('data-underwater-draw-calls'));
  assert.ok(lagoonDrawCalls < 100, `lagoon draw calls ${lagoonDrawCalls}`);
  await screenshot(page, 'activity-lagoon-dive');
  results.push('East lagoon snorkeling and diving activate only the warm-water reef within renderer budget');
  await page.getByRole('button', { name: 'Surface', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'surface');
  const lagoonReturn=await returnToShore(page,'East lagoon');
  results.push('Lagoon surface-to-shore transition remains stable: '+
    JSON.stringify(lagoonReturn.transitions));

  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: 'Field notes', exact: true }).click();
  assert.equal(await page.locator('dialog a[href^="https://www.nps.gov"]').count(), 4);
  assert.equal(await page.locator('dialog a[href^="https://www.montereybayaquarium.org"]').count(), 8);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  for (let i = 0; i < 24; i++) { await page.keyboard.press('Tab'); assert.equal(await page.evaluate(() => !!document.activeElement.closest('dialog')), true); }
  await page.keyboard.press('Escape'); results.push('Menu keeps keyboard focus and supports Escape');
  // Optional challenges are playable without a new screen or account.
  await page.getByRole('button', { name: 'Mountain biking', exact: true }).click();
  await page.getByRole('button', { name: 'Show sport shortcuts' }).click();
  await page.getByRole('button', { name: 'Bike race', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.trialPhase === 'armed');
  assert.equal(await page.locator('canvas').getAttribute('data-technical-features'), '3-gardens-3-beams');
  await screenshot(page, 'challenge-joshua-start');
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(
      () => document.querySelector('canvas')?.dataset.trialPhase === 'running',
      null, {timeout:9000},
    );
  } finally { await page.keyboard.up('w'); }
  await page.getByRole('complementary', { name: 'Joshua dirt-bike ghost race' })
    .waitFor({state:'visible',timeout:15000});
  await screenshot(page, 'challenge-joshua-timer');
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.trialPhase === 'invalidated');
  results.push('Joshua lap arms at a real start gate, runs on movement and aborts fairly on pause');

  // Ski Big Air: genuine forward approach, bird escorts, sampled distance
  // and safe landing. This uses only ordinary UI + keyboard input.
  await page.getByRole('button',{name:'Skiing',exact:true}).click();
  await page.getByRole('button', { name: 'Show sport shortcuts' }).click();
  await page.getByRole('button', { name: 'Ski jump', exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector('canvas')?.dataset.bigAirPhase === 'armed',
  );
  assert.equal(await page.locator('canvas').getAttribute('data-big-air-birds'),'3');
  const voiceToggle=page.getByRole('button',{name:'Bird distance voice · Off',exact:true});
  await voiceToggle.click();
  assert.equal(await page.getByRole('button',{name:'Bird distance voice · On',exact:true}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Bird distance voice · On',exact:true}).click();
  await page.locator('canvas').focus();
  await screenshot(page,'challenge-alpine-approach');
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(
      () => document.querySelector('canvas')?.dataset.bigAirPhase === 'flying',
      null,{timeout:30000},
    );
  } finally {await page.keyboard.up('w');}
  await page.waitForFunction(
    () => Number(document.querySelector('canvas')?.dataset.bigAirDistance)>11,
    null,{timeout:18000},
  );
  assert.ok((await page.locator('canvas').getAttribute('data-big-air-bird-callout'))?.includes('m'));
  assert.equal(await page.getByRole('complementary',{name:'Alpine Big Air flight'}).count(),1);
  await screenshot(page,'challenge-alpine-macaw-flight');
  await page.waitForFunction(
    () => ['landed','missed'].includes(document.querySelector('canvas')?.dataset.bigAirPhase??''),
    null,{timeout:24000},
  );
  const distance=Number(await page.locator('canvas').getAttribute('data-big-air-distance'));
  assert.equal(await page.locator('canvas').getAttribute('data-big-air-phase'),'landed');
  assert.ok(distance>=28&&distance<85,`flight distance ${distance}`);
  await screenshot(page,'challenge-alpine-landing');
  results.push('Alpine jump launches by skiing, macaws call true flown distances, and downhill receiving slope lands cleanly');

  // World smoke QA: the dedicated disc-golf browser workflow owns the full
  // nine-hole route. Do not retain old four-hole/three-tap controls here.
  await page.getByRole('button', { name: 'Show sport shortcuts' }).click();
  await page.getByRole('button', { name: 'Disc golf', exact: true }).click();
  await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.discGolfPhase==='ready');
  assert.equal(await page.locator('canvas').getAttribute('data-disc-golf-holes'),'9');
  const discHud=page.getByRole('complementary',{name:'Disc golf controls'});
  assert.equal(await discHud.isVisible(),true);
  assert.equal(await page.getByRole('slider',{name:/Slingshot throw/}).isVisible(),true);
  await screenshot(page,'disc-golf-nine-hole-slingshot');
  await discHud.getByRole('button',{name:'Course',exact:true}).click();
  const scorecard=page.getByRole('region',{name:'Nine-hole course and scorecard'});
  assert.equal(await scorecard.isVisible(),true);
  assert.equal(await scorecard.getByRole('group',{name:'Choose hole'})
    .getByRole('button').count(),9);
  await scorecard.getByRole('button',{name:'Close',exact:true}).click();
  await discHud.getByRole('button',{name:'Space · Throw'}).click();
  await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.discGolfLastShot==='accepted',
    null,{timeout:10000});
  await page.waitForFunction(()=>['flying','landed','water','holed'].includes(
    document.querySelector('canvas')?.dataset.discGolfPhase??''),null,{timeout:10000});
  await screenshot(page,'disc-golf-modern-flight');
  await discHud.getByRole('button',{name:'Leave disc golf'}).click();
  await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.discGolfPhase==='off');
  results.push('Nine-hole disc golf slingshot, course selection, throw and exit remain integrated with World');


  // Read a current frame after the game exit, rather than a stale 3-second sample.
  const exitFrame=Number(await page.locator('canvas').getAttribute('data-render-audit-frame'));
  await page.waitForFunction(frame=>Number(document.querySelector('canvas')?.dataset.renderAuditFrame)>=frame+2,exitFrame,{timeout:30000});
  diagnostics = await page.locator('canvas').evaluate(c => ({ ...c.dataset }));
  console.log('Final world render audit:', diagnostics.renderAuditGroups, 'calls:',diagnostics.renderAuditCalls);
  assert.ok(Number(diagnostics.renderAuditCalls) < 100,`Current world draw calls ${diagnostics.renderAuditCalls}; submissions ${diagnostics.renderAuditGroups}`);
  assert.ok(Number(diagnostics.frameP50) > 0);
  assert.ok(Number(diagnostics.frameP95) >= Number(diagnostics.frameP50));
  assert.ok(Number(diagnostics.sampleFrames) > 0);
  assert.ok(Number(diagnostics.dpr) >= 0.75 && Number(diagnostics.dpr) <= 1.5);
  assert.ok(Number(diagnostics.visibleRenderables) > 0);
  if (Number(diagnostics.dpr) <= 0.75 && Number(diagnostics.fps) < 24)
    assert.equal(diagnostics.shadows, 'off');
  results.push('Bounded renderer diagnostics include active-frame percentiles and adaptive quality state');
  await page.locator('canvas').evaluate(c => c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.getByText('The 3D world couldn’t open on this device.').waitFor();
  assert.equal(await page.getByRole('link', { name: 'View site' }).count(), 1);
  results.push('Context loss preserves conventional navigation'); await page.close();

  const reduced = await browser.newPage({ reducedMotion: 'reduce' });
  await reduced.goto(base); await reduced.getByRole('button', { name: 'Open navigation menu' }).click();
  assert.equal(await reduced.locator('canvas').count(), 0);
  results.push('Reduced motion starts without WebGL'); await reduced.close();
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto(base); await mobile.getByRole('button', { name: 'Open navigation menu' }).click();
  assert.equal(await mobile.locator('canvas').count(), 0); await screenshot(mobile, 'mobile-menu');
  await mobile.keyboard.press('Escape'); await screenshot(mobile, 'mobile-welcome');
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await mobile.getByRole('button', { name: 'Explore world', exact: true }).click(); await waitForScene(mobile);
  await screenshot(mobile, 'mobile-world');
  const mobileBefore = await mobile.locator('canvas').getAttribute('data-player');
  await mobile.touchscreen.tap(195, 580);
  await mobile.waitForFunction(old => document.querySelector('canvas')?.dataset.player !== old, mobileBefore);

  // Phone-width aquatic controls must remain visible and tappable, not just fit CSS.
  await mobile.getByRole('button', { name: 'Open navigation menu' }).tap();
  await mobile.getByRole('button', { name: '04 Wild coast Cold-water coast', exact: true }).tap();
  await mobile.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'land');
  await mobile.locator('canvas').focus();
  await mobile.waitForFunction(() => document.activeElement?.tagName === 'CANVAS');
  await mobile.keyboard.down('w');
  try {
    await mobile.waitForFunction(
      () => document.querySelector('canvas')?.dataset.aquatic === 'surface',
      null,
      { timeout: 12000 },
    );
  } finally {
    await mobile.keyboard.up('w');
  }
  const diveButton = mobile.getByRole('button', { name: 'Dive', exact: true });
  assert.equal(await diveButton.isVisible(), true);
  await diveButton.tap();
  await mobile.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'dive');
  const mobileDepth = Number(await mobile.locator('canvas').getAttribute('data-depth'));
  const mobileMaxDepth = Number(await mobile.locator('canvas').getAttribute('data-max-depth'));
  assert.ok(mobileMaxDepth >= mobileDepth);
  const surfaceButton = mobile.getByRole('button', { name: 'Surface', exact: true });
  assert.equal(await surfaceButton.isVisible(), true);
  await surfaceButton.tap();
  await mobile.waitForFunction(() => document.querySelector('canvas')?.dataset.aquatic === 'surface');
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  results.push('Mobile touch walking and aquatic controls work without overflow'); await mobile.close();
  const plain = await browser.newPage({ javaScriptEnabled: false }); await plain.goto(base);
  assert.ok(await plain.getByRole('navigation', { name: 'Browse without JavaScript' }).isVisible());
  results.push('No-JavaScript navigation is visible'); await plain.close();
  const atlas = await browser.newPage(); await atlas.goto(new URL('/',base).href);
  await atlas.locator('[data-home-branch-count="8"]').waitFor();
  results.push('Eight-destination adaptive fractal homepage remains available'); await atlas.close();
  assert.deepEqual(errors, []);
  fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify({ results, diagnostics, errors }, null, 2));
  console.log(JSON.stringify({ results, diagnostics, errors }, null, 2));
} catch (error) {
  if (activePage && !activePage.isClosed()) {
    diagnostics = await activePage.locator('canvas').evaluateAll(canvases => canvases.map(c => ({ ...c.dataset }))).catch(() => null);
    await screenshot(activePage, 'failure').catch(() => {});
  }
  fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify({ results, diagnostics, errors, failure: String(error) }, null, 2));
  console.error(JSON.stringify({ results, diagnostics, errors, failure: String(error) }, null, 2));
  throw error;
} finally { await browser.close(); }
