import Link from "next/link";
import Ride from "../components/Ride";
import Source from "../components/Source";
import BackSeat from "../components/BackSeat";
import { BMW } from "../components/Told";
import checked from "../data/checked.json";
import { CARS } from "../lib/cars";
import { QUESTIONS } from "../lib/genrank";
import { meta } from "../lib/site";
import { current, day, driveAll } from "../lib/week";

export const revalidate = 21600;
export async function generateMetadata() {
  const f = await current(), { ev } = driveAll(f), { gap } = f.all!;
  return meta("/", "울렁 - 내 차에서 덜 울렁이는 법 찾기", `뒷자리에서 울렁일 때마다 눌러, 회생제동 낮추기와 소리 1분 중 내 차에서 맞는 방법을 찾아요. 현대·기아 전기차 7종이 나온 AI 답변 ${gap.n}개 중 회생제동 낮추는 법을 알려준 답은 ${gap.lower}개, 전기차를 시승하라는 AI 답변 ${ev.n}개 중 뒷자리도 말한 답은 ${ev.look.back}개였어요.`);
}

export default async function Home() {
  const facts = await current(), drive = driveAll(facts);
  return (
    <Ride facts={facts} lead={<section id="found"><h2 className="sign">시승하라는 답 {drive.ev.n}개,<br />뒷자리도 말한 답 {drive.ev.look.back}개</h2><BackSeat drive={drive} short />
      <h3>멀미가 걱정이라면 BMW?</h3><p>{day(checked.from)}부터 {day(checked.to)}까지 차 추천 답변 {checked.answers}개에서 셌어요. 멀미를 말한 답은 {checked.say.sick}개, 그중 {BMW}개는 BMW를 권했고 나머지 하나는 시승해 보라고 했어요. 회생제동을 낮춰보라는 답은 {checked.lower}개였어요. <Link href="/finding">답변 문장과 센 방법 보기</Link></p>
      <Source from={checked.from} week={checked.to} /></section>}>
      <section><h2>찾는 차마다 보기</h2><ul className="links wide">{Object.entries(QUESTIONS).map(([s, name]) => <li key={s}><Link href={`/ask/${s}`}>{name}</Link></li>)}</ul></section>
      <section><h2>차마다 회생제동 낮추는 방법</h2><ul className="links">{CARS.map((c) => <li key={c.id}><Link href={`/car/${c.id}`}>{c.name}</Link></li>)}</ul></section>
    </Ride>
  );
}
