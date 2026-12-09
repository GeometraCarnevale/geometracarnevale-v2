import type {Metadata} from "next";
import Admin from "./Admin";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Amministrazione | Geom. Carnevale",robots:{index:false,follow:false}};
export default function Page(){return <main className="min-h-screen bg-[#0d0d0d] p-6 text-white"><section className="mx-auto max-w-5xl"><h1 className="mb-8 text-3xl font-light">Gestione pratiche</h1>{process.env.PORTAL_ENABLED==="true"&&process.env.SUPABASE_URL&&process.env.SUPABASE_PUBLISHABLE_KEY?<Admin url={process.env.SUPABASE_URL} publishableKey={process.env.SUPABASE_PUBLISHABLE_KEY}/>:<p>Servizio in preparazione.</p>}</section></main>;}
