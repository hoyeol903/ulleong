import { notFound } from "next/navigation";
import Ride from "../../../components/Ride";
import Said from "../../../components/Said";
import Source from "../../../components/Source";
import { CARS, carOf } from "../../../lib/cars";
import { questionUrl, QUESTIONS, type Facts } from "../../../lib/genrank";
import { meta } from "../../../lib/site";
import { asksOf, current, WEEKS } from "../../../lib/week";

const count = (f: Facts, slug: string, id: string) => f.asks[slug].cars.find(([k]) => k === id)?.[1] ?? 0;
export const revalidate = 21600;
export const dynamicParams = false;
type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => CARS.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Props) {
  const c = carOf((await params).id); if (!c) return {};
  return meta(`/car/${c.id}`, `${c.name} 뒷자리 멀미 줄이는 법 찾기 - 울렁`, c.manual ? `${c.maker} ${c.name}의 회생제동을 한 단계 낮추는 방법과, 뒷자리에서 울렁인 횟수를 전후로 비교하는 방법이에요.` : `${c.maker} ${c.name} 시승 때 뒷자리에서 울렁인 횟수를 재고, 직전에 차가 어떻게 움직였는지 찾아보세요.`);
}
export default async function CarPage({ params }: Props) {
  const c = carOf((await params).id); if (!c) notFound();
  const facts = await current(), asks = asksOf(facts, c.id), mine = facts.cars[c.id], told = facts.all?.cars[c.id];
  const weeks = WEEKS.filter((w) => Object.values(w.q).some((q) => q.cars[c.id])).length;
  const most = asks.toSorted((a, b) => count(facts, b, c.id) - count(facts, a, c.id))[0];
  return (
    <Ride facts={facts} first={c.name} ask={most} lead={<p className="lead">{mine ? <>이번 주 {c.name} 이름이 나온 AI 답변 {mine.n}개 중 멀미를 말한 답은 <b>{mine.say.sick}개</b>였어요. 가장 많이 나온 질문은 <a href={questionUrl(most)}>{QUESTIONS[most]}</a>예요.</> : <>이번 주 AI 답변에는 {c.name} 이름이 나오지 않았어요.</>}</p>}>
      <section><h2>{c.name} 회생제동 낮추기</h2>
        {told && <><div className="hole gap"><span>{c.name} 이름이 나온 답 {told.n}개 중<br />이 방법을 알려준 답</span><b>{told.lower}개</b></div><Source from={facts.all!.gap.from} week={facts.all!.gap.to} /></>}
        {c.manual ? <><p>운전자가 <b>오른쪽 패들을 짧게 한 번</b> 당기면 한 단계 내려가요. 계기판에서 단계를 확인하세요.</p><p>{c.manual.hold}</p><p><a href={c.manual.url}>{c.maker} {c.manual.year}년형 설명서에서 확인</a></p></>
          : <p>이 차의 공식 설명서에서는 방법을 확인하지 못했어요. 시승 직원에게 &ldquo;회생제동을 한 단계 낮춰주세요&rdquo;라고 말하거나, 차 안의 설명서를 보세요.</p>}</section>
      <section><h2>AI가 이 차 이야기를 하며 한 말</h2>
        <p>{mine ? <>이번 주 AI의 차 추천 답변 {facts.n}개 중 <b>{mine.n}개</b>에 나왔고, 그 답변에 아래 말이 들어 있었어요.</> : "이번 주 답변에는 나오지 않았어요."} 저장해둔 {WEEKS.length}주 가운데 {weeks}주에 나왔어요. 많이 나왔다고 멀미가 적은 차는 아니에요.</p>
        {mine && <Said n={mine.n} say={mine.say} />}
        <Source week={facts.week} stale={facts.stale} slugs={mine ? asks : undefined} /></section>
    </Ride>
  );
}
