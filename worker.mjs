import {dispatch} from './engine.mjs';
export default {
 async fetch(req,env){
  const origin=req.headers.get('Origin');
  const headers={'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  const respond=(status,body)=>new Response(status===204?null:JSON.stringify(body),{status,headers});
  if(origin!==env.ALLOWED_ORIGIN||!env.ACCESS_TOKEN||env.ACCESS_TOKEN.length<32)return respond(403,{error:'Sunucu erişime kapalı.'});
  Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'300'});
  if(req.method==='OPTIONS')return respond(204,null);
  if(req.method!=='POST')return respond(405,{error:'POST gerekli.'});
  if(req.headers.get('Authorization')!=='Bearer '+env.ACCESS_TOKEN)return respond(401,{error:'Sunucu erişim parolası geçersiz.'});
  const route=new URL(req.url).pathname.match(/^\/api\/(status|grounded|youtube|channel)$/)?.[1];
  if(!route)return respond(404,{error:'Geçersiz adres.'});
  const reader=req.body?.getReader();let n=0,body='';const dec=new TextDecoder();
  try{
   if(reader)for(;;){const {done,value}=await reader.read();if(done)break;if((n+=value.length)>4000){await reader.cancel();return respond(413,{error:'Girdi çok büyük.'});}body+=dec.decode(value,{stream:true});}
   body+=dec.decode();
   const result=await dispatch(route,JSON.parse(body||'{}'),env);
   return respond(result.status,result.body);
  }catch{return respond(400,{error:'Geçersiz istek.'});}
 }
};
