import { QUESTIONS } from "../../../lib/genrank";
import { ogImage, ogSize } from "../../../lib/og";
export const alt = "추천받은 차, 뒷자리는 타보셨나요"; export const size = ogSize; export const contentType = "image/png";
export const generateStaticParams = () => Object.keys(QUESTIONS).map((slug) => ({ slug }));
export default async function Image({ params }: { params: Promise<{ slug: string }> }) { return ogImage([QUESTIONS[(await params).slug] ?? "전기차", "뒷자리는", "타보셨나요?"]); }
