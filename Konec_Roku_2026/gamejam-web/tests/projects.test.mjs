import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as store from '../src/store.ts'
import {sha256} from '../src/util.ts'
import worker from '../src/worker.ts'
import {zipSync} from 'fflate'

globalThis.FixedLengthStream??=class{constructor(){const t=new TransformStream();this.readable=t.readable;this.writable=t.writable}}
const db=new DatabaseSync(':memory:')
// in-memory R2 with range reads, streamed bodies and multipart uploads
function r2(){
  const objs=new Map(), mps=new Map()
  const bytes=async v=>v instanceof Uint8Array?v:v instanceof Blob?new Uint8Array(await v.arrayBuffer()):new Uint8Array(await new Response(v).arrayBuffer())
  const body=data=>new ReadableStream({start(c){for(let i=0;i<data.length;i+=65536)c.enqueue(data.slice(i,i+65536));c.close()}})
  const wrap=(data,meta)=>({size:data.length,httpMetadata:meta,body:body(data),arrayBuffer:async()=>data.slice().buffer})
  return {objs,mps,
    async put(k,v,o={}){objs.set(k,{data:await bytes(v),meta:o.httpMetadata})},
    async get(k,o){const x=objs.get(k);if(!x)return null;const r=o?.range;return wrap(r?x.data.slice(r.offset,r.offset+r.length):x.data,x.meta)},
    async delete(k){for(const key of [].concat(k))objs.delete(key)},
    async list({prefix}){return {objects:[...objs.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key})),truncated:false}},
    async createMultipartUpload(key,o={}){const id='mp'+mps.size;mps.set(id,{key,meta:o.httpMetadata,parts:new Map()});return {uploadId:id,abort:async()=>mps.delete(id)}},
    resumeMultipartUpload(key,id){const m=mps.get(id);return {
      async uploadPart(n,v){m.parts.set(n,await bytes(v));return {partNumber:n,etag:'e'+n}},
      async complete(parts){const all=parts.map(p=>m.parts.get(p.partNumber));const out=new Uint8Array(all.reduce((n,x)=>n+x.length,0));let o=0;for(const x of all){out.set(x,o);o+=x.length}objs.set(key,{data:out,meta:m.meta});mps.delete(id)},
    }},
  }
}
const migrate=name=>db.exec(readFileSync('migrations/'+name+'.sql','utf8'))
migrate('0001_init')
migrate('0002_media_categories')
const [a,b,c,d,e]=['A','B','C','D','E'].map(id=>{
  db.prepare("INSERT INTO users (id,name,username,pw) VALUES (?,?,?,'')").run(id,id,id)
  return {id,name:id,username:id,is_admin:0}
})
db.exec("INSERT INTO projects(id,title,team_code,owner_id,build_version) VALUES ('old','Original','ABCDEF','A','v1'); INSERT INTO members(user_id,project_id) VALUES ('A','old')")
migrate('0003_multiple_projects')
migrate('0004_large_uploads_ratings')
migrate('0005_comments')
const env={PUBLIC_URL:'https://test.invalid',ADMIN_USERS:'',JAM_START:'2001-01-01',JAM_DEADLINE:'2100-01-01',
  DB:{prepare(sql){
    const s=db.prepare(sql)
    let args=[]
    return {bind(...values){args=values;return this},first(){return s.get(...args)},all(){return {results:s.all(...args)}},run(){return {meta:s.run(...args)}}}
  },batch(q){db.exec('BEGIN');try{const results=q.map(x=>x.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}},
  BUCKET:r2()}
const page=async path=>worker.fetch(new Request(env.PUBLIC_URL+path,{headers:{cookie:'gj_s=local'}}),env)
const tool=async(name,args={})=>{
  const res=await worker.fetch(new Request(env.PUBLIC_URL+'/mcp',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}),env)
  return JSON.parse((await res.json()).result.content[0].text)
}
db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(await sha256('local'),'A',Date.now()+100000)
db.prepare('INSERT INTO mcp_tokens(token_hash,user_id,hint) VALUES (?,?,?)').run(await sha256('test'),'A','test')
await store.setPhase(env,'jam')
test('migration, editing, uploads and leaving stay scoped to one game',async()=>{
  assert.equal((await store.projectOf(env,'A')).build_version,'v1')
  const second=await store.createProject(env,a,'Second','volne')
  assert.equal((await store.projectsOf(env,'A')).length,2)
  assert.equal(await store.projectOf(env,'A'),null)
  assert.ok((await tool('update_submission',{title:'Wrong'})).error)
  assert.ok((await tool('get_build_upload_url')).error)
  assert.equal((await tool('my_project')).projects.length,2)
  const updated=await tool('update_submission',{project_id:second.id,onepager:'Pitch'})
  assert.equal(updated.project.onepager,'Pitch')
  assert.equal(typeof await store.updateSubmission(env,b,{title:'Wrong'},second.id),'string')
  const html=await (await page('/projekt?project='+second.id)).text()
  for(const path of ['upravit','obrazek','build','video','apk','odejit'])assert.ok(html.includes('/projekt/'+path+'?project='+second.id),path)
  assert.ok(html.includes('Original') && html.includes('Přidat hru'))
  for(const kind of ['cover','build','apk','video']){
    const token=(await tool('get_'+kind+'_upload_url',{project_id:second.id})).url.split('/').pop()
    assert.equal((await store.consumeUploadToken(env,token,kind)).project_id,second.id)
    assert.equal(await store.consumeUploadToken(env,token,kind),null)
  }
  const transfer=await store.createProject(env,a,'Transfer','volne')
  assert.equal((await store.joinTeam(env,b,transfer.team_code)).id,transfer.id)
  assert.equal(typeof await store.joinTeam(env,b,transfer.team_code),'string')
  await store.joinTeam(env,c,transfer.team_code)
  assert.equal(typeof await store.joinTeam(env,d,transfer.team_code),'string')
  const stale=(await store.createUploadToken(env,a,'cover',transfer.id)).url.split('/').pop()
  assert.ok(await store.leaveProject(env,a))
  assert.equal(await store.leaveProject(env,a,transfer.id),null)
  assert.equal(await store.consumeUploadToken(env,stale,'cover'),null)
  assert.notEqual((await store.projectById(env,transfer.id)).owner_id,'A')
  assert.equal((await store.projectsOf(env,'A')).length,2)
  assert.equal((await store.projectById(env,'old')).title,'Original')
})
test('one replaceable ballot excludes all own projects and scores eligible voters',async()=>{
  const ids=[]
  for(const u of [b,c,d]){
    const p=await store.createProject(env,u,u.name,'volne')
    await store.updateSubmission(env,u,{onepager:'Pitch'},p.id)
    ids.push(p.id)
  }
  await store.setPhase(env,'hlasovani')
  const [x,y,z]=ids
  const cats=id=>({potencial:id,hratelnost:id,vizual:id})
  const picks={3:x,2:y,1:z}
  const html=await (await page('/hlasovani')).text()
  for(const p of await store.projectsOf(env,'A')){
    assert.ok(!html.includes('value="'+p.id+'"'))
    assert.ok(await store.castVotes(env,a,{...picks,1:p.id},cats(x)))
    assert.ok(await store.castVotes(env,a,picks,cats(p.id)))
  }
  assert.ok(html.includes('Best Concept') && html.includes('Best Execution') && html.includes('Best Gameplay'))
  assert.ok(await store.castVotes(env,a,picks,{}))
  assert.ok(await store.castVotes(env,a,{...picks,2:x},cats(x)))
  assert.equal(await store.castVotes(env,a,picks,cats(z)),null)
  assert.equal(await store.castVotes(env,a,picks,cats(x)),null)
  assert.equal(await store.castVotes(env,b,{3:'old',2:y,1:z},cats('old')),null)
  assert.equal(await store.castVotes(env,e,picks,cats(x)),null)
  const {rows,voters}=await store.results(env)
  assert.equal(voters,3)
  assert.equal(rows.find(r=>r.id===x).avg,3)
  assert.equal(rows.find(r=>r.id===x).eligible,2)
  assert.equal(rows.find(r=>r.id===y).avg,2)
  assert.equal(rows.find(r=>r.id==='old').avg,1.5)
  for(const cat of await store.categoryResults(env)){
    assert.equal(cat.leaders[0].id,x)
    assert.equal(cat.leaders[0].share,1)
  }
  assert.ok(await store.leaveProject(env,{...a,is_admin:1},'old'))
  assert.equal(db.prepare('pragma foreign_key_check').all().length,0)
})

test('ratings: ten categories 1-10, own games excluded, leaderboard of every game',async()=>{
  const games=(await store.gallery(env)).filter(g=>g.votable)
  const mine=new Set((await store.projectsOf(env,'A')).map(p=>p.id))
  const other=games.find(g=>!mine.has(g.id)), own=games.find(g=>mine.has(g.id))
  const full=n=>Object.fromEntries(store.RATING_CATS.map(c=>[c.id,n]))
  assert.equal(store.RATING_CATS.length,10)
  assert.ok(await store.rateGame(env,a,own.id,full(10)))
  assert.ok(await store.rateGame(env,a,other.id,{...full(5),vizual:11}))
  assert.ok(await store.rateGame(env,a,other.id,{vizual:5}))
  assert.equal(await store.rateGame(env,a,other.id,full(7)),null)
  assert.equal(await store.rateGame(env,a,other.id,full(9)),null)
  assert.equal(await store.rateGame(env,e,other.id,full(1)),null)
  const {rows,raters}=await store.ratingBoard(env)
  assert.equal(raters,2)
  assert.equal(rows.length,games.length)
  assert.equal(rows[0].id,other.id)
  assert.equal(rows[0].total,50)
  assert.equal(rows[0].raters,2)
  assert.ok(rows.slice(1).every(r=>r.raters===0))
  const html=await (await page('/hry/'+other.id)).text()
  assert.ok(html.includes('action="/hry/'+other.id+'/hodnotit"') && html.includes('Obchodní příležitost'))
  const res=await worker.fetch(new Request(env.PUBLIC_URL+'/hry/'+other.id+'/hodnotit',{method:'POST',headers:{cookie:'gj_s=local'},body:new URLSearchParams(full(8))}),env)
  assert.equal(res.status,303)
  assert.equal((await store.myRatings(env,'A'))[other.id].napad,8)
  assert.ok((await (await page('/hlasovani')).text()).includes('80 / 100'))
  await store.setPhase(env,'vysledky')
  assert.ok((await (await page('/vysledky')).text()).includes('Žebříček hodnocení'))
})

test('chunked uploads up to 1 GB: web build streams out of a ZIP, files land per project',async()=>{
  await store.setPhase(env,'jam')
  store.LIMITS.partMB=1
  const p=await store.createProject(env,a,'Big','volne')
  const noise=new Uint8Array(2_600_000).map(()=>Math.random()*256|0)
  const zip=zipSync({'web/index.html':new TextEncoder().encode('<h1>hi</h1>'),'web/pkg/game.wasm':[noise,{level:0}],'web/pkg/data.json':new TextEncoder().encode('{"a":1}'.repeat(5000)),'__MACOSX/web/._index.html':new Uint8Array(3)})
  const url=(await tool('get_build_upload_url',{project_id:p.id})).url
  const token=url.split('/').pop()
  const start=await store.startMultipart(env,token,'build','build.zip',zip.length)
  assert.equal(start.parts,Math.ceil(zip.length/1048576))
  assert.ok(start.parts>=3)
  assert.ok(typeof await store.uploadPart(env,token,'build',1,zip.slice(0,10),10)==='string')
  for(let n=start.parts;n>=1;n--){
    const chunk=zip.slice((n-1)*start.part_size,n*start.part_size)
    assert.deepEqual(await store.uploadPart(env,token,'build',n,chunk,chunk.length),{part:n,bytes:chunk.length})
  }
  const done=await store.completeMultipart(env,token,'build')
  assert.equal(done.build.files,3)
  const fresh=await store.projectById(env,p.id)
  const base='builds/'+p.id+'/'+fresh.build_version+'/'
  assert.deepEqual(env.BUCKET.objs.get(base+'pkg/game.wasm').data,noise)
  assert.equal(new TextDecoder().decode(env.BUCKET.objs.get(base+'index.html').data),'<h1>hi</h1>')
  assert.ok(![...env.BUCKET.objs.keys()].some(k=>k.startsWith('uploads/')))
  assert.equal(typeof await store.completeMultipart(env,token,'build'),'string')
  // video over the wire through the worker routes, then a deck that is not a PDF
  const vurl=(await tool('get_video_upload_url',{project_id:p.id})).url
  const video=new Uint8Array(1_500_000); video.set([0,0,0,0x20,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d])
  const path=new URL(vurl).pathname
  const call=(sub,init)=>worker.fetch(new Request(env.PUBLIC_URL+path+sub,init),env)
  const s=await (await call('/start?name=gameplay.mp4&size='+video.length,{method:'POST'})).json()
  assert.equal(s.parts,2)
  for(let n=1;n<=2;n++){const chunk=video.slice((n-1)*s.part_size,n*s.part_size);assert.equal((await call('/part/'+n,{method:'PUT',body:chunk,headers:{'content-length':String(chunk.length)}})).status,200)}
  const v=await (await call('/complete',{method:'POST'})).json()
  assert.ok(v.ok && v.url.endsWith('.mp4'),JSON.stringify(v))
  assert.equal((await store.projectById(env,p.id)).video_bytes,video.length)
  const dt=(await tool('get_deck_upload_url',{project_id:p.id})).url.split('/').pop()
  await store.startMultipart(env,dt,'deck','pitch.pdf',100)
  await store.uploadPart(env,dt,'deck',1,new Uint8Array(100),100)
  assert.equal(typeof await store.completeMultipart(env,dt,'deck'),'string')
  assert.equal((await store.projectById(env,p.id)).deck_key,null)
  // links count as a playable entry
  const linked=await store.createProject(env,a,'Hosted','volne')
  await store.updateSubmission(env,a,{build_url:'https://example.com/play',deck_url:'https://example.com/deck'},linked.id)
  assert.ok((await store.gallery(env)).find(g=>g.id===linked.id).votable)
  assert.ok(store.hasPlayable(await store.projectById(env,linked.id)))
  const form=await (await page('/projekt?project='+linked.id)).text()
  for(const k of ['build','desktop','apk','video','deck'])assert.ok(form.includes('data-kind="'+k+'" data-project="'+linked.id+'"'),k)
  assert.ok(form.includes('name="build_url"') && form.includes('name="deck_url"'))
  store.LIMITS.partMB=50
})

test('ties in points and categories go to the overall rating',async()=>{
  for(const id of ['O1','O2','V1','V2'])db.prepare("INSERT INTO users (id,name,username,pw) VALUES (?,?,?,'')").run(id,id,id)
  db.exec("INSERT INTO projects(id,title,team_code,owner_id,onepager) VALUES ('t1','Aaa tie','TIE001','O1','x'),('t2','Zzz tie','TIE002','O2','x'); INSERT INTO members(user_id,project_id) VALUES ('O1','t1'),('O2','t2')")
  db.exec("INSERT INTO votes(voter_id,project_id,points) VALUES ('V1','t1',3),('V1','t2',2),('V2','t1',2),('V2','t2',3)")
  db.exec("DELETE FROM category_votes; INSERT INTO category_votes(voter_id,category,project_id) VALUES ('V1','vizual','t1'),('V2','vizual','t2')")
  const rate=(v,p,n)=>{for(const c of store.RATING_CATS)db.prepare('INSERT INTO ratings(voter_id,project_id,category,score) VALUES (?,?,?,?)').run(v,p,c.id,n)}
  const order=async()=>(await store.results(env)).rows.filter(r=>r.id==='t1'||r.id==='t2')
  let [first,second]=await order()
  assert.equal(first.avg,second.avg)
  assert.equal(first.id,'t1') // no ratings yet: falls back to the old order
  rate('V1','t1',6); rate('V1','t2',8)
  ;[first,second]=await order()
  assert.equal(first.id,'t2'); assert.equal(first.rating,80); assert.equal(second.rating,60)
  const viz=(await store.categoryResults(env)).find(c=>c.category==='vizual')
  assert.deepEqual(viz.leaders.map(l=>l.id),['t2'])
  rate('V2','t1',10) // t1 now 80 on average, equal again
  const tied=(await store.categoryResults(env)).find(c=>c.category==='vizual')
  assert.equal(tied.leaders.length,2)
  db.exec("DELETE FROM votes WHERE voter_id IN ('V1','V2'); DELETE FROM category_votes WHERE voter_id IN ('V1','V2'); DELETE FROM ratings WHERE voter_id IN ('V1','V2')")
})

test('AI token page links a bundled one-shot reporter that runs',async()=>{
  const html=await (await page('/ai-tokeny')).text()
  assert.match(html,/assets\/nox-ai-usage\.mjs -o nox-ai-usage\.mjs &amp;&amp; node nox-ai-usage\.mjs/)
  assert.match(html,/--dry-run/)
  const {execFileSync}=await import('node:child_process')
  const out=execFileSync(process.execPath,['public/assets/nox-ai-usage.mjs','--help'],{encoding:'utf8'})
  assert.match(out,/--dry-run/)
})

test('comments: anyone adds, only author or admin deletes',async()=>{
  db.exec("INSERT INTO projects(id,title,team_code,owner_id) VALUES ('kom0000001','Komentovaná','KOMENT','A')")
  assert.equal(await store.addComment(env,b,'kom0000001','   '),'Komentář je prázdný.')
  assert.match(await store.addComment(env,b,'kom0000001','x'.repeat(store.COMMENT_MAX+1)),/nejvýš/)
  assert.equal(await store.addComment(env,b,'neexistuje','ahoj'),'Hra neexistuje.')
  assert.equal(await store.addComment(env,b,'kom0000001','Super hra <b>!</b>'),null)
  const [k]=await store.commentsOf(env,'kom0000001')
  assert.equal(k.name,'B'); assert.equal(k.body,'Super hra <b>!</b>')
  assert.equal(await store.deleteComment(env,c,k.id),false)
  assert.equal(await store.deleteComment(env,{...c,is_admin:1},k.id),true)
  assert.equal((await store.commentsOf(env,'kom0000001')).length,0)
  db.exec("DELETE FROM projects WHERE id='kom0000001'")
})
