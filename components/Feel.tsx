"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { carNamed } from "../lib/cars";
import { BEFORE, CLIP, feelLink, readFeel, type Feel as Data } from "../lib/feel";
import { LONG, Practice } from "../lib/practice";
import { CHANGE, NAME, toRun, type Kind, type Mark } from "../lib/ride";
import Seat from "./Seat";
import Strip from "./Strip";
/** 링크 없이 열었을 때 보여주는 연습 주행 */
function example(): Data {
  const p = new Practice(false), marks: Mark[] = [];
  for (const t of [5.8, 10.6, 15]) { p.to(t); p.motion.tapped(t); marks.push({ t, before: (p.motion.before(t) as Kind | undefined) ?? null }); }
  p.to(LONG); return readFeel(feelLink("연습 주행", toRun(p.motion, marks, LONG), true)!.split("#")[1])!;
}
/** 운전자가 받는 화면. 뒷자리에서 울렁인 순간의 움직임을 그대로 다시 보여주고, 누른 순간에 휴대폰이 떨린다 */
export default function Feel() {
  const [data, setData] = useState<Data>(), [broken, setBroken] = useState(false), [at, setAt] = useState<{ i: number; t: number }>(), [done, setDone] = useState(false);
  const frame = useRef(0), end = () => { cancelAnimationFrame(frame.current); navigator.vibrate?.(0); setAt(undefined); };
  useEffect(() => {
    const read = () => { end(); setDone(false); const d = readFeel(location.hash); setBroken(!d && location.hash.length > 1); setData(d ?? example()); };
    read(); addEventListener("hashchange", read); return () => { removeEventListener("hashchange", read); cancelAnimationFrame(frame.current); };
  }, []);
  function play() {
    if (!data) return; cancelAnimationFrame(frame.current); const start = performance.now(), long = CLIP / 10; let shaken = -1;
    const tick = () => {
      const s = (performance.now() - start) / 1000, i = Math.floor(s / long), t = s - i * long;
      if (i >= data.moments.length) { end(); return setDone(true); }
      if (t >= BEFORE && shaken < i) { shaken = i; navigator.vibrate?.(250); }
      setAt({ i, t }); frame.current = requestAnimationFrame(tick);
    };
    tick();
  }
  const m = at && data?.moments[at.i], f = m ? m.force[Math.min(CLIP - 1, Math.floor(at.t * 10))] : 0, now = !!at && at.t >= BEFORE, car = data && !data.practice ? carNamed(data.car) : undefined;
  const line = m ? m.force.slice(0, Math.floor(at.t * 10) + 1).map((v, i): [number, number] => [i / 10, v]) : [];
  return (
    <main className="page feel">
      <div className="stage">
        {/* 움직임은 눈에 보이도록 두 배로 키운다 */}
        <div className="scene"><Seat force={m && m.kind !== "curve" ? f * 2 : 0} sway={m?.kind === "curve" ? f * 2 : 0} road={at ? (at.i * 5 + at.t) * 1.6 : undefined} />
          <h1>{at ? <>{at.i + 1}번째<br />{now ? NAME[m!.kind] : "울렁이기 직전"}</> : done ? <>뒷자리는<br />이렇게 느꼈어요</> : <>운전석은 몰랐던<br />뒷자리의 순간</>}</h1></div>
        <Strip line={line} marks={now ? [{ t: BEFORE }] : []} to={CLIP / 10} up={m?.kind === "curve" ? "좌" : m?.kind === "bump" ? "위" : "가속"} down={m?.kind === "curve" ? "우" : m?.kind === "bump" ? "아래" : "감속"} />
        <button type="button" className={`push${at && !now ? " wait" : ""}`} onClick={at ? end : play} disabled={!data}><b>{at ? (now ? "울렁" : Math.ceil(BEFORE - at.t)) : done ? "다시 느끼기" : "느껴보기"}</b><span>{at ? "누르면 멈춰요" : data ? `${data.car} 뒷자리, ${data.moments.length}번의 순간 ${data.moments.length * 5}초` : "불러오고 있어요"}</span></button>
      </div>
      {broken && <p className="notice" role="status"><b>받은 링크를 읽지 못했어요.</b> 주소가 잘렸을 수 있으니 다시 보내달라고 해주세요. 지금은 연습 주행을 보여드려요.</p>}
      {data && <section className="bag"><p className="to">운전하는 분께</p><h2>{CHANGE[data.top].ask.split("\n").map((s) => <span key={s}>{s}</span>)}</h2>
        <p>{data.car} 뒷자리에서 울렁 {data.total}번 중 {data.hits}번이 {NAME[data.top]}였어요.</p>
        {data.top === "brake" && <p>{car?.manual ? <>{car.name}: 오른쪽 패들을 짧게 한 번 당기면 회생제동이 한 단계 내려가요. <a href={car.manual.url}>{car.maker} 설명서 보기</a></> : "가속 페달에서 발만 떼도 차가 줄어드는 회생제동은 세기를 낮출 수 있어요. 방법은 차의 설명서를 보세요."}</p>}</section>}
      <Link className="go" href="/">나도 뒷자리에서 재보기</Link>
      <p className="small after">움직임은 눈에 보이게 두 배로 키웠어요. 울렁인 원인이라고 단정할 수는 없어요. 기록은 링크 안에만 있고 서버로 보내지 않아요.</p>
    </main>
  );
}
