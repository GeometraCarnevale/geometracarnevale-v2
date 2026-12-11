import { NextRequest, NextResponse } from "next/server";
import { createHmac, randomBytes } from "node:crypto";
export const runtime="nodejs";
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
const states=["Incarico ricevuto","Documentazione acquisita","In lavorazione","In attesa di integrazione","Presentata","Conclusa","Archiviata"];
async function authorize(req:NextRequest){
 const url=process.env.SUPABASE_URL,key=(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY),pepper=process.env.PORTAL_PEPPER;
 if(!url||!key||!pepper||pepper.length<32||process.env.PORTAL_ENABLED!=="true") return null;
 const token=req.headers.get("authorization");
 if(!token?.startsWith("Bearer ")) return null;
 const user=await fetch(url+"/auth/v1/user",{headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY || key,Authorization:token},cache:"no-store"});
 if(!user.ok)return null;
 const {id}=await user.json();
 if(typeof id!=="string"||! /^[0-9a-f-]{36}$/i.test(id))return null;
 const call=(path:string,init:RequestInit={})=>fetch(url+"/rest/v1/"+path,{...init,headers:{apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json",Prefer:"return=representation"},cache:"no-store"});
 // Parse the session claim only after the Auth server has validated the token.
 const jwt=token.slice(7).split(".");
 if(jwt.length!==3)return null;
 let claims:{sub?:string;session_id?:string};
 try{claims=JSON.parse(Buffer.from(jwt[1],"base64url").toString("utf8"));}catch{return null;}
 if(claims.sub!==id||typeof claims.session_id!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(claims.session_id))return null;
 const session=await call("rpc/portal_admin_session_valid",{method:"POST",body:JSON.stringify({p_user:id,p_session:claims.session_id})});
 if(!session.ok||await session.json()!==true)return null;
 return {call,hash:(kind:string,value:string)=>createHmac("sha256",pepper).update(kind+":"+value).digest("hex")};
}
export async function GET(req:NextRequest){
 try{const a=await authorize(req);if(!a)return reply({error:"Accesso non autorizzato"},403);
 const r=await a.call("pratiche?select=id,numero,servizio,stato,accesso_attivo,updated_at,conclusa_at,aggiornamenti_pratica(messaggio,created_at)&order=updated_at.desc&limit=200");
 return r.ok?reply(await r.json()):reply({error:"Errore archivio"},503);
 }catch{return reply({error:"Servizio non disponibile"},503);}
}
export async function POST(req:NextRequest){
 try{const a=await authorize(req);if(!a)return reply({error:"Accesso non autorizzato"},403);
 const raw=await req.text();if(raw.length>4096)return reply({error:"Richiesta non valida"},400);
 const b=JSON.parse(raw);
 if(typeof b.numero!=="string"||! /^[A-Z0-9-]{1,40}$/.test(b.numero)||typeof b.servizio!=="string"||!b.servizio.trim()||b.servizio.length>150||typeof b.cf!=="string"||! /^[A-Z0-9]{16}$/.test(b.cf)||!states.includes(b.stato))return reply({error:"Dati non validi"},400);
 const code=randomBytes(16).toString("hex").toUpperCase();
 const r=await a.call("pratiche",{method:"POST",body:JSON.stringify({numero:b.numero,servizio:b.servizio,stato:b.stato,codice_hash:a.hash("code",code),cf_hash:a.hash("cf",b.cf),accesso_attivo:true})});
 return r.ok?reply({code},201):reply({error:"Impossibile creare la pratica"},400);
 }catch{return reply({error:"Servizio non disponibile"},503);}
}
export async function PATCH(req:NextRequest){
 try{const a=await authorize(req);if(!a)return reply({error:"Accesso non autorizzato"},403);
 const raw=await req.text();if(raw.length>4096)return reply({error:"Richiesta non valida"},400);
 const b=JSON.parse(raw);
 if(typeof b.id!=="string"||! /^[0-9a-f-]{36}$/i.test(b.id) )return reply({error:"Dati non validi"},400);
 if(b.action==="rotate"){const code=randomBytes(16).toString("hex").toUpperCase();const r=await a.call("pratiche?"+new URLSearchParams({id:"eq."+b.id}),{method:"PATCH",body:JSON.stringify({codice_hash:a.hash("code",code),updated_at:new Date().toISOString()})});return r.ok&&(await r.json()).length?reply({code}):reply({error:"Rigenerazione non riuscita"},400);}
 if(b.action==="change_cf"){const cf=typeof b.cf==="string"?b.cf.trim().toUpperCase():"";if(!/^[A-Z0-9]{16}$/.test(cf))return reply({error:"Codice fiscale non valido: inserire 16 caratteri alfanumerici"},400);const result=await a.call("pratiche?"+new URLSearchParams({id:"eq."+b.id}),{method:"PATCH",body:JSON.stringify({cf_hash:a.hash("cf",cf),updated_at:new Date().toISOString()})});return result.ok&&(await result.json()).length?reply({ok:true}):reply({error:"Modifica codice fiscale non riuscita"},400);}
 if(b.action==="message"){if(typeof b.messaggio!=="string"||!b.messaggio.trim()||b.messaggio.length>1000)return reply({error:"Messaggio non valido"},400);const r=await a.call("aggiornamenti_pratica",{method:"POST",body:JSON.stringify({pratica_id:b.id,messaggio:b.messaggio.trim()})});return r.ok?reply({ok:true}):reply({error:"Invio non riuscito"},400);}
 if(!states.includes(b.stato)||typeof b.attivo!=="boolean")return reply({error:"Dati non validi"},400);
 const r=await a.call("pratiche?"+new URLSearchParams({id:"eq."+b.id}),{method:"PATCH",body:JSON.stringify({stato:b.stato,accesso_attivo:b.attivo,updated_at:new Date().toISOString()})});
 if(!r.ok||!(await r.json()).length)return reply({error:"Aggiornamento non riuscito"},400);
 return reply({ok:true});
 }catch{return reply({error:"Servizio non disponibile"},503);}
}

export async function DELETE(req:NextRequest){
 try{
  const a=await authorize(req);if(!a)return reply({error:"Accesso non autorizzato"},403);
  const raw=await req.text();if(raw.length>1024)return reply({error:"Richiesta non valida"},400);
  const b=JSON.parse(raw);
  if(typeof b.id!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.id)||typeof b.numero!=="string"||! /^[A-Z0-9-]{1,40}$/.test(b.numero))return reply({error:"Dati non validi"},400);
  const filter=new URLSearchParams({id:"eq."+b.id,numero:"eq."+b.numero});
  const result=await a.call("pratiche?"+filter,{method:"DELETE"});
  if(!result.ok||!(await result.json()).length)return reply({error:"Eliminazione non riuscita"},400);
  return reply({ok:true});
 }catch{return reply({error:"Servizio non disponibile"},503);}
}
