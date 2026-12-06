import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicArchiveUrl,archivePlan,parseCapture,uniqueCaptures} from '../archive.mjs';
const target='https://www.w3.org/';
const captured=(timestamp='19971210220621',url='http://web.archive.org/web/'+timestamp+'/http://www.w3.org:80/')=>({archived_snapshots:{closest:{available:true,status:'200',timestamp,url}}});
test('only explicit publisher document URL with no tracking or secrets leaves the browser',()=>{
 assert.equal(publicArchiveUrl(target),target);
 assert.equal(publicArchiveUrl('https://www.rfc-editor.org/rfc/rfc7089.html'),'https://www.rfc-editor.org/rfc/rfc7089.html');
 for(const u of ['http://www.w3.org/','https://www.w3.org/?token=secret','https://www.w3.org/#fragment','https://localhost/','https://10.0.0.1/','https://www.w3.org/user/me','https://www.w3.org:8443/','https://person@www.w3.org/','https://www.w3.org/..','https://www.w3.org/%2e%2e','https://www.w3.org./','https://www.w3.org.attacker.example/','https://www.nasa.gov/accounts/'])assert.equal(publicArchiveUrl(u),'',u);
});
test('rejects invalid calendar dates and only asks for each distinct date once',()=>{
 assert.throws(()=>archivePlan(target,['2023-02-29']),/geçerli/);
 assert.throws(()=>archivePlan(target,['1995-01-01']),/1996/);
 const list=archivePlan(target,['2024-02-29','2024-02-29']);
 assert.equal(list.length,1);assert.equal(new URL(list[0].request).searchParams.get('timestamp'),'20240229');
 assert.equal(new URL(archivePlan(target,[])[0].request).searchParams.has('timestamp'),false);
});
test('two live-sample archive captures are dated in UTC and not the requested dates',()=>{
 const [a,b]=archivePlan(target,['1998-01-01','2020-01-01']);
 const first=parseCapture(captured(),a);
 const second=parseCapture(captured('20200101232629'),b);
 assert.equal(first.utc,'1997-12-10 22:06:21 UTC');assert.equal(first.wanted,'1998-01-01');
 assert.equal(first.url,'https://web.archive.org/web/19971210220621/http://www.w3.org:80/');
 assert.equal(second.utc,'2020-01-01 23:26:29 UTC');
 const duplicates=uniqueCaptures([{capture:first},{capture:{...first,wanted:b.wanted}},{state:'failed'}]);
 assert.equal(duplicates.length,1);assert.deepEqual(duplicates[0].windows,['1998-01-01','2020-01-01']);
});
test('empty is distinct from provider error, and archived URL must match host, path, and timestamp',()=>{
 const a=archivePlan(target,[])[0], time='19971210220621';
 assert.equal(parseCapture({archived_snapshots:{}},a),null);
 assert.throws(()=>parseCapture({status:500},a),/okunamadı/);
 assert.throws(()=>parseCapture({archived_snapshots:[]},a),/okunamadı/);
 assert.throws(()=>parseCapture({archived_snapshots:{closest:[]}},a));
 for(const u of ['https://evil.com/web/'+time+'/https://www.w3.org/','https://web.archive.org/web/'+time+'/https://evil.com/','https://web.archive.org/web/'+time+'/https://www.w3.org/TR/','https://web.archive.org/web/20000101000000/https://www.w3.org/','https://web.archive.org/web/'+time+'/https://www.w3.org/?token=hi'])assert.throws(()=>parseCapture(captured(time,u),a));
 assert.throws(()=>parseCapture(captured('20210229100111'),a),/tarihi/);
});
