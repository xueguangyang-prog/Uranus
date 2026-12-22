const reply=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const enc=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const eq=(a,b)=>{if(!a||!b||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
async function auth(r,e){const h=r.headers.get("authorization")||"";return eq(h.startsWith("Bearer ")?h.slice(7):"",e.ADMIN_TOKEN)}
async function encrypt(v,e){const iv=crypto.getRandomValues(new Uint8Array(12));const k=await crypto.subtle.importKey("raw",dec(e.CONFIG_ENCRYPTION_KEY),"AES-GCM",false,["encrypt"]);const c=await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(v));return{ciphertext:enc(c),iv:enc(iv)}}
async function decrypt(v,e){const k=await crypto.subtle.importKey("raw",dec(e.CONFIG_ENCRYPTION_KEY),"AES-GCM",false,["decrypt"]);const p=await crypto.subtle.decrypt({name:"AES-GCM",iv:dec(v.iv)},k,dec(v.ciphertext));return new TextDecoder().decode(p)}

const page=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Uranus · 全球线索情报</title><style>
:root{color-scheme:dark;--bg:#0b1119;--panel:#121c28;--line:#263648;--text:#eaf1f8;--muted:#93a5b8;--accent:#a9c8ff;--green:#6bd2a3}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.55 Inter,system-ui,sans-serif}.shell{padding:34px 290px 50px 38px;max-width:1500px;margin:auto}header{display:flex;justify-content:space-between;align-items:center;margin-bottom:38px}.brand{font-size:21px;font-weight:750;letter-spacing:.08em}.muted{color:var(--muted)}.eyebrow{font-size:10px;letter-spacing:.17em;text-transform:uppercase;color:var(--muted)}h1{font-size:32px;letter-spacing:-.04em;margin:7px 0}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:22px;margin:16px 0}.card h2{font-size:15px;margin:0 0 8px}.right{position:fixed;right:0;top:0;height:100vh;width:255px;background:#101923;border-left:1px solid var(--line);padding:25px 17px;display:flex;flex-direction:column}.navlabel{margin:27px 10px 8px;font-size:10px;letter-spacing:.15em;color:#71859b}.nav{display:flex;gap:12px;align-items:center;width:100%;padding:12px;border:0;border-radius:9px;background:transparent;color:#b6c4d3;text-align:left;font:inherit;cursor:pointer}.nav.active,.nav:hover{background:#1c2d40;color:white}.nav i{font-style:normal;color:var(--accent);width:18px}.spacer{flex:1}.foot{border-top:1px solid var(--line);padding:15px 8px;color:var(--muted);font-size:12px}.status{color:var(--green);font-size:12px}label{display:block;margin:18px 0 7px;color:#c2d0de;font-size:12px}input{width:100%;padding:12px;border:1px solid #3a4d62;border-radius:9px;background:#0b131d;color:white;font:inherit}button.primary{margin-top:13px;padding:11px 15px;border:0;border-radius:9px;background:#dce9ff;color:#102035;font-weight:700;cursor:pointer}button.secondary{padding:10px 14px;border:1px solid #43566b;border-radius:9px;background:transparent;color:#d2deea;cursor:pointer}.hidden{display:none!important}.notice{padding:12px;border:1px solid #34506c;background:#17283a;border-radius:9px;margin-top:14px;color:#d1e2f4}.login{max-width:440px;margin:12vh auto;padding:30px}.row{display:flex;justify-content:space-between;gap:12px;align-items:center}.dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--green);margin-right:7px}
@media(max-width:760px){.shell{padding:22px 16px 100px}.right{top:auto;bottom:0;width:100%;height:70px;padding:7px;flex-direction:row;justify-content:space-around;border-left:0;border-top:1px solid var(--line)}.right .brand,.right .eyebrow,.right .navlabel,.right .spacer,.right .foot{display:none}.nav{flex:1;justify-content:center;flex-direction:column;gap:2px;padding:4px;font-size:10px}.nav i{width:auto}h1{font-size:26px}}
</style></head><body>
<div id="login" class="card login"><div class="eyebrow">Uranus · 安全访问</div><h1>管理员登录</h1><p class="muted">请输入管理员访问令牌。</p><label>管理员访问令牌</label><input id="token" type="password" autocomplete="current-password"><button class="primary" id="loginBtn">登录</button><p id="err" class="muted"></p></div>
<div id="app" class="hidden"><aside class="right"><div class="brand">URANUS</div><div class="eyebrow">全球线索情报</div><div class="navlabel">工作区</div><button class="nav active" data-p="overview"><i>◫</i>总览</button><button class="nav" data-p="tasks"><i>⌖</i>搜索任务</button><button class="nav" data-p="leads"><i>◎</i>潜在客户</button><div class="navlabel">配置管理</div><button class="nav" data-p="settings"><i>⚙</i>设置</button><div class="spacer"></div><div class="foot">管理员安全会话</div></aside>
<div class="shell"><header><div><div class="eyebrow">全球客户线索情报</div><div class="brand">Uranus</div></div><span class="status"><i class="dot"></i>服务运行中</span></header><main>
<section id="p-overview"><div class="eyebrow">工作区 / OVERVIEW</div><h1>客户线索工作台</h1><p class="muted">面向全球市场的地图线索发现平台，采用手动执行模式。</p><div class="card"><h2>系统基础状态</h2><p class="muted">Worker and D1 database are connected. Configure Google Places API in 设置 before search integration is enabled.</p><span class="status"><i class="dot"></i>数据库已连接</span></div><div class="card"><h2>运行模式</h2><p class="muted">手动启动任务 · 全球市场 · 企业及经用户同意的消费者线索 · 任务进度持久化保存。</p></div></section>
<section id="p-tasks" class="hidden"><div class="eyebrow">工作区 / SEARCH TASKS</div><h1>搜索任务</h1><p class="muted">当前基础版本尚未启用搜索执行界面。</p><div class="card"><h2>仅支持手动执行</h2><p class="muted">任务不会自动启动。搜索引擎与队列处理功能将在后续阶段接入。</p></div></section>
<section id="p-leads" class="hidden"><div class="eyebrow">工作区 / LEADS</div><h1>潜在客户</h1><p class="muted">企业线索与经用户同意的消费者资料将独立管理，不与 Google Places 索引混存。</p><div class="card"><h2>客户线索数据库</h2><p class="muted">CRM 管理功能将在后续开发阶段实现。</p></div></section>
<section id="p-settings" class="hidden"><div class="eyebrow">配置管理 / SETTINGS</div><h1>设置</h1><p class="muted">服务凭据仅支持写入，保存前会进行加密处理。</p><div class="card"><div class="row"><div><h2>Google Maps 平台</h2><p class="muted">Places API（新版）· 服务端凭据</p></div><span id="keyStatus" class="muted">正在检查…</span></div><label>Google Maps API 密钥</label><input id="googleKey" type="password" autocomplete="off" placeholder="请输入 API 密钥；保存后无法再次查看原文"><button class="primary" id="saveKey">加密保存密钥</button> <button class="secondary" id="removeKey">删除密钥</button><div id="notice" class="notice hidden"></div></div><div class="card"><h2>安全说明</h2><p class="muted">管理员令牌与 AES-GCM 加密密钥保存在 Cloudflare Worker Secrets 中。D1 数据库仅保存加密后的服务凭据。</p></div></section>
</main></div></div>
<script>
let token=sessionStorage.getItem('uranus_token')||'';const $=id=>document.getElementById(id);
async function api(path,opts={}){const r=await fetch(path,{...opts,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{}),...(opts.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'请求失败');return d}
async function openApp(){await api('/api/settings');$('login').classList.add('hidden');$('app').classList.remove('hidden');await status()}
$('loginBtn').onclick=async()=>{token=$('token').value.trim();try{await openApp();sessionStorage.setItem('uranus_token',token);$('err').textContent=''}catch(e){token='';$('err').textContent='验证失败，请检查访问令牌'}};
if(token)openApp().catch(()=>{sessionStorage.removeItem('uranus_token');token=''});
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('main section').forEach(x=>x.classList.add('hidden'));$('p-'+b.dataset.p).classList.remove('hidden');if(b.dataset.p==='settings')status()});
async function status(){try{const d=await api('/api/settings');$('keyStatus').textContent=d.googleMapsApiKey.configured?'已配置 · '+d.googleMapsApiKey.masked:'尚未配置'}catch(e){$('keyStatus').textContent='暂不可用'}}
function note(t){$('notice').textContent=t;$('notice').classList.remove('hidden')}
$('saveKey').onclick=async()=>{const apiKey=$('googleKey').value.trim();try{await api('/api/settings/google-maps-api-key',{method:'PUT',body:JSON.stringify({apiKey})});$('googleKey').value='';note('密钥已加密保存。出于安全原因，不会再次显示原始密钥。');status()}catch(e){note(e.message)}};
$('removeKey').onclick=async()=>{if(!confirm('确定删除已保存的 Google Maps API 密钥吗？'))return;try{await api('/api/settings/google-maps-api-key',{method:'DELETE'});$('googleKey').value='';note('密钥已删除。');status()}catch(e){note(e.message)}};
</script></body></html>`;
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(request.method==="GET"&&u.pathname==="/")return new Response(page,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-frame-options":"DENY","referrer-policy":"same-origin"}});
 if(request.method==="GET"&&u.pathname==="/api/health"){try{await env.DB.prepare("SELECT 1").first();return reply({status:"ok",service:"uranus",database:"connected"})}catch{return reply({status:"degraded"},503)}}
 if(!u.pathname.startsWith("/api/"))return new Response("未找到资源",{status:404});
 if(!await auth(request,env))return reply({error:"Unauthorized"},401);
 try{
  if(request.method==="GET"&&u.pathname==="/api/settings"){const row=await env.DB.prepare("SELECT masked_suffix,updated_at FROM app_settings WHERE setting_key=?").bind("GOOGLE_MAPS_API_KEY").first();return reply({googleMapsApiKey:{configured:!!row,masked:row?"••••"+row.masked_suffix:null,updatedAt:row?.updated_at||null}})}
  if(request.method==="PUT"&&u.pathname==="/api/settings/google-maps-api-key"){const body=await request.json();const key=typeof body.apiKey==="string"?body.apiKey.trim():"";if(key.length<20||key.length>256||!/^[A-Za-z0-9_-]+$/.test(key))return reply({error:"API 密钥格式无效"},400);const v=await encrypt(key,env);await env.DB.prepare("INSERT INTO app_settings(setting_key,ciphertext,iv,masked_suffix,updated_at) VALUES(?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET ciphertext=excluded.ciphertext,iv=excluded.iv,masked_suffix=excluded.masked_suffix,updated_at=CURRENT_TIMESTAMP").bind("GOOGLE_MAPS_API_KEY",v.ciphertext,v.iv,key.slice(-4)).run();await env.DB.prepare("INSERT INTO audit_log(id,action,details) VALUES(?,?,?)").bind(crypto.randomUUID(),"google_maps_api_key_updated","Encrypted provider credential updated").run();return reply({success:true})}
  if(request.method==="DELETE"&&u.pathname==="/api/settings/google-maps-api-key"){await env.DB.prepare("DELETE FROM app_settings WHERE setting_key=?").bind("GOOGLE_MAPS_API_KEY").run();await env.DB.prepare("INSERT INTO audit_log(id,action) VALUES(?,?)").bind(crypto.randomUUID(),"google_maps_api_key_removed").run();return reply({success:true})}

  if(request.method==="GET"&&u.pathname==="/api/tasks"){
   const rows=await env.DB.prepare("SELECT t.id,t.query_text,t.country_code,t.region_label,t.language_code,t.status,t.result_limit,t.created_at,r.status AS run_status,r.pages_completed,r.results_seen,CASE WHEN r.next_page_token IS NULL OR r.next_page_token='' THEN 0 ELSE 1 END AS has_next_page FROM search_tasks t LEFT JOIN search_runs r ON r.task_id=t.id WHERE r.id IS NULL OR r.id=(SELECT r2.id FROM search_runs r2 WHERE r2.task_id=t.id ORDER BY r2.updated_at DESC LIMIT 1) ORDER BY t.created_at DESC LIMIT 100").all();
   return reply({tasks:rows.results||[]});
  }
  if(request.method==="POST"&&u.pathname==="/api/tasks"){
   const b=await request.json();const q=typeof b.textQuery==="string"?b.textQuery.trim():"";const region=typeof b.regionLabel==="string"?b.regionLabel.trim():"";const country=typeof b.regionCode==="string"?b.regionCode.trim().toUpperCase():"";const lang=typeof b.languageCode==="string"?b.languageCode.trim():"en";const limit=Number.isInteger(b.resultLimit)?b.resultLimit:60;
   if(q.length<3||q.length>300)return reply({error:"textQuery must be 3–300 characters"},400);
   if(region.length>120||!(country===""||/^[A-Z]{2}$/.test(country))||!/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(lang)||limit<1||limit>60)return reply({error:"Invalid region, language or resultLimit (1–60)"},400);
   const id=crypto.randomUUID(),runId=crypto.randomUUID();
   await env.DB.prepare("INSERT INTO search_tasks(id,query_text,country_code,region_label,language_code,status,result_limit) VALUES(?,?,?,?,?,'draft',?)").bind(id,q,country||null,region||null,lang,limit).run();
   await env.DB.prepare("INSERT INTO search_runs(id,task_id,status) VALUES(?,?,'queued')").bind(runId,id).run();
   await env.DB.prepare("INSERT INTO audit_log(id,action,details) VALUES(?,?,?)").bind(crypto.randomUUID(),"search_task_created","Manual Places search task created").run();
   return reply({success:true,task:{id,textQuery:q,regionLabel:region||null,regionCode:country||null,languageCode:lang,resultLimit:limit,status:"draft"}},201);
  }
  const runMatch=u.pathname.match(/^\/api\/tasks\/([0-9a-f-]{36})\/run$/i);
  if(request.method==="POST"&&runMatch){
   const taskId=runMatch[1];
   const task=await env.DB.prepare("SELECT * FROM search_tasks WHERE id=?").bind(taskId).first();
   if(!task)return reply({error:"未找到该任务"},404);
   if(task.status==="completed")return reply({error:"该任务已完成"},409);
   let run=await env.DB.prepare("SELECT * FROM search_runs WHERE task_id=? ORDER BY updated_at DESC LIMIT 1").bind(taskId).first();
   if(!run){const rid=crypto.randomUUID();await env.DB.prepare("INSERT INTO search_runs(id,task_id,status) VALUES(?,?,'queued')").bind(rid,taskId).run();run=await env.DB.prepare("SELECT * FROM search_runs WHERE id=?").bind(rid).first()}
   if(run.next_page_token&&run.token_expires_at&&Date.parse(run.token_expires_at)<Date.now())return reply({error:"Google 分页令牌已过期，请创建新任务重新开始搜索。"},409);
   const lock=await env.DB.prepare("UPDATE search_runs SET status='running',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status IN ('queued','paused','failed')").bind(run.id).run();
   if(!lock.meta?.changes)return reply({error:"该任务正在执行或当前不可用"},409);
   const keyRow=await env.DB.prepare("SELECT ciphertext,iv FROM app_settings WHERE setting_key=?").bind("GOOGLE_MAPS_API_KEY").first();
   if(!keyRow){await env.DB.prepare("UPDATE search_runs SET status='paused',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(run.id).run();return reply({error:"尚未配置 Google Maps API 密钥"},409)}
   const day=new Date().toISOString().slice(0,10);
   const quota=await env.DB.prepare("INSERT INTO api_usage_daily(day_utc,request_count) VALUES(?,1) ON CONFLICT(day_utc) DO UPDATE SET request_count=request_count+1,updated_at=CURRENT_TIMESTAMP WHERE request_count<100 RETURNING request_count").bind(day).first();
   if(!quota){await env.DB.prepare("UPDATE search_runs SET status='paused',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(run.id).run();return reply({error:"已达到每日安全上限（100 次 Places 请求），请明天再试。"},429)}
   let apiKey;
   try{apiKey=await decrypt(keyRow,env)}catch(e){await env.DB.prepare("UPDATE search_runs SET status='failed',last_error_code='CREDENTIAL_DECRYPTION',last_error_message='Unable to decrypt configured API key',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(run.id).run();return reply({error:"无法解密 Google Maps API 密钥，请检查 CONFIG_ENCRYPTION_KEY。"},500)}
   const existing=Number(run.results_seen||0);const pageSize=Math.min(20,Math.max(1,Number(task.result_limit)-existing));
   const body={textQuery:task.region_label?task.query_text+" "+task.region_label:task.query_text,pageSize,languageCode:task.language_code};
   if(task.country_code)body.regionCode=task.country_code;
   if(run.next_page_token)body.pageToken=run.next_page_token;
   let response,data;
   try{
    response=await fetch("https://places.googleapis.com/v1/places:searchText",{method:"POST",headers:{"content-type":"application/json","X-Goog-Api-Key":apiKey,"X-Goog-FieldMask":"places.id,nextPageToken"},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
    data=await response.json();
   }catch(e){await env.DB.prepare("UPDATE search_runs SET status='failed',last_error_code='NETWORK_ERROR',last_error_message='Places API request failed',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(run.id).run();await env.DB.prepare("UPDATE search_tasks SET status='paused' WHERE id=?").bind(taskId).run();return reply({error:"Places API 请求失败，请重试该任务。"},502)}
   if(!response.ok){
    const gcode=data?.error?.status||String(response.status);const msg=String(data?.error?.message||"Google Places API 拒绝了请求").slice(0,300);
    await env.DB.prepare("UPDATE search_runs SET status='failed',last_error_code=?,last_error_message=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(gcode,msg,run.id).run();
    await env.DB.prepare("UPDATE search_tasks SET status='paused' WHERE id=?").bind(taskId).run();
    return reply({error:"Google Places API 错误："+msg,googleStatus:gcode},502);
   }
   const ids=[...new Set((data.places||[]).map(p=>p.id).filter(x=>typeof x==="string"&&x.length>0))];
   for(const placeId of ids){await env.DB.prepare("INSERT INTO places_index(place_id) VALUES(?) ON CONFLICT(place_id) DO UPDATE SET last_seen_at=CURRENT_TIMESTAMP").bind(placeId).run();await env.DB.prepare("INSERT OR IGNORE INTO search_results(task_id,place_id) VALUES(?,?)").bind(taskId,placeId).run()}
   const countRow=await env.DB.prepare("SELECT COUNT(*) AS n FROM search_results WHERE task_id=?").bind(taskId).first();
   const total=Number(countRow?.n||0),pages=Number(run.pages_completed||0)+1;
   const next=(typeof data.nextPageToken==="string"&&data.nextPageToken&&total<Number(task.result_limit))?data.nextPageToken:null;
   const expiry=next?new Date(Date.now()+3600000).toISOString():null;
   const status=next?"paused":"completed";
   await env.DB.prepare("UPDATE search_runs SET status=?,pages_completed=?,results_seen=?,next_page_token=?,token_expires_at=?,last_error_code=NULL,last_error_message=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status,pages,total,next,expiry,run.id).run();
   await env.DB.prepare("UPDATE search_tasks SET status=?,started_at=COALESCE(started_at,CURRENT_TIMESTAMP),completed_at=CASE WHEN ?='completed' THEN CURRENT_TIMESTAMP ELSE NULL END WHERE id=?").bind(status,status,taskId).run();
   await env.DB.prepare("INSERT INTO audit_log(id,action,details) VALUES(?,?,?)").bind(crypto.randomUUID(),"search_task_page_completed","Manual Places page processed; IDs only").run();
   return reply({success:true,taskId,pageNumber:pages,returnedIds:ids.length,totalUniquePlaceIds:total,limit:Number(task.result_limit),hasNextPage:!!next,status,dailyRequestsUsed:Number(quota.request_count),dailySafetyLimit:100});
  }
  return reply({error:"未找到资源"},404);
 }catch(e){return reply({error:e?.message||"服务器内部错误"},500)}
}};
