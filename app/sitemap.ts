import type { MetadataRoute } from "next";
import { CARS } from "../lib/cars";
import { SITE } from "../lib/site";
import { LAST } from "../lib/week";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/finding", "/how", ...CARS.map((c) => `/car/${c.id}`)].map((p) => ({ url: new URL(p, SITE).href, lastModified: LAST.week }));
}
