const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { setTimeout: sleep } = require('node:timers/promises');

async function main() {
  const exe = path.resolve(process.argv[2] || path.join(__dirname, '../dist/WolfTracer.exe'));
  const chrome = process.env.CHROME_BIN || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  for (const file of [exe, chrome]) fs.accessSync(file);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'wolf-web-test-'));
  const host = spawn(exe, ['--serve'], {stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true});
  const origin = once(host.stdout, 'data').then(([chunk]) => chunk.toString().trim());
  // Disposable profile loads only the packaged page. Provider network is blocked before navigation.
  const browser = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
    '--disable-extensions', '--disable-background-networking', '--remote-debugging-pipe',
    '--user-data-dir=' + profile, 'about:blank'], {stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide:true});
  let serial = 0, sessionId, buffer = '';
  const requests = new Map();
  browser.stdio[4].setEncoding('utf8');
  browser.stdio[4].on('data', chunk => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\0')) >= 0) {
      const event = JSON.parse(buffer.slice(0, end));
      buffer = buffer.slice(end + 1);
      if (!requests.has(event.id)) continue;
      const {resolve, reject, timer} = requests.get(event.id);
      clearTimeout(timer);
      requests.delete(event.id);
      if (event.error) reject(new Error(event.error.message));
      else resolve(event.result);
    }
  });
  function call(method, params = {}) {
    const id = ++serial;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { requests.delete(id); reject(Error('CDP timeout: ' + method)); }, 10000);
      requests.set(id, {resolve, reject, timer});
      browser.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + '\0');
    });
  }
  async function evaluate(expression) {
    const result = await call('Runtime.evaluate', {expression, returnByValue: true, awaitPromise:true});
    if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
    return result.result.value;
  }
  async function until(expression) {
    const end = Date.now() + 10000;
    while (Date.now() < end) { if (await evaluate(expression)) return; await sleep(50); }
    throw Error('Page timeout: ' + expression);
  }
  async function click(selector) {
    const [x, y] = await evaluate("(()=>{const el=document.querySelector("+JSON.stringify(selector)+");el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()");
    for (const type of ['mousePressed', 'mouseReleased']) {
      await call('Input.dispatchMouseEvent', {type, x, y, button:'left', clickCount:1});
    }
  }
  async function state(expected) {
    await until("document.querySelector('#stop').hidden && document.querySelector('#telemetry').dataset.state==="+JSON.stringify(expected));
  }
  try {
    const {targetId} = await call('Target.createTarget', {url:'about:blank'});
    sessionId = (await call('Target.attachToTarget', {targetId, flatten:true})).sessionId;
    await call('Page.enable'); await call('Network.enable');
    await call('Network.setBlockedURLs', {urls:['https://*']});
    await call('Page.navigate', {url: await origin});
    await until("document.querySelectorAll('#modes button').length===2 && document.querySelector('#boot').hidden");
    await evaluate('window.originalFetch=window.fetch');
    for (const mode of ['place','source']) {
      await evaluate('window.fetch=window.originalFetch');
      await click('[data-mode="'+mode+'"]');
      await click('#demo'); await state('done');
      assert.equal(await evaluate("parseInt(document.querySelector('#result-count').textContent)"), 2);
      await click('#demo');
      await evaluate("document.querySelector('#fields input').value='Konak Saat Kulesi'");
      await click('#go'); await state('failed');
      assert.match(await evaluate("document.querySelector('#out').innerText"), /doğrulanamadı/);
      await evaluate("window.fetch=async()=>new Response('{}',{status:200})");
      await click('#go'); await state('done');
      assert.equal(await evaluate("parseInt(document.querySelector('#result-count').textContent)"), 0);
      await evaluate("window.fetch=async url=>{if(String(url).includes('www.wikidata.org'))return new Response(JSON.stringify({search:[{id:'Q123',label:'Konak test kaydı'}]}));throw Error('Fixture 503')}");
      await click('#go'); await state('partial');
      assert.match(await evaluate("document.querySelector('#out').innerText"), /Konak test kaydı/);
      await evaluate("window.fetch=(url,opts)=>new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('cancel')),{once:true}))");
      await click('#go'); await until("!document.querySelector('#stop').hidden");
      await click('#stop'); await state('stopped');
      console.log('PASS packaged ' + mode + ' fixture, all failed, empty, mixed with retained evidence, cancelled');
    }
  } finally {
    host.stdin.end();
    sessionId=undefined;
    const exited=once(browser,'exit');
    await call('Browser.close').catch(()=>browser.kill());
    await Promise.race([exited,sleep(1500)]);
    if(browser.exitCode===null)browser.kill();
    if(path.dirname(profile)===os.tmpdir() && path.basename(profile).startsWith('wolf-web-test-')) {
      fs.rmSync(profile,{recursive:true,force:true,maxRetries:12,retryDelay:150});
    }
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
