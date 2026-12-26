import { Motion } from "../public/motion.js";
/** 차 없이 해보는 20초 길. 실제로 잰 주행이 아니다. 계산은 진짜 주행과 같은 코드로 한다 */
export const LONG = 20;
type Part = [start: number, length: number, kind: "go" | "brake" | "bump", size: number];
const ROAD = (soft: boolean): Part[] => [[0.6, 2.2, "go", 1.5], [4, 1.7, "brake", soft ? 1.1 : 2.6], [6.6, 1.6, "go", 1.4], [9, 1.6, "brake", soft ? 1 : 2.4], [11.6, 0.3, "bump", 5], [13.2, 1.7, "brake", soft ? 1.1 : 2.7], [15.6, 1.4, "go", 1.3], [17.4, 1.7, "brake", soft ? 1 : 2.3]];
export class Practice {
  motion = new Motion(); private at = 0; private road: Part[];
  constructor(soft: boolean) { this.road = ROAD(soft); }
  to(t: number) {
    for (; this.at <= Math.min(t, LONG); this.at += 1 / 60) {
      let ahead = 0, up = 0;
      for (const [s, d, k, a] of this.road) if (this.at >= s && this.at <= s + d) { const f = a * Math.sin(((this.at - s) / d) * Math.PI); if (k === "bump") up += f; else ahead += k === "go" ? f : -f; }
      this.motion.feed(this.at, [0, ahead, up], [0, ahead, up + 9.81]);
    }
  }
}
