import { ImageResponse } from "next/og";
export const ogSize = { width: 1200, height: 630 };
/** 그림에 쓰는 글자만 담은 글꼴을 빌드할 때 받는다 */
async function sign(text: string) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Gasoek+One&text=${encodeURIComponent(text)}`)).text();
  const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
  if (!url) throw new Error("공유 그림 글꼴을 받지 못했습니다");
  return (await fetch(url)).arrayBuffer();
}
export async function ogImage(lines: string[]) {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#d5dfda", color: "#16322b", fontFamily: "sign", alignItems: "center", justifyContent: "space-between", padding: "0 70px" }}>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 76, lineHeight: 1.3 }}>{lines.map((l) => <div key={l} style={{ display: "flex" }}>{l}</div>)}</div>
      <div style={{ display: "flex", width: 330, height: 330, background: "#cfe03a", alignItems: "center", justifyContent: "center", fontSize: 116 }}>울렁</div>
    </div>, { ...ogSize, fonts: [{ name: "sign", data: await sign(lines.join("") + "울렁"), weight: 400, style: "normal" }] });
}
