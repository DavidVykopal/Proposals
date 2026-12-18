import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as store from '../src/store.ts'
import {sha256} from '../src/util.ts'
import worker from '../src/worker.ts'

const db=new DatabaseSync(':memory:')
const migrate=name=>db.exec(readFileSync('migrations/'+name+'.sql','utf8'))
migrate('0001_init')
migrate('0002_media_categories')
const [a,b,c,d,e]=['A','B','C','D','E'].map(id=>{
  db.prepare("INSERT INTO users (id,name,username,pw) VALUES (?,?,?,'')").run(id,id,id)
  return {id,name:id,username:id,is_admin:0}
})
db.exec("INSERT INTO projects(id,title,team_code,owner_id,build_version) VALUES ('old','Original','ABCDEF','A','v1'); INSERT INTO members(user_id,project_id) VALUES ('A','old')")
migrate('0003_multiple_projects')
const env={PUBLIC_URL:'https://test.invalid',ADMIN_USERS:'',JAM_START:'2001-01-01',JAM_DEADLINE:'2100-01-01',
  DB:{prepare(sql){
    const s=db.prepare(sql)
    let args=[]
    return {bind(...values){args=values;return this},first(){return s.get(...args)},all(){return {results:s.all(...args)}},run(){return {meta:s.run(...args)}}}
  },batch(q){db.exec('BEGIN');try{const results=q.map(x=>x.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}},
  BUCKET:{list:async()=>({objects:[],truncated:false})}}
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

test('AI token page links a bundled one-shot reporter that runs',async()=>{
  const html=await (await page('/ai-tokeny')).text()
  assert.match(html,/assets\/nox-ai-usage\.mjs -o nox-ai-usage\.mjs &amp;&amp; node nox-ai-usage\.mjs/)
  assert.match(html,/--dry-run/)
  const {execFileSync}=await import('node:child_process')
  const out=execFileSync(process.execPath,['public/assets/nox-ai-usage.mjs','--help'],{encoding:'utf8'})
  assert.match(out,/--dry-run/)
})
