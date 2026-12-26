import type { Metadata } from "next";
/** 배포 주소. SITE_URL을 넣거나, Vercel이면 자동으로 채워진다 */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE = process.env.SITE_URL ?? (host ? `https://${host}` : "http://localhost:3212");
/** 페이지마다 다른 제목, 설명, 대표 주소 */
export const meta = (path: string, title: string, description: string): Metadata => ({
  title, description, alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "울렁", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title, description },
});
