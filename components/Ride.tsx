"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Motion } from "../public/motion.js";
import { CARS, carNamed, carOf } from "../lib/cars";
import { nextCars, QUESTIONS, questionUrl, type Facts } from "../lib/genrank";
import { day, ics } from "../lib/day";
import { LONG, Practice } from "../lib/practice";
import { feelLink } from "../lib/feel";
import { causes, CHANGE, NAME, perTen, results, SOUND, topOf, toRun, type Kind, type Mark, type Run, type Trip, type Way } from "../lib/ride";
import { loadTrips, removeTrip, saveTrip } from "../lib/trips";
import DataNotice from "./DataNotice";
import Paddle, { Wheel } from "./Paddle";
import Said from "./Said";
import Seat from "./Seat";
import Sound from "./Sound";
import Source from "./Source";
import Strip from "./Strip";
import Table from "./Table";

type Step = "home" | "ways" | "sound" | "setup" | "ride" | "result" | "card";
type Sensor = typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };
const xyz = (v: DeviceMotionEventAcceleration | null) => (v && v.x != null && v.y != null && v.z != null ? [v.x, v.y, v.z] : null);
const minutes = (s: number) => (s < 60 ? `${Math.round(s)}초` : `${Math.floor(s / 60)}분 ${Math.round(s % 60)}초`);
const Dots = ({ n }: { n: number }) => <span className="dots" aria-hidden="true">{Array.from({ length: Math.min(n, 8) }, (_, i) => <i key={i} />)}</span>;

/** 첫 화면에서 저절로 달리는 길이(초). 길 무늬가 이어지는 0.625초의 배수이고, 이 안에 감속이 한 번 있다 */
const LAP = 8.75, LAPS = 3;
const trial = (): Trip => ({ id: "practice", car: "연습 주행", at: new Date().toISOString(), practice: true, runs: [] });

