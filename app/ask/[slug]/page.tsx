import Link from "next/link";
import { notFound } from "next/navigation";
import Ride from "../../../components/Ride";
import Said from "../../../components/Said";
import Source from "../../../components/Source";
import { carOf } from "../../../lib/cars";
import { QUESTIONS, questionUrl, TOPICS, type Say, type Topic } from "../../../lib/genrank";
import { meta } from "../../../lib/site";
import { current, WEEKS } from "../../../lib/week";

export const revalidate = 21600;
export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => Object.keys(QUESTIONS).map((slug) => ({ slug }));
/** 저장해둔 모든 주에서 이 질문만 더한다 */
function sum(slug: string) {
  const list = WEEKS.map((w) => w.q[slug]), n = list.reduce((s, t) => s + t.answers, 0);
  return { n, say: Object.fromEntries((Object.keys(TOPICS) as Topic[]).map((k) => [k, list.reduce((s, t) => s + t.say[k], 0)])) as Say };
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params, name = QUESTIONS[slug]; if (!name) return {};
  const { n, say } = sum(slug);
  return meta(`/ask/${slug}`, `${name} 추천, 뒷자리 멀미까지 보기 - 울렁`, `AI에게 ${name}를 물은 답변 ${n}개 중 주행거리를 말한 답은 ${say.range}개, 멀미를 말한 답은 ${say.sick}개예요. 추천받은 차의 뒷자리를 직접 재보세요.`);
}
export default async function AskPage({ params }: Props) {
  const { slug } = await params, name = QUESTIONS[slug]; if (!name) notFound();
  const facts = await current(), { n, say } = sum(slug), cars = facts.asks[slug].cars;
  return (
    <Ride facts={facts} ask={slug} lead={<p className="lead">AI에게 &ldquo;<a href={questionUrl(slug)}>{name}</a>&rdquo;를 물은 답변 {n}개 중 멀미를 말한 답은 <b>{say.sick}개</b>였어요.</p>}>
      <section><h2>AI가 {name}를 추천하며 한 말</h2><p>저장해둔 {WEEKS.length}주의 답변 {n}개에 들어 있던 말이에요.</p>
        <Said n={n} say={say} /><Source from={WEEKS[0].week} week={WEEKS.at(-1)!.week} slugs={[slug]} /></section>
      <section><h2>이번 주 답변에 나온 전기차</h2>
        {cars.length ? <ul className="cars">{cars.map(([id, c]) => <li key={id}><Link href={`/car/${id}`}><span>{carOf(id)!.name}</span><b>{c}개</b></Link></li>)}</ul> : <p>울렁이 찾는 전기차 14종은 이번 주 답변에 나오지 않았어요.</p>}
        <Source week={facts.week} stale={facts.stale} slugs={[slug]} /></section>
    </Ride>
  );
}
