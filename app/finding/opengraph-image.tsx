import { ogImage, ogSize } from "../../lib/og";
export const alt = "AI는 시승하라면서 뒷자리를 잊었어요"; export const size = ogSize; export const contentType = "image/png";
export default function Image() { return ogImage(["AI는 시승하라면서", "뒷자리를 잊었어요"]); }
