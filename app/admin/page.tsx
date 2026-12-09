import type {Metadata} from "next";
import Admin from "./Admin";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = {title:"Amministrazione | Geom. Carnevale",robots:{index:false,follow:false}};
export default function Page(){
  const enabled = process.env.PORTAL_ENABLED === "true";
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const configured = Boolean(url?.startsWith("https://") && publishableKey?.startsWith("sb_publishable_"));
  return <main className="min-h-screen bg-[#0d0d0d] p-6 text-white">
    <section className="mx-auto max-w-5xl">
      <h1 className="mb-8 text-3xl font-light">Gestione pratiche</h1>
      {!enabled ? <p>Servizio in preparazione.</p> : !configured || !url || !publishableKey ? <p>Configurazione amministrativa temporaneamente non disponibile.</p> : <Admin url={url} publishableKey={publishableKey}/>}
    </section>
  </main>;
}
