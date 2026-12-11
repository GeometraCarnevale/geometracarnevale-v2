import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
const reply = (data: unknown, status=200) => NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req: NextRequest) {
 const url=process.env.SUPABASE_URL, key=(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY), pepper=process.env.PORTAL_PEPPER;
 if (!url || !key || !pepper || pepper.length<32 || process.env.PORTAL_ENABLED!=="true") return reply({error:"Servizio non disponibile"},503);
 const hash=(kind:string,value:string)=>createHmac("sha256",pepper).update(kind+":"+value).digest("hex");
 const headers={apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json"};
 const call=(path:string,init:RequestInit={})=>fetch(url+"/rest/v1/"+path,{...init,headers,cache:"no-store"});
 try {
  const raw=await req.text(); if(raw.length>2048) return reply({error:"Richiesta non valida"},400);
  const body=JSON.parse(raw);
  const code=typeof body.code==="string"?body.code.trim().toUpperCase():"";
  const cf=typeof body.cf==="string"?body.cf.trim().toUpperCase():"";
  if(!/^[A-F0-9]{32}$/.test(code)||! /^[A-Z0-9]{16}$/.test(cf)) return reply({error:"Credenziali non valide"},400);
  const ipHeader=process.env.PORTAL_HOSTING==="netlify"?"x-nf-client-connection-ip":"x-vercel-forwarded-for";
  const ip=req.headers.get(ipHeader)?.split(",")[0]?.trim()||"unknown";
  for(const bucket of [hash("ip",ip),hash("code",code)]) {
   const limit=await call("rpc/portal_allow_attempt",{method:"POST",body:JSON.stringify({p_bucket:bucket})});
   if(!limit.ok) return reply({error:"Servizio non disponibile"},503);
   if(await limit.json()!==true) return reply({error:"Troppi tentativi. Riprova più tardi."},429);
  }
  const q=new URLSearchParams({select:"id,numero,servizio,stato,updated_at",codice_hash:"eq."+hash("code",code),cf_hash:"eq."+hash("cf",cf),accesso_attivo:"eq.true",or:"(conclusa_at.is.null,conclusa_at.gt."+new Date(Date.now()-90*86400000).toISOString()+")",limit:"1"});
  const result=await call("pratiche?"+q); if(!result.ok) return reply({error:"Servizio non disponibile"},503);
  const rows=await result.json(); if(!rows.length) return reply({error:"Credenziali non valide"},401);
  const {id,...practice}=rows[0];
  const updates=await call("aggiornamenti_pratica?"+new URLSearchParams({select:"messaggio,created_at",pratica_id:"eq."+id,order:"created_at.desc",limit:"100"}));
  if(!updates.ok) return reply({error:"Servizio non disponibile"},503);
  return reply({...practice,aggiornamenti:await updates.json()});
 } catch {return reply({error:"Richiesta non disponibile"},400);}
}
