import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "./site-origin";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_ORIGIN}/`,
      priority: 1,
    },
    {
      url: `${SITE_ORIGIN}/certificazione-energetica-ape`,
      priority: 0.9,
    },
    {
      url: `${SITE_ORIGIN}/pratiche-catastali`,
      priority: 0.9,
    },
    {
      url: `${SITE_ORIGIN}/pratiche-urbanistiche`,
      priority: 0.9,
    },
    {
      url: `${SITE_ORIGIN}/apertura-attivita`,
      priority: 0.9,
    },
    {
      url: `${SITE_ORIGIN}/perizie-tecniche`,
      priority: 0.9,
    },
    { url: `${SITE_ORIGIN}/docfa-roma`, priority: 0.8 },
    { url: `${SITE_ORIGIN}/voltura-catastale-roma`, priority: 0.8 },
    { url: `${SITE_ORIGIN}/cila-roma`, priority: 0.8 },
    { url: `${SITE_ORIGIN}/perizia-immobiliare-roma`, priority: 0.8 },
  ];
}
