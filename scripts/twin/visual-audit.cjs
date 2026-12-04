const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const base=process.env.TWIN_AUDIT_URL||'http://127.0.0.1:3000';
async function main(){
 await fs.mkdir('artifacts/twin-visual',{recursive:true});
 const browser=await chromium.launch({headless:true});
 const results=[];
 try{
  for(const [width,height] of [[1440,1000],[768,1024],[390,844],[320,780]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    const response=await page.goto(base+'/twin');assert.equal(response.status(),200);
    const explorer=page.getByRole('region',{name:'Unified reference explorer'});
    const stage=page.locator('[data-twin-stage]'),inspector=page.locator('[data-twin-inspector]');
    await stage.getByRole('img',{name:'Procedural body envelope and joint rig'}).waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const geometry=await stage.evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,visibleHeight:Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top)),position:getComputedStyle(el).position};});
    await page.screenshot({path:'artifacts/twin-visual/body-'+width+'.png'});
    assert.ok(geometry.visibleHeight>=160,'model should be visible on first viewport at '+width);
    assert.ok(await explorer.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'no explorer horizontal overflow at '+width);
    if(width>=1000){const info=await inspector.boundingBox();assert.ok(info&&geometry.width>info.width,'visual stage must dominate desktop width');assert.equal(geometry.position,'sticky');}
    const brain=page.getByRole('button',{name:'Brain',exact:true});await brain.focus();await brain.press('Space');
    await stage.getByRole('img',{name:'Illustrative neural network, not anatomical connectivity'}).waitFor();
    await page.getByLabel('Network region').selectOption('4');
    assert.equal(await page.getByLabel('Network region').inputValue(),'4');
    await page.screenshot({path:'artifacts/twin-visual/brain-'+width+'.png'});
    assert.deepEqual(errors,[]);
    results.push({width,height,stage:geometry,keyboardSwitch:true,errors});
   }finally{await page.close();}
  }
 }finally{await fs.writeFile('artifacts/twin-visual/layout.json',JSON.stringify(results,null,2));await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
