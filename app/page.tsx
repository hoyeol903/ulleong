import Link from "next/link";
import Ride from "../components/Ride";
import Source from "../components/Source";
import Told, { BMW } from "../components/Told";
import checked from "../data/checked.json";
import { CARS } from "../lib/cars";
import { QUESTIONS } from "../lib/genrank";
import { meta } from "../lib/site";
import { current } from "../lib/week";

export const revalidate = 21600;
export const metadata = meta("/", "울렁 - 전기차 뒷자리 시승표", `전기차 뒷자리에서 울렁일 때마다 누르면 직전에 차가 어떻게 움직였는지 알려줘요. 멀미를 말한 AI 답변 ${checked.say.sick}개 중 ${BMW}개는 BMW를 권했고, 회생제동을 낮추라는 답은 없었어요.`);

export default async function Home() {
  const facts = await current();
  return (
    <Ride facts={facts} lead={<section id="found"><h2 className="sign">멀미가 걱정이라면,<br />AI의 답은 BMW</h2><Told more /><Source from={checked.from} week={checked.to} /></section>}>
      <section><h2>찾는 차마다 보기</h2><ul className="links">{Object.entries(QUESTIONS).map(([s, name]) => <li key={s}><Link href={`/ask/${s}`}>{name}</Link></li>)}</ul></section>
      <section><h2>차마다 회생제동 낮추는 방법</h2><ul className="links">{CARS.map((c) => <li key={c.id}><Link href={`/car/${c.id}`}>{c.name}</Link></li>)}</ul></section>
    </Ride>
  );
}
