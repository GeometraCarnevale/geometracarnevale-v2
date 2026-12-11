// Production release gate: never print credentials or response bodies.
async function verify() {
  const onNetlify = process.env.NETLIFY === "true";
  if (onNetlify && process.env.CONTEXT !== "production") {
    const hasRealSecret = value => Boolean(value && value !== "disabled");
    if (hasRealSecret(process.env.SUPABASE_SECRET_KEY) || hasRealSecret(process.env.SUPABASE_SERVICE_ROLE_KEY) || hasRealSecret(process.env.PORTAL_PEPPER) || process.env.PORTAL_ENABLED === "true") throw new Error("Portal credentials must not be used in Netlify previews");
    return;
  }
  if (!onNetlify && process.env.VERCEL_ENV !== "production") return;
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key, SUPABASE_PUBLISHABLE_KEY: publicKey, PORTAL_PEPPER: pepper, PORTAL_ENABLED: enabled } = process.env;
  if (!enabled && !key) return;
  if (!url || !key?.startsWith("sb_secret_") || !publicKey?.startsWith("sb_publishable_") || !/^[a-f0-9]{64}$/i.test(pepper || "") || !["true","false"].includes(enabled)) throw new Error("Missing or invalid production portal configuration");
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".supabase.co") || parsed.pathname !== "/") throw new Error("Invalid production Supabase URL");
  const endpoint = parsed.origin + "/rest/v1/";
  const options = {headers:{apikey:key},cache:"no-store",signal:AbortSignal.timeout(10000)};
  const result = await fetch(endpoint + "pratiche?select=id,conclusa_at&limit=0",options);
  if (!result.ok) throw new Error("Production database check failed: HTTP "+result.status);
  const session = await fetch(endpoint+"rpc/portal_admin_session_valid", {...options,method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({p_user:"00000000-0000-0000-0000-000000000000",p_session:"00000000-0000-0000-0000-000000000000"})});
  if (!session.ok || await session.json() !== false) throw new Error("Production session guard check failed");
  console.log("Production portal configuration verified (read-only checks).");
  console.log("Production portal enabled: "+(enabled === "true" ? "yes" : "no"));
}
verify().catch(()=>{console.error("Production portal verification failed. Check configuration and Supabase availability.");process.exitCode=1;});