/** first는 차 이름, ask는 GenRank 질문. 그 페이지에 맞춰 시승표와 안내가 달라진다. lead는 시승표 앞, children은 뒤에 놓인다 */
export default function Ride({ facts, first, ask: asked, lead, children }: { facts: Facts; first?: string; ask?: string; lead?: ReactNode; children?: ReactNode }) {
  const [ask, setAsk] = useState(asked ?? Object.keys(QUESTIONS)[0]);
  const [step, setStep] = useState<Step>("home");
  const [trip, setTrip] = useState<Trip | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [car, setCar] = useState(first ?? "");
  const [note, setNote] = useState("");
  const [idle, setIdle] = useState(false); // 첫 화면의 차가 서 있는지
  const [sent, setSent] = useState(""); // 보낸 뒤의 안내. 누른 버튼 바로 아래에 보인다
  const [when, setWhen] = useState("");
  const [, draw] = useState(0);
  const live = useRef<{ practice?: Practice; motion: Motion; marks: Mark[]; t0: number; seen: number; trip: Trip; way: Way; off: () => void } | null>(null);

  useEffect(() => {
    const had = loadTrips(); setTrips(had);
    if ((had.length && !first && !asked) || matchMedia("(prefers-reduced-motion:reduce)").matches) setIdle(true); else begin(trial(), LAPS);
    return () => live.current?.off();
  }, []);
  const stop = () => { live.current?.off(); live.current = null; setIdle(true); };
  const show = (s: Step, message = "") => { if (s !== "ride") stop(); setStep(s); setNote(message); setSent(""); setTrips(loadTrips()); scrollTo(0, 0); };
  const now = () => (performance.now() - live.current!.t0) / 1000;

  /** 지금까지 잰 것을 기록으로. 중간에 화면이 닫혀도 남도록 달리는 동안에도 부른다 */
  function keep() {
    const l = live.current!, sec = Math.min(now(), l.practice ? LONG : Infinity);
    const next = { ...l.trip, runs: [...l.trip.runs, { ...toRun(l.motion, l.marks, +sec.toFixed(1)), way: l.way }] };
    return { next, ok: next.practice || saveTrip(next) };
  }
  function finish() {
    const l = live.current; if (!l) return;
    l.off();
    if (!l.practice && l.motion.samples.length < 20) { live.current = null; return show(l.trip.runs.length ? "result" : "setup", "센서 신호를 받지 못했어요. 휴대폰 브라우저에서 다시 열어주세요."); }
    const { next, ok } = keep(); live.current = null; setTrip(next);
    show(next.runs.length > 1 ? "card" : "result", ok ? "" : "휴대폰에 저장하지 못했어요. 이 화면을 닫으면 기록이 사라져요.");
  }
  /** laps가 있으면 첫 화면에서 저절로 달린다. 누르면 그 주행이 그대로 연습 주행이 된다 */
  function begin(to: Trip, laps = 0, way: Way = "as") {
    live.current?.off();
    const practice = to.practice ? new Practice(way === "change") : undefined, motion = practice?.motion ?? new Motion();
    let frame = 0, timer: ReturnType<typeof setInterval> | undefined, lock: WakeLockSentinel | undefined, on = true;
    const awake = () => navigator.wakeLock?.request("screen").then((l) => { if (on) lock = l; else l.release(); }).catch(() => {});
    const feel = (e: DeviceMotionEvent) => { const g = xyz(e.accelerationIncludingGravity); if (!g || !live.current) return; live.current.seen = performance.now(); motion.feed(now(), xyz(e.acceleration), g); };
    const look = () => { if (document.hidden) { if (motion.samples.length > 20) keep(); } else awake(); };
    live.current = { practice, motion, marks: [], t0: performance.now(), seen: 0, trip: to, way, off: () => { on = false; cancelAnimationFrame(frame); clearInterval(timer); removeEventListener("devicemotion", feel); document.removeEventListener("visibilitychange", look); lock?.release(); } };
    if (practice) {
      const tick = () => { if (!on) return; const t = now(); if (laps && t >= LAP && !live.current!.marks.length) return laps > 1 ? begin(to, laps - 1) : stop(); practice.to(t); if (t >= LONG) return finish(); if (!laps || live.current!.marks.length || scrollY < innerHeight) draw((n) => n + 1); frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    } else {
      let n = 0; awake(); addEventListener("devicemotion", feel); document.addEventListener("visibilitychange", look);
      timer = setInterval(() => { draw((v) => v + 1); if (++n % 50 === 0 && motion.samples.length > 20) keep(); }, 200);
    }
    if (!laps) { setTrip(to); show("ride"); }
  }
  const practice = () => begin(trial());
  const tap = () => { if (!live.current) return practice(); setTrip(live.current.trip); press(); show("ride"); };
  async function real(to?: Trip, way: Way = "as") {
    const back = way === "sound" ? "sound" : !to ? "setup" : to.runs.length > 1 ? "card" : "result", ask = (window.DeviceMotionEvent as Sensor | undefined)?.requestPermission;
    if (!window.isSecureContext || !window.DeviceMotionEvent) return show(back, "이 기기에서는 움직임 센서를 쓸 수 없어요. 휴대폰에서 열어주세요.");
    try { if (ask && (await ask.call(window.DeviceMotionEvent)) !== "granted") return show(back, "움직임 권한이 꺼져 있어요. 브라우저를 완전히 닫았다 열고 '허용'을 눌러주세요."); }
    catch { return show(back, "움직임 권한을 묻지 못했어요. 버튼을 한 번 더 눌러주세요."); }
    begin(to ?? { id: String(Date.now()), car: car || "이름 없는 차", at: new Date().toISOString(), runs: [] }, 0, way);
  }
  /** 방법을 바꿔 같은 길을 다시 달린다. 소리는 먼저 1분을 듣는다 */
  const again = (to: Trip, way: Way) => (way === "sound" ? show("sound") : to.practice ? begin(to, 0, way) : real(to, way));
  function press() {
    const l = live.current; if (!l) return;
    const t = +now().toFixed(2); l.practice?.to(t); l.motion.tapped(t);
    l.marks.push({ t, before: (l.motion.before(t) as Kind | undefined) ?? null }); navigator.vibrate?.(30); draw((n) => n + 1);
  }

  /** 글과 함께, 울렁인 순간을 다시 느껴볼 링크를 보낸다 */
  async function send(text: string, path = "") {
    const url = location.origin + path;
    try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); setSent("글과 링크를 복사했어요. 메시지에 붙여넣으세요."); } }
    catch (e) { if ((e as Error).name !== "AbortError") setSent("보내지 못했어요. 이 화면을 캡처해 보내주세요."); }
  }
  const open = (t: Trip) => { setTrip(t); show(t.runs.length > 1 ? "card" : "result"); };
  /** 첫 화면을 다시 열었을 때: 마지막에 잰 차와, 아직 안 재본 다음 차 */
  const last = !first && !asked ? trips[0] : undefined;
  const next = useMemo(() => {
    if (!last) return;
    const tried = trips.flatMap((t) => carNamed(t.car)?.id ?? []), mine = carNamed(last.car), near = mine && facts.cars[mine.id] ? nextCars(facts, mine.id, tried, 1)[0] : undefined;
    const id = (near ?? nextCars(facts, undefined, tried, 1)[0])?.[0]; if (!id) return;
    const has = (s: string, c?: string) => !c || facts.asks[s].cars.some(([k]) => k === c), slugs = Object.keys(facts.asks);
    return { name: carOf(id)!.name, with: near && mine!.name, slug: slugs.find((s) => has(s, id) && has(s, near && mine!.id)) ?? slugs.find((s) => has(s, id))! };
  }, [facts, trips, last]);
  function calendar(name: string) {
    if (!when) return setNote("시승 날을 먼저 골라주세요.");
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([ics(name, when, location.origin)], { type: "text/calendar" }));
    a.href = url; a.download = "ulleong.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); setNote("달력 파일을 만들었어요. 열어서 추가하세요.");
  }
  // 첫 화면의 차가 달리는 동안 읽는 쪽까지 다시 그리지 않는다
  const read = useMemo(() => (
    <div className="read">
      <DataNotice stale={facts.stale} week={facts.week} />
      {facts.all && !asked && <Paddle all={facts.all} start={carNamed(first ?? "")?.id} onRide={(name) => { setCar(name); show("ways"); }} />}
      {lead}
      <Table facts={facts} ask={ask} trips={trips} onAsk={setAsk} onRide={(name) => { setCar(name); show("ways"); }} onOpen={open} />
      {trips.length > 0 && <section className="mine"><h2>내가 재본 차</h2><ul>{trips.map((t) => (
        <li key={t.id}><button type="button" onClick={() => open(t)}><b>{t.car}</b><span>{t.runs.map((r) => `${r.marks.length}번`).join(" → ")}, {new Date(t.at).toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}</span></button>
          <button type="button" className="x" aria-label={`${t.car} 기록 지우기`} onClick={() => { if (confirm(`${t.car} 기록을 지울까요?`)) { removeTrip(t.id); setTrips(loadTrips()); } }}>지우기</button></li>))}</ul></section>}
      {children}
      <Link className="more" href="/how">어떻게 재나요?</Link>
    </div>
  ), [facts, ask, trips, lead, children]);

  if (step === "ride" && live.current) {
    const l = live.current, t = now(), second = l.trip.runs.length > 0, lost = !l.practice && t > 2 && performance.now() - l.seen > 2000;
    const line = l.motion.samples.slice(l.practice ? 0 : -210).map((s): [number, number] => [s[0], s[1]]);
    const push = <button type="button" className="push" onPointerDown={press} onKeyDown={(e) => { if (!e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); press(); } }}><b>울렁</b><span>{l.marks.length}번 눌렀어요</span></button>;
    const title = <h1>{second ? <>{l.way === "sound" ? "소리를 듣고" : "바꿔서"} 한 번 더.<br />울렁이면 누르세요</> : <>뒷자리에 앉았어요.<br />울렁이면 누르세요</>}</h1>;
    if (l.practice) return (
      <main className="page riding"><div className="stage">
        <div className="scene"><Seat force={l.motion.long} road={t * 1.6} />{title}</div>
        <Strip line={line} marks={l.marks} to={LONG} />{push}
        <button type="button" className="go" onClick={finish}>여기서 내리기</button></div></main>
    );
    return (
      <main className="page real riding">{title}
        <Strip line={line} marks={l.marks} from={Math.max(0, t - 20)} to={Math.max(20, t)} />
        <p className="now" role="status">{lost ? "센서 신호가 없어요. 휴대폰 브라우저에서 열었는지 확인해주세요." : l.motion.tilt > 40 ? "휴대폰이 많이 기울었어요. 화면을 위로 놓아주세요." : `${minutes(t)} 재는 중`}</p>
        {push}<button type="button" className="plain" onClick={finish}>도착했어요</button>
      </main>
    );
  }

  if (step === "sound") return <Sound go={trip && !trip.practice ? "출발" : "돌아가기"} note={note} onClose={() => show(!trip ? "ways" : trip.runs.length > 1 ? "card" : "result")} onDone={() => (trip && !trip.practice ? real(trip, "sound") : show(!trip ? "ways" : trip.runs.length > 1 ? "card" : "result"))} />;

  if (step === "ways") {
    const mine = carNamed(car), all = facts.all, told = mine && all?.cars[mine.id];
    return (
      <main className="page">
        <h1>{mine?.name ?? "내 차"}에서<br />해볼 방법 2가지</h1>
        <label className="field">타는 차<select value={mine?.id ?? ""} onChange={(e) => setCar(carOf(e.target.value)?.name ?? "")}><option value="">목록에 없는 차</option>{CARS.map((c) => <option key={c.id} value={c.id}>{c.maker} {c.name}</option>)}</select></label>
        {all && <><div className="hole gap"><span>{told ? `${mine.name} 이름이 나온 답 ${told.n}개 중` : `차 추천 답변 ${all.answers}개 중`}<br />회생제동을 낮춰보라는 답</span><b>{told ? told.lower : all.lower}개</b></div>
          <p>AI가 빠뜨린 방법을 설명서와 논문에서 찾았어요. 같은 길을 방법만 바꿔 달려보세요.</p><Source from={told ? all.gap.from : all.from} week={told ? all.gap.to : all.to} /></>}
        <ol className="way">
          <li><h2>그대로 달리기</h2><p>평소처럼 달려서 기준을 만들어요.</p></li>
          <li><h2>회생제동 한 단계 낮추기</h2>{mine?.manual ? <p>운전자가 오른쪽 패들을 짧게 한 번 당겨요. {mine.manual.hold}<br /><a href={mine.manual.url}>{mine.maker} {mine.name} {mine.manual.year}년형 설명서</a></p>
            : <p>이 차의 방법은 설명서에서 확인하지 못했어요. 시승 직원에게 &ldquo;회생제동을 한 단계 낮춰주세요&rdquo;라고 말해보세요.</p>}</li>
          <li><h2>출발 전 소리 1분 듣기</h2><p>낮은 100Hz 소리예요. 이어폰이 필요해요.<br /><a href="https://www.jstage.jst.go.jp/article/ehpm/30/0/30_24-00247/_html">나고야대 2025년 논문</a></p></li>
        </ol>
        <button type="button" className="go" onClick={() => show("setup")}>1번부터 재기</button>
        <button type="button" className="go line" onClick={() => { setTrip(null); show("sound"); }}>소리 먼저 들어보기</button>
        <button type="button" className="plain" onClick={() => show("home")}>돌아가기</button>
      </main>
    );
  }

  if (step === "setup") return (
    <main className="page">
      <h1>출발하기 전에<br />휴대폰을 놓아주세요</h1>
      <label className="field">오늘 타는 차<input list="cars" value={car} onChange={(e) => setCar(e.target.value)} placeholder="예: EV3" maxLength={30} /></label>
      <datalist id="cars">{CARS.map((c) => <option key={c.id} value={c.name} />)}</datalist>
      <svg className="place" viewBox="0 0 358 150" role="img" aria-label="휴대폰 화면은 위로, 윗부분은 차 앞쪽으로 놓은 그림">
        <path d="M30 128Q30 28 62 28H296Q328 28 328 128Z" fill="var(--bag)" stroke="var(--ink)" strokeWidth="3" />
        <rect x="156" y="48" width="46" height="84" rx="8" fill="var(--ink)" /><rect x="161" y="57" width="36" height="64" fill="var(--sick)" />
        <path d="M179 42V8M169 18L179 6 189 18" fill="none" stroke="var(--ink)" strokeWidth="4" /><text x="198" y="21">차 앞쪽</text>
      </svg>
      <ol className="steps"><li><b>운전자는 쓰면 안 돼요.</b> 뒷자리에 탄 사람이 눌러요.</li><li>화면은 위로, 휴대폰 윗부분은 차 앞쪽으로 놓아요. 무릎이나 옆자리면 돼요.</li><li>화면을 계속 보면 더 울렁여요. 창밖을 보다가 울렁일 때만 누르세요.</li></ol>
      <p className="alert" role="alert">{note}</p>
      <button type="button" className="go" onClick={() => real()}>출발</button>
      <button type="button" className="plain" onClick={() => show("home")}>돌아가기</button>
    </main>
  );

  if (step === "result" && trip) {
    // 연습 주행이면 고른 질문에 AI가 가장 많이 추천한 차를 이어 붙인다
    const pick = (facts.asks[ask].cars[0] ?? nextCars(facts, undefined, [], 1)[0])?.[0], run = trip.runs[0], n = run.marks.length, list = causes(run), top = topOf(run), k = list[0]?.[1] ?? 0, known = trip.practice ? carOf(pick) : carNamed(trip.car), told = known && facts.all?.cars[known.id];
    const feel = feelLink(trip.car, run, trip.practice), said = known && facts.cars[known.id], from = said ?? facts;
    return (
      <main className="page">
        <h1>{!n ? <>한 번도<br />울렁이지 않았어요</> : top === "none" ? <>{n}번 울렁였는데<br />큰 움직임은 없었어요</> : <>울렁 {n}번 중 {k}번이<br />{NAME[top]}였어요</>}</h1>
        <p className="who">{trip.car}, {minutes(run.seconds)}</p>
        <Strip line={run.line} marks={run.marks} to={run.seconds} />
        {n > 0 && <ul className="ways">{list.map(([kind, c]) => <li key={kind}><span>{NAME[kind]}</span><span>{c}번</span><Dots n={c} /></li>)}{run.marks.some((m) => !m.before) && <li><span>큰 움직임 없음</span><span>{run.marks.filter((m) => !m.before).length}번</span></li>}</ul>}
        {top === "brake" ? <div className="tip"><p><b>가속 페달에서 발만 떼도 차가 줄어드는 게 회생제동이에요.</b> 전기차는 이 세기를 낮출 수 있어요.</p>
          {known?.manual && <Wheel label="오른쪽 패들을 당겨 회생제동을 낮추고 다시 달리기" onPull={() => again(trip, "change")} />}
          {known && told && <p><b>{known.name} 이름이 나온 답 {told.n}개 중 이 방법을 알려준 답은 {told.lower}개였어요.</b></p>}
          {known?.manual ? <p>{trip.practice ? `AI가 많이 추천한 ${known.name}의 경우,` : `${known.name}:`} 운전자가 오른쪽 패들을 짧게 한 번 당기면 한 단계 내려가요. {known.manual.hold}<br /><a href={known.manual.url}>{known.maker} 설명서 보기</a></p> : <p>이 차의 방법은 확인하지 못했어요. 시승 직원에게 &ldquo;회생제동을 한 단계 낮춰주세요&rdquo;라고 말해보세요.</p>}</div>
          : <p className="tip">{n ? "운전하는 분께 부탁하고 같은 길을 다시 달려 비교해보세요." : "멀미는 늦게 오기도 해요. 더 오래 달려보면 확실해져요."}</p>}
        <p className="alert" role="alert">{note}</p>
        <button type="button" className="go" onClick={() => again(trip, "change")}>{CHANGE[top].go}</button>
        <button type="button" className="go line" onClick={() => again(trip, "sound")}>{trip.practice ? "소리 1분 들어보기" : SOUND.go}</button>
        {feel && <section className="pass"><h2 className="sign">운전자는<br />이 느낌을 몰라요</h2><p>울렁인 순간의 움직임을 링크에 담아 보내요. 받은 사람이 열면 뒷자리 화면이 그때처럼 쏠리고, 누른 순간에 휴대폰이 떨려요. 안 떨리는 휴대폰에서는 화면으로만 보여요.</p>
          <button type="button" className="go line" onClick={() => send(`[울렁] ${trip.car} 뒷자리에서 울렁인 순간이에요. 열어서 느껴보세요.`, feel)}>이 느낌 보내기</button><p className="alert" role="status">{sent}</p><a className="plain" href={feel} target="_blank">내가 먼저 느껴보기</a></section>}
        <section>{trip.practice && known ? <><h2 className="sign">진짜로 재볼 차,<br />{known.name}</h2>
            <label className="field">어떤 차를 찾으세요?<select value={ask} onChange={(e) => setAsk(e.target.value)}>{Object.entries(QUESTIONS).map(([s, name]) => <option key={s} value={s}>{name}</option>)}</select></label>
            <p className="why">{facts.asks[ask].cars.length ? <>이 질문에 AI가 가장 많이 추천한 차예요. <a href={questionUrl(ask)}>답변 {facts.asks[ask].answers}개 중 {facts.asks[ask].cars[0][1]}개</a>에 나왔어요.</> : <>이 질문의 답변에는 울렁이 찾는 전기차가 없어서, 이번 주 전체에서 가장 많이 나온 차를 골랐어요.</>}</p></>
            : <h2>{said ? `AI의 ${known!.name} 이야기에서` : "AI의 차 추천에서"} 빠진 칸</h2>}
          <p>{said ? `이번 주 ${known!.name} 이름이 나온 답변` : "이번 주 AI의 차 추천 답변"} {from.n}개에 들어 있던 말이에요. {from.say.sick ? `멀미를 말한 답은 ${from.say.sick}개예요.` : trip.practice ? "멀미를 말한 답은 없어요. 방금 연습한 대로 뒷자리에서 재면 이 칸이 채워져요." : "멀미를 말한 답은 없어서, 방금 잰 결과로 그 칸을 채웠어요."}</p>
          <Said n={from.n} say={from.say} mine={trip.practice ? undefined : { name: "내가 잰 뒷자리", value: `울렁 ${n}번${k ? `, ${NAME[top as Kind]} ${k}번` : ""}` }} />
          {trip.practice && known && <button type="button" className="cell fill" onClick={() => { setCar(known.name); show("ways"); }}><span>{known.name} 내 처방</span><b className="do">방법 보고 재서 채우기</b></button>}
          <Source week={facts.week} stale={facts.stale} slugs={said ? Object.keys(facts.asks).filter((s) => facts.asks[s].cars.some(([id]) => id === known!.id)) : undefined} /></section>
        <button type="button" className="plain" onClick={() => show("home")}>첫 화면으로</button>
        <p className="small">누르기 전 4초 동안의 움직임 중 세고 가까운 것을 골랐어요. 울렁인 원인이라고 단정할 수는 없어요.{trip.practice ? " 이 길은 연습용으로 만든 거예요." : " 다시 달릴 때는 이미 속이 불편할 수 있으니 쉬었다 타세요."}</p>
      </main>
    );
  }

  if (step === "card" && trip && trip.runs[1]) {
    const { as, change, tried, best, left } = results(trip.runs), c = best ?? tried.at(-1)!, rate = tried.some((r) => r.perTen), apart = c.result === "apart";
    const count = (r: Run) => (rate ? perTen(r) : null), said = (r: Run) => { const n = count(r); return n != null ? `10분에 ${n}번` : `${apart || rate ? `${minutes(r.seconds)} 동안 ` : ""}${r.marks.length}번`; };
    const shown = trip.practice ? carOf((facts.asks[ask].cars[0] ?? [])[0]) : carNamed(trip.car), told = best?.way === "change" && topOf(as) === "brake" && shown && facts.all?.cars[shown.id];
    const want = best ? best.info.ask : apart ? "비슷한 시간 동안\n다시 달려주세요" : c.result === "same" ? "바꿔도\n비슷했어요" : "이 방법은\n안 맞았어요";
    const text = `[울렁] ${trip.car} 뒷자리에서 울렁인 횟수: 그대로 ${said(as)}, ${tried.map((r) => `${r.info.name} ${said(r.run)}`).join(", ")}. ${want.replace("\n", " ")}${told && !told.lower ? ` ${shown!.name} 이름이 나온 AI 답변 ${told.n}개에는 없던 방법이에요.` : ""}${trip.practice ? " (연습 주행)" : ""}`;
    const mine = trip.practice ? undefined : carNamed(trip.car), [near] = nextCars(facts, mine?.id, trips.flatMap((t) => carNamed(t.car)?.id ?? [])), next = near && carOf(near[0])!;
    const feel = feelLink(trip.car, trip.runs[0], trip.practice), name = trip.practice ? "연습 주행" : mine?.name ?? "이 차", soft = tried.find((r) => r.way === "change");
    const asks = near ? Object.keys(facts.asks).filter((s) => facts.asks[s].cars.some(([id]) => id === near[0])) : undefined;
    return (
      <main className="page">
        <h1>{best ? <>{name}에서는<br />이게 맞았어요</> : apart ? <>잰 시간이 달라서<br />비교하기 일러요</> : c.result === "same" ? <>바꿔도<br />거의 그대로였어요</> : <>바꿨는데<br />더 울렁였어요</>}</h1>
        <section className="bag"><p className="to">운전하는 분께</p><h2>{want.split("\n").map((s) => <span key={s}>{s}</span>)}</h2>
          <p>{trip.car} 뒷자리에서 같은 길을 {trip.runs.length}번 달렸어요.</p>
          <dl><dt>그대로</dt><dd>{said(as)} <Dots n={Math.round(count(as) ?? as.marks.length)} /></dd>
            {tried.map((r) => <Fragment key={r.way}><dt>{r.info.name}</dt><dd>{said(r.run)} <Dots n={Math.round(count(r.run) ?? r.run.marks.length)} /></dd></Fragment>)}
            {left.map((w) => <Fragment key={w}><dt>{w === "sound" ? SOUND.name : change.name}</dt><dd><span className="empty">{trip.practice ? "실제 차에서 재요" : "아직 안 재봤어요"}</span></dd></Fragment>)}</dl>
          {topOf(as) === "brake" && soft && soft.softer !== null && <p>{soft.softer >= 10 ? `회생제동을 바꾼 주행에서는 차가 줄어드는 세기도 ${soft.softer}% 약해졌어요.` : "차가 줄어드는 세기는 거의 그대로였어요. 설정이 바뀌었는지 확인해보세요."}</p>}
          {told && <p className="unsaid"><b>{shown!.name} 이름이 나온 AI 답변 {told.n}개 중<br />이 방법을 알려준 답 {told.lower}개</b><a className="tall" href="#unsaid">어디서 센 숫자인가요?</a></p>}
          {!trip.practice && c.times < 2 && <p className="small">한 번씩 잰 결과라 우연일 수 있어요. 한 번 더 재면 더 믿을 수 있어요.</p>}</section>
        <button type="button" className="go" onClick={() => send(text, feel)}>운전자에게 보내기</button><p className="alert" role="status">{sent || note}</p>
        {left.map((w) => <button key={w} type="button" className="go line" onClick={() => again(trip, w)}>{w === "sound" ? (trip.practice ? "소리 1분 들어보기" : SOUND.go) : change.go}</button>)}
        {!trip.practice && <button type="button" className="go line" onClick={() => again(trip, c.way)}>{c.info.name}, 한 번 더 재서 확인하기</button>}
        {feel && <a className="plain" href={feel} target="_blank">운전자가 받을 화면 보기</a>}
        {told && <section id="unsaid"><h2>AI 답변에서 센 방법</h2><p>{shown!.name}의 이름이 나온 답에서 회생제동을 낮추거나 패들을 당기라는 문장을 셌어요. {shown!.manual && <a className="tall" href={shown!.manual.url}>{shown!.name} 설명서에는 있는 방법</a>}</p><Source from={facts.all!.gap.from} week={facts.all!.gap.to} /></section>}
        {next && <section><h2 className="sign">다음 차도<br />처방을 찾아볼까요</h2>
          <p>{mine ? `${mine.name} 이름이 나온 답변에서 가장 많이 함께 나온 차는` : "이번 주 AI 답변에 가장 많이 나온 전기차는"} {next.name}예요. 답변 {near[1]}개에 나왔어요. {next.manual ? next.manual.hold : "회생제동 낮추는 방법은 설명서에서 확인하지 못했어요."}</p>
          <button type="button" className="cell fill" onClick={() => { setCar(next.name); show("ways"); }}><span>{next.name} 내 처방</span><b className="do">방법 보고 재서 채우기</b></button>
          <Source week={facts.week} stale={facts.stale} slugs={asks} /></section>}
        <button type="button" className="plain" onClick={() => show("home")}>시승표로 돌아가기</button>
        <p className="small">{trip.practice ? "연습 주행으로 만든 예시예요. 소리의 효과는 흉내 내지 않았어요." : "이 휴대폰에 저장했어요. 치료 방법이 아니라, 내가 잰 결과예요."}</p>
      </main>
    );
  }

  const l = live.current, t = l ? now() : 0, name = first ?? (asked ? QUESTIONS[asked] : "내 차");
  return (
    <main className="page home">
      <div className="play">{next && last ? (
        <div className="stage back">
          <div className="scene"><Seat /><h1>{carNamed(last.car)?.name ?? "한 대"} 재봤어요.<br />다음은 {next.name}</h1></div>
          <div className="next">
            <ul className="rows"><li><h2>{last.car}</h2><button type="button" className="cell full" onClick={() => open(last)}><b>{perTen(last.runs[0]) == null ? `${last.runs[0].marks.length}번` : `10분에 ${perTen(last.runs[0])}번`}</b></button></li>
              <li><h2>{next.name}</h2><span className="cell"><b>빈칸</b></span></li></ul>
            <p>{next.with ? `${next.with} 추천 답변에 함께 많이 나온 차예요.` : "이번 주 AI 답변에 많이 나온 차예요."} 둘 다 3분 넘게 재면 어느 뒷자리가 덜 울렁였는지 비교해드려요. <a href={questionUrl(next.slug)}>GenRank.com {day(facts.week)} 답변</a></p>
            <div className="day"><label>다음 시승 날<input type="date" value={when} onChange={(e) => { setWhen(e.target.value); setNote(""); }} /></label><button type="button" onClick={() => calendar(next.name)}>달력에 넣기</button></div>
            <p className="alert" role="status">{note}</p>
          </div>
          <button type="button" className="push" onClick={() => { setCar(next.name); show("ways"); }}><b>{next.name} 재기</b><span>시승차 뒷자리에 앉아서 누르세요</span></button>
          <button type="button" className="go" onClick={practice}>차 없이 연습 주행</button>
        </div>
      ) : (
        <div className="stage">
          <div className="scene"><Seat force={l?.motion.long} road={l ? t * 1.6 : undefined} /><h1 className={name.length > 8 ? "long" : undefined}>{name}에서<br />덜 울렁이는 법 찾기</h1>
            {!idle && <button type="button" className="stop" onClick={stop}>멈추기</button>}</div>
          <ol className="try" aria-label="해볼 방법"><li className="on"><b>그대로</b><span>{idle ? "먼저" : "지금"}</span></li><li><b>회생제동<br />낮추기</b><span>두 번째</span></li><li><b>소리 1분</b><span>세 번째</span></li></ol>
          <button type="button" className="push" onClick={tap}><b>{idle ? "출발" : "울렁"}</b><span>{idle ? "차 없이 20초 연습 주행" : <>전기차 뒷자리에서<br />울렁일 때마다 누르세요</>}</span></button>
          <button type="button" className="go" onClick={() => show("ways")}>{first ? `${first} 진짜로 재기` : "내 차 고르고 진짜로 재기"}</button>
        </div>
      )}</div>
      {read}
    </main>
  );
}
