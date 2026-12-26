import { ogImage, ogSize } from "../lib/og";
export const alt = "전기차 뒷자리, 울렁이면 누르세요"; export const size = ogSize; export const contentType = "image/png";
export default function Image() { return ogImage(["전기차 뒷자리,", "울렁이면 누르세요"]); }
