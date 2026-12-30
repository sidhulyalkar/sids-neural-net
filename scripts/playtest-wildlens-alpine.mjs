import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw Error('Set PLAYWRIGHT_MODULE_ROOT');
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');
const base = process.env.WORLD_BASE_URL || 'http://127.0.0.1:3000';
const out = process.env.WORLD_AUDIT_DIR || 'artifacts/wildlens-alpine';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const results = [];
try {
  for (const viewport of [{width:1280,height:800},{width:390,height:844}].filter(v => !process.env.WILDLENS_MOBILE_ONLY || v.width < 500)) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1, hasTouch: viewport.width < 500 });
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      await page.goto(base + '/world?wildlens=1', { waitUntil:'domcontentloaded' });
      await page.getByRole('button',{name:'Explore world',exact:true}).click();
      await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.drawCalls) > 0, null, {timeout:90000});
      const menu = page.getByRole('button',{name:'Open navigation menu'});
      await menu.click();
      await page.getByRole('button',{name:'02 Granite ridge Things I build',exact:true}).click();
      const tools = page.getByRole('group',{name:'WildLens alpine pilot'});
      const camera = tools.getByRole('button',{name:'Camera',exact:true});
      await page.waitForFunction(() => {
        const b = Array.from(document.querySelectorAll('button')).find(e => e.textContent.trim() === 'Camera');
        return b && !b.disabled;
      }, null, {timeout:90000});
      await camera.click();
      const lens = page.getByRole('dialog',{name:'WildLens alpine camera'});
      await lens.waitFor();
      await page.waitForFunction(() => document.querySelector('canvas')?.dataset.wildlensActive === 'true');
      await lens.getByText('Camera active. Walking and swimming controls remain available.',{exact:true}).waitFor();
      if(viewport.width<500){
        const forward=lens.getByRole('button',{name:'Move forward',exact:true});
        const box=await forward.boundingBox();assert.ok(box,'touch control is visible');
        const before=await page.locator('canvas').getAttribute('data-player');
        const cdp=await page.context().newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
        try{await page.waitForFunction(p=>document.querySelector('canvas')?.dataset.player!==p,before,{timeout:15000});}
        finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
        await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.rideInputVector==='0.000,0.000');
      }
      await lens.getByRole('slider',{name:'WildLens zoom'}).focus();
      await page.keyboard.press('End');
      assert.equal(await lens.getByRole('slider').inputValue(),'4');
      await page.keyboard.press('Home');
      assert.equal(await lens.getByRole('slider').inputValue(),'1');
      await lens.getByRole('button',{name:'Take photograph',exact:true}).click();
      await lens.getByText(/Photograph saved\./).waitFor({timeout:90000});
      await lens.getByRole('img',{name:'Your captured island photograph'}).evaluate(img => img.decode());
      await page.screenshot({path:out+'/capture-'+viewport.width+'.png'});
      await lens.getByRole('button',{name:'Field journal',exact:true}).click();
      const journal = page.getByRole('dialog',{name:'Visitor field journal'});
      await journal.getByText('1 photograph',{exact:true}).waitFor();
      const record = await page.evaluate(async () => {
        const db = await new Promise((resolve,reject) => {
          const req = indexedDB.open('wildlens-visitor-journal');
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        try {
          const rows = await new Promise((resolve,reject) => {
            const req = db.transaction('captures','readonly').objectStore('captures').getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
          });
          const row = rows[0], bitmap = await createImageBitmap(row.image);
          const dimensions = {width:bitmap.width,height:bitmap.height};
          bitmap.close();
          return { count:rows.length, type:row.image.type, bytes:row.image.size, region:row.regionId, ids:row.animalIds, ...dimensions };
        } finally { db.close(); }
      });
      console.log('Granite ridge shutter', viewport.width, record);
      assert.equal(record.count,1);
      assert.equal(record.region,'mountain');
      assert.equal(record.type,'image/jpeg');
      assert.ok(record.bytes > 0 && record.bytes <= 2*1024*1024);
      assert.ok(record.width > 0 && record.height > 0 && Math.max(record.width,record.height)<=1280);
      assert.deepEqual(record.ids.filter(id=>!['american-pika','snowshoe-hare'].includes(id)), [], 'Unexpected discovery at Granite ridge');
      await journal.getByRole('button',{name:'Close field journal'}).click();
      await journal.waitFor({state:'detached'});
      await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Camera');
      await page.reload({waitUntil:'domcontentloaded'});
      await page.getByRole('button',{name:'Explore world',exact:true}).click();
      await page.getByRole('group',{name:'WildLens alpine pilot'}).getByRole('button',{name:'Journal',exact:true}).click();
      await journal.getByText('1 photograph',{exact:true}).waitFor();
      await journal.locator('img').evaluate(img=>img.decode());
      await journal.getByRole('button',{name:/Delete photograph of/}).click();
      await journal.getByRole('button',{name:'Delete',exact:true}).click();
      await journal.getByText('0 photographs',{exact:true}).waitFor();
      await page.keyboard.press('Escape');
      await journal.waitFor({state:'detached'});
      assert.deepEqual(errors,[]);
      results.push({viewport,record,zoom:true,reopen:true,deletion:true,errors});
    } catch(error) {
      await page.screenshot({path:out+'/failure-'+viewport.width+'.png'}).catch(()=>{});
      results.push({viewport,error:String(error),errors});
      throw error;
    } finally { await page.close(); }
  }
} finally {
  await writeFile(out+'/result.json',JSON.stringify(results,null,2));
  await browser.close();
}
