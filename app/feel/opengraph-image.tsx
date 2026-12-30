import { ogImage, ogSize } from "../../lib/og";
export const alt = "뒷자리에서 울렁인 순간을 보냈어요"; export const size = ogSize; export const contentType = "image/png";
export default function Image() { return ogImage(["뒷자리에서 울렁인", "순간을 보냈어요"]); }
