import { ev } from "../../lib/testdrive";
import { ogImage, ogSize } from "../../lib/og";
export const alt = `시승하라는 답 ${ev.all.length}개, 뒷자리에 앉아보라는 답 ${ev.sit.length}개`; export const size = ogSize; export const contentType = "image/png";
export default function Image() { return ogImage(["시승하라는 답", `${ev.all.length}개, 뒷자리도`, `앉아보라는 답 ${ev.sit.length}개`]); }
