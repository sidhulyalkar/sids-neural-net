const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.TWIN_AUDIT_URL || 'http://127.0.0.1:3000';
async function main(){
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const writes=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method())&&r.url().startsWith(base))writes.push(r.url());});
  for(const route of ['/twin','/twin/brain','/twin/body','/twin/atlas','/twin/gym','/twin/registry','/twin/simulator','/twin/replay','/twin/activity']){
   const res=await page.goto(base+route);assert.equal(res.status(),200,route);
   await page.locator('h1').first().waitFor();
  }
  await page.goto(base+'/twin');
  await page.getByRole('region',{name:'Unified reference explorer'}).waitFor();
  await page.getByRole('img',{name:'Procedural body envelope and joint rig'}).waitFor();
  await page.getByLabel('Representation',{exact:true}).selectOption('rig');
  await page.getByRole('button',{name:'Brain',exact:true}).click();
  await page.getByRole('img',{name:'Illustrative neural network, not anatomical connectivity'}).waitFor();
  await page.getByLabel('Network region').selectOption('2');
  await page.getByRole('link',{name:'Open neural observatory'}).waitFor();
  await page.getByRole('button',{name:'Body',exact:true}).click();
  await page.getByRole('link',{name:'Explore body dynamics',exact:true}).first().waitFor();
  await page.goto(base+'/twin/replay');
  await page.getByText('Source frame: 0 ms',{exact:false}).waitFor();
  await page.getByRole('heading',{name:'Movement windows'}).waitFor();
  await page.getByText('4/4 windows meet coverage rule',{exact:false}).waitFor();
  const fixture={schemaVersion:1,visibility:'private-local',sessionId:'audit-session',artifactId:'audit-pose',evidence:'model-estimate',coordinateFrame:'hip-relative-m',modelVersion:'audit-v1',frames:[{offsetMs:0,joints:{leftHip:[0,1,0],leftKnee:[0,.5,0],leftAnkle:[0,0,0]}},{offsetMs:1000,joints:{leftHip:null}}]};
  await page.getByLabel('Import pose sequence JSON').setInputFiles({name:'pose.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.getByText('audit-v1',{exact:false}).waitFor();
  await page.getByRole('slider').fill('500');
  await page.getByText('No frame within 250 ms',{exact:false}).waitFor();
  await page.getByRole('slider').fill('1000');
  await page.getByText('0/15 joints',{exact:false}).waitFor();
  await page.getByLabel('Import pose sequence JSON').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.getByRole('alert').waitFor();
  await page.getByRole('button',{name:'Reset reference'}).click();
  await page.getByText('Source frame: 0 ms',{exact:false}).waitFor();
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export example format'}).click();assert.equal((await download).suggestedFilename(),'reference-pose-sequence.json');
  await page.goto(base+'/twin/gym');
  await page.getByRole('heading',{name:'Spatial pattern memory'}).waitFor();
  const highlighted=await page.getByRole('button',{name:/Cell .* highlighted/}).count();assert.equal(highlighted,2);
  await page.getByRole('button',{name:'Hide pattern'}).click();
  await page.getByRole('button',{name:'Cell 1, 1',exact:true}).click();
  await page.getByRole('button',{name:'Cell 1, 2',exact:true}).click();
  await page.getByRole('button',{name:'Submit recall'}).click();
  await page.getByText('Trial 2/12',{exact:false}).waitFor();
  await page.goto(base+'/twin/simulator');
  await page.getByRole('button',{name:'Run synthetic recovery'}).click();
  await page.getByRole('heading',{name:'Rolling evaluation'}).waitFor();
  await page.getByText('300 trials',{exact:false}).waitFor();
  await page.goto(base+'/twin/activity');
  await page.getByText('Insufficient history: no estimate.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Load synthetic example'}).click();
  await page.getByText('Synthetic example, not personal history',{exact:false}).waitFor();
  await page.getByText('Estimate from 10 labeled periods',{exact:false}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Export local history'}).isDisabled(),true);
  await page.getByRole('button',{name:'Clear history'}).click();
  await page.getByText('Insufficient history: no estimate.',{exact:true}).waitFor();
  const api=await page.request.get(base+'/api/twin/simulate?trials=100&high=0.8&reversal=50&seed=42');
  assert.equal(api.status(),200);const result=await api.json();assert.equal(result.personalized,false);assert.equal(result.trials.length,100);
  assert.deepEqual(writes,[],'local replay and calibration must not write to origin');
  assert.deepEqual(errors,[],'uncaught page errors');
  await page.screenshot({path:'artifacts/twin-mobile.png',fullPage:true});
  await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/twin/replay');await page.screenshot({path:'artifacts/twin-desktop.png',fullPage:true});
  console.log('Twin browser audit passed');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
