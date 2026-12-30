import Feel from "../../components/Feel";
import Source from "../../components/Source";
import { meta } from "../../lib/site";
import { current, driveAll } from "../../lib/week";
export const metadata = meta("/feel", "운전석은 몰랐던 뒷자리의 순간 - 울렁", "뒷자리에 탄 사람이 울렁인 순간을 보냈어요. 그때 차가 어떻게 움직였는지 휴대폰으로 다시 느껴보세요.");
export const revalidate = 21600;
export default async function FeelPage() {
  const { ev, from, to } = driveAll(await current());
  return <><Feel /><div className="page after-feel"><p>전기차를 시승하라는 AI 답변 {ev.n}개 중 뒷자리도 말한 답은 {ev.look.back}개였어요. 그래서 뒷자리의 느낌은 탄 사람이 직접 알려야 해요.</p><Source from={from} week={to} /></div></>;
}
