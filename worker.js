const allowedOrigin='https://he199809.github.io';
function response(data,status=200,origin=allowedOrigin){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'Content-Type','cache-control':'no-store','vary':'Origin'}})}
async function ipKey(ip,secret){const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(ip.trim().toLowerCase()))),x=>x.toString(16).padStart(2,'0')).join('')}
export default {async fetch(req,env){
const origin=req.headers.get('Origin');if(origin&&origin!==allowedOrigin)return response({error:'来源不允许'},403);
if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{'access-control-allow-origin':allowedOrigin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'Content-Type','access-control-max-age':'600','vary':'Origin'}});
const path=new URL(req.url).pathname;
try{
if(path==='/api/health'&&req.method==='GET'){
const databaseBound=!!env.DB&&typeof env.DB.prepare==='function';
const secretPresent=typeof env.IP_HASH_SECRET==='string'&&env.IP_HASH_SECRET.length>0;
const secretValid=secretPresent&&env.IP_HASH_SECRET.length>=32;
let tableReady=false;
if(databaseBound){try{await env.DB.prepare('SELECT ip_key, ids FROM ballots LIMIT 0').all();tableReady=true}catch{}}
const ready=databaseBound&&secretValid&&tableReady;
return response({ready,databaseBound,secretPresent,secretValid,tableReady,version:'diagnostic-v1'},ready?200:503);
}
if(!env.DB||typeof env.DB.prepare!=='function')return response({error:'缺少 D1 数据库绑定 DB',code:'DB_MISSING'},503);
if(typeof env.IP_HASH_SECRET!=='string'||!env.IP_HASH_SECRET.length)return response({error:'缺少运行时密钥 IP_HASH_SECRET',code:'SECRET_MISSING'},503);
if(env.IP_HASH_SECRET.length<32)return response({error:'IP_HASH_SECRET 长度不足32字符',code:'SECRET_TOO_SHORT'},503);
if(path==='/api/results'&&req.method==='GET'){
const result=await env.DB.batch([env.DB.prepare('SELECT count(*) AS voters, coalesce(sum(json_array_length(ids)),0) AS total FROM ballots'),env.DB.prepare('SELECT CAST(j.value AS INTEGER) AS id, count(*) AS votes FROM ballots, json_each(ballots.ids) AS j GROUP BY j.value')]);
return response({voters:result[0].results[0].voters,total:result[0].results[0].total,counts:result[1].results});
}
if(path==='/api/vote'&&req.method==='POST'){
if(!req.headers.get('content-type')?.startsWith('application/json'))return response({error:'无效请求格式'},415);
const ip=req.headers.get('CF-Connecting-IP');if(!ip||ip.includes(','))return response({error:'无法验证网络地址'},403);
const raw=await req.text();if(raw.length>1024)return response({error:'选票过长'},413);
let data;try{data=JSON.parse(raw)}catch{return response({error:'选票格式错误'},400)}
const ids=data?.ids;if(!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length||ids.some(id=>!Number.isInteger(id)||id<1||id>78))return response({error:'请选择1–4部不同的有效作品'},400);
const key=await ipKey(ip,env.IP_HASH_SECRET);
const result=await env.DB.prepare('INSERT INTO ballots(ip_key,ids) VALUES (?,?) ON CONFLICT(ip_key) DO NOTHING').bind(key,JSON.stringify(ids.sort((a,b)=>a-b))).run();
if(result.meta.changes!==1)return response({error:'该公网IP已提交过选票，不能重复投票'},409);
return response({ok:true},201);
}
return response({error:'接口不存在'},404);
}catch{return response({error:'后台暂时不可用，请稍后重试'},503)}
}};
