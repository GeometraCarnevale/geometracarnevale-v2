import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.geometracarnevale.it";

  return [
    {
      url: baseUrl,
      priority: 1,
    },
    {
      url: `${baseUrl}/certificazione-energetica-ape`,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pratiche-catastali`,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pratiche-urbanistiche`,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/apertura-attivita`,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/perizie-tecniche`,
      priority: 0.9,
    },
    { url: `${baseUrl}/docfa-roma`, priority: 0.8 },
    { url: `${baseUrl}/voltura-catastale-roma`, priority: 0.8 },
    { url: `${baseUrl}/cila-roma`, priority: 0.8 },
    { url: `${baseUrl}/perizia-immobiliare-roma`, priority: 0.8 },
  ];
}
