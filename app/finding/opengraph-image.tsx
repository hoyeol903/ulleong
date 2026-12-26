import checked from "../../data/checked.json";
import { ogImage, ogSize } from "../../lib/og";
export const alt = "멀미를 말한 AI 답변의 수"; export const size = ogSize; export const contentType = "image/png";
export default function Image() { return ogImage(["AI의 차 추천", `답변 ${checked.answers}개 중`, `멀미 언급 ${checked.say.sick}개`]); }
