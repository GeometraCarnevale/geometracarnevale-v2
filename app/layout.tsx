import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import CookieBanner from "./CookieBanner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.geometracarnevale.it"),
  alternates: { canonical: "/" },
  title: "Geom. Leonardo Carnevale | Pratiche Catastali e Urbanistiche Roma",
  description:
    "Leonardo Carnevale, geometra a Roma. Pratiche catastali, pratiche urbanistiche, APE, condoni edilizi, SCIA nuova attività, occupazione di suolo pubblico e perizie di stima.",
  verification: {
    google: "fA9j3spwoFpcH3Gqditfx6pTQIIgR9yqb_hbSB6DysY",
  },
  keywords: [
    "geometra Roma",
    "Leonardo Carnevale",
    "pratiche catastali Roma",
    "pratiche urbanistiche Roma",
    "APE Roma",
    "SCIA Roma",
    "condoni edilizi Roma",
    "perizie di stima Roma"
  ],
  openGraph: {
    title: "Leonardo Carnevale | Geometra Roma",
    description:
      "Consulenza tecnica per pratiche catastali, urbanistiche, APE, condoni edilizi, SCIA, OSP e perizie.",
    url: "https://www.geometracarnevale.it",
    siteName: "Geometra Carnevale",
    locale: "it_IT",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="it">
      <body className={`${inter.variable} font-sans`}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context":"https://schema.org","@type":"ProfessionalService","name":"Geom. Leonardo Carnevale","url":"https://www.geometracarnevale.it","areaServed":{"@type":"City","name":"Roma"},"description":"Pratiche catastali, urbanistiche, certificazioni energetiche e perizie tecniche."}).replace(/</g, "\\u003c") }} />
  {children}

  <CookieBanner />
</body>
    </html>
  );
}
