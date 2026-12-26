import Link from "next/link";
import Ride from "../components/Ride";
import Said from "../components/Said";
import Source from "../components/Source";
import checked from "../data/checked.json";
import { CARS } from "../lib/cars";
import { QUESTIONS } from "../lib/genrank";
import { meta } from "../lib/site";
import { current } from "../lib/week";

export const revalidate = 21600;
export const metadata = meta("/", "울렁 - 전기차 뒷자리 시승표", `AI의 차 추천 답변 ${checked.answers}개 중 멀미를 말한 답은 ${checked.say.sick}개. 답변에 없는 뒷자리 칸을 시승할 때 직접 재서 채우세요.`);

export default async function Home() {
  const facts = await current();
  const cars = CARS.map((c) => ({ ...c, n: facts.cars[c.id]?.n ?? 0 })).sort((a, b) => b.n - a.n);
  return (
    <Ride facts={facts} lead={<p className="lead">AI의 차 추천 답변 {checked.answers}개 중 {checked.say.range}개가 주행거리를 말할 때, 멀미를 말한 답은 <b>{checked.say.sick}개</b>였어요. <a href="#found">어디서 셌나요?</a></p>}>
      <section id="found"><h2>회생제동을 낮추라고 알려준 답은 {checked.lower}개</h2>
        <p>9주 동안 AI에게 전기차와 가족용 SUV를 물은 답변 {checked.answers}개에 어떤 말이 들어 있는지 셌어요.</p>
        <Said n={checked.answers} say={checked.say} />
        <p>회생제동 때문에 멀미가 날 수 있다고 한 답은 {checked.regen}개뿐이고, 그때 무엇을 바꾸면 되는지는 아무 답도 말하지 않았어요. <Link href="/finding">답변 문장 보기</Link></p>
        <Source from={checked.from} week={checked.to} /></section>
      <section><h2>찾는 차마다 보기</h2><ul className="cars">{Object.entries(QUESTIONS).map(([s, name]) => <li key={s}><Link href={`/ask/${s}`}><span>{name}</span><b>답변 {facts.asks[s].answers}개</b></Link></li>)}</ul></section>
      <section><h2>차마다 회생제동 낮추는 방법</h2><p>숫자는 이번 주 답변 {facts.n}개 중 그 차가 나온 답변 수예요. 좋은 차 순위가 아니에요.</p>
        <ul className="cars">{cars.map((c) => <li key={c.id}><Link href={`/car/${c.id}`}><span>{c.name}</span><b>{c.n}개</b></Link></li>)}</ul>
        <Source week={facts.week} stale={facts.stale} /></section>
    </Ride>
  );
}
