import { ogImage, ogSize } from "../../lib/og";
export const alt = "같은 길을 두 번 달려 비교해요"; export const size = ogSize; export const contentType = "image/png";
export default function Image() { return ogImage(["같은 사람, 같은 길,", "두 번 달려", "비교해요"]); }
