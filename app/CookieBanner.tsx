"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import {usePathname} from "next/navigation";

export default function CookieBanner() {
  const path = usePathname();
  if (path === '/admin' || path?.startsWith('/admin/') || path === '/stato-pratica' || path?.startsWith('/stato-pratica/')) return null;
  return <MarketingConsent/>;
}

function MarketingConsent() {
  const [visible, setVisible] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const choice = window.localStorage.getItem("cookie-consent-v2");
    setAllowed(choice === "all");
    if (!choice) setVisible(true);
  }, []);

  function saveChoice(choice: "all" | "essential" | "reject") {
    window.localStorage.setItem("cookie-consent-v2", choice);
    if (allowed && choice !== "all") { window.location.reload(); return; }
    setAllowed(choice === "all");
    setVisible(false);
  }

  return (<>
    {allowed && <><Script src="https://www.googletagmanager.com/gtag/js?id=AW-18192593806" strategy="afterInteractive" /><Script id="google-ads" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag("js", new Date()); gtag("config", "AW-18192593806");`}</Script></>}
    {!visible && <button type="button" onClick={() => setVisible(true)} className="fixed bottom-2 left-2 z-40 rounded-full bg-black text-white border border-white/30 px-3 py-2 text-xs">Preferenze cookie</button>}
    {visible && (
    <div className="fixed bottom-6 left-1/2 z-50 w-[95%] max-w-3xl -translate-x-1/2 rounded-3xl border border-white/10 bg-black/90 p-6 shadow-2xl backdrop-blur-2xl">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mb-2 text-sm uppercase tracking-[0.2em] text-white">Cookie Policy</p>
          <a className="text-sm underline" href="https://www.iubenda.com/privacy-policy/37569311/cookie-policy">Informativa cookie</a><p className="max-w-xl text-sm leading-relaxed text-zinc-400">Utilizziamo strumenti tecnici necessari e, solo con il tuo consenso, Google Ads per misurare la pubblicità.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => saveChoice("all")} className="rounded-full bg-white px-5 py-3 text-xs uppercase tracking-[0.2em] text-black transition hover:bg-zinc-200">Accetta tutti</button>
          <button type="button" onClick={() => saveChoice("essential")} className="rounded-full border border-white/20 px-5 py-3 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-black">Solo essenziali</button>
          <button type="button" onClick={() => saveChoice("reject")} className="rounded-full border border-white/20 px-5 py-3 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-black">Rifiuta</button>
        </div>
      </div>
    </div>)}
  </>);
}

