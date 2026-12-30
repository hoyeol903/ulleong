import type { MetadataRoute } from "next";
import { CARS } from "../lib/cars";
import { QUESTIONS } from "../lib/genrank";
import { SITE } from "../lib/site";
import { LAST } from "../lib/week";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/finding", "/how", "/feel", ...Object.keys(QUESTIONS).map((s) => `/ask/${s}`), ...CARS.map((c) => `/car/${c.id}`)].map((p) => ({ url: new URL(p, SITE).href, lastModified: LAST.week }));
}
