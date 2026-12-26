import Link from "next/link";
import Ride from "../components/Ride";
import Source from "../components/Source";
import { CARS } from "../lib/cars";
import { total } from "../lib/genrank";
import { meta } from "../lib/site";
import { carCount, current } from "../lib/week";

export const revalidate = 21600;
export const metadata = meta("/", "울렁 - 전기차 뒷자리 시승", "전기차 뒷자리에서 울렁일 때마다 누르세요. 직전에 차가 어떻게 움직였는지 찾고, 회생제동을 낮춘 뒤와 비교해요.");

export default async function Home() {
  const { week, stale } = await current(), n = total(week, "answers"), sick = total(week, "sick");
  const cars = CARS.map((c) => ({ ...c, n: carCount(week, c.id).reduce((s, q) => s + q.n, 0) })).sort((a, b) => b.n - a.n);
  return (
    <Ride>
      <section><h2>AI는 멀미를 거의 말하지 않아요</h2>
        <p>이번 주 AI의 차 추천 답변 {n}개 중 멀미를 말한 답은 <b>{sick}개</b>였어요. <Link href="/finding">9주 동안의 답 보기</Link></p>
        <Source week={week.week} stale={stale} /></section>
      <section><h2>AI가 추천한 전기차</h2><p>차를 고르면 회생제동 낮추는 방법이 나와요. 숫자는 이번 주 답변 {n}개 중 그 차가 나온 답변 수예요. 좋은 차 순위가 아니에요.</p>
        <ul className="cars">{cars.map((c) => <li key={c.id}><Link href={`/car/${c.id}`}><span>{c.name}</span><b>{c.n}개</b></Link></li>)}</ul></section>
    </Ride>
  );
}
