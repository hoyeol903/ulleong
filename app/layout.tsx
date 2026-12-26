import type { Metadata, Viewport } from "next";
import { Gasoek_One, IBM_Plex_Sans_KR } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "../lib/site";
import "./globals.css";
const sign = Gasoek_One({ weight: "400", subsets: ["latin"], variable: "--font-sign", preload: false });
const body = IBM_Plex_Sans_KR({ weight: ["400", "600"], subsets: ["latin"], variable: "--font-body", preload: false });
export const metadata: Metadata = { metadataBase: new URL(SITE) };
export const viewport: Viewport = { themeColor: "#d5dfda" };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${sign.variable} ${body.variable}`}><body>{children}
      <footer className="site"><nav aria-label="울렁 안내"><Link href="/">첫 화면</Link><Link href="/finding">AI 답변에서 찾은 것</Link><Link href="/how">재는 법</Link></nav>
        <p>출처: <a href="https://www.genrank.com">GenRank.com</a></p></footer></body></html>
  );
}
