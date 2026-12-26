import { CARS, carOf } from "../../../lib/cars";
import { ogImage, ogSize } from "../../../lib/og";
export const alt = "뒷자리에서 울렁이면 누르세요"; export const size = ogSize; export const contentType = "image/png";
export const generateStaticParams = () => CARS.map(({ id }) => ({ id }));
export default async function Image({ params }: { params: Promise<{ id: string }> }) { return ogImage([carOf((await params).id)?.name ?? "전기차", "뒷자리에서", "울렁이면 누르세요"]); }
