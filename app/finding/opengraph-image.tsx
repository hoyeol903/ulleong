import checked from "../../data/checked.json";
import { ogImage, ogSize } from "../../lib/og";
export const alt = "멀미가 걱정이면 AI의 답은 BMW, 회생제동을 낮추라는 답은 0개"; export const size = ogSize; export const contentType = "image/png";
export default function Image() { return ogImage(["멀미가 걱정이면", "AI의 답은 BMW", `회생제동 낮추기 ${checked.lower}개`]); }
