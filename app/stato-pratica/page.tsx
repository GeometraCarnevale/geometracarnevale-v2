import Link from "next/link";
import type {Metadata} from "next";
import Lookup from "./Lookup";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Area clienti | Geom. Leonardo Carnevale",robots:{index:false,follow:false}};
export default function Page(){return <main className="min-h-screen bg-[#0d0d0d] px-6 py-12 text-white"><header className="mx-auto max-w-5xl"><Link href="/">Geom. Leonardo Carnevale</Link></header><section className="mx-auto mt-16 max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8"><h1 className="mb-6 text-4xl font-light">Stato pratica</h1>{process.env.PORTAL_ENABLED==="true"?<Lookup/>:<p>Il servizio di consultazione delle pratiche è in preparazione.</p>}<a href="https://wa.me/393319680185" className="mt-6 inline-block underline">Contattami su WhatsApp</a><p className="mt-4 text-sm text-zinc-400"><Link href="/stato-pratica/privacy" className="underline">Informativa privacy Area Clienti</Link></p></section></main>;}
