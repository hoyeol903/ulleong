"use client";
import { useState } from "react";
import { carOf, CARS } from "../lib/cars";
import type { Facts } from "../lib/genrank";
import Source from "./Source";

/** 운전대와 오른쪽 패들. 당기면 계기판의 회생제동 칸이 하나씩 줄어든다. 설명서에서 확인하지 못한 차는 점선으로 비워둔다 */
export function Wheel({ known = true, label, onPull }: { known?: boolean; label: string; /** 있으면 당길 때 부른다(연습 주행 다시 달리기) */ onPull?: () => void }) {
  const [level, setLevel] = useState(3);
  return (
    <button type="button" className="wheel" disabled={!known} aria-label={known ? `${label}. 지금 그림의 회생제동은 ${level}칸` : label} onClick={() => (onPull ? onPull() : setLevel((n) => (n ? n - 1 : 3)))}>
      <svg viewBox="0 0 390 232" aria-hidden="true">
        <rect width="390" height="232" fill="var(--ink)" />
        <g className="pull"><path d="M262 118Q300 126 304 168L298 214Q280 216 266 206Z" fill={known ? "var(--sick)" : "none"} stroke={known ? "none" : "var(--seat)"} strokeWidth="2.5" strokeDasharray="6 6" /></g>
        <path d="M128 118Q90 126 86 168L92 214Q110 216 124 206Z" fill="var(--mid)" />
        <circle cx="195" cy="206" r="136" fill="none" stroke="var(--seat)" strokeWidth="18" />
        <path d="M68 196H142V226H66ZM322 196H248V226H324Z" fill="var(--seat)" /><path d="M140 176Q195 160 250 176L244 240H146Z" fill="var(--bag)" />
        <text x="195" y="112" textAnchor="middle">회생제동</text>
        {[0, 1, 2].map((i) => <rect key={i} x={153 + i * 30} y="124" width="24" height="16" fill={i < level ? "var(--bag)" : "none"} stroke="var(--seat)" strokeWidth="2" />)}
        {known && <><path d="M352 74V150H312" fill="none" stroke="var(--sick)" strokeWidth="2.5" /><text x="380" y="42" textAnchor="end">오른쪽 패들</text><text x="380" y="64" textAnchor="end">당겨보기</text></>}
      </svg>
    </button>
  );
}

/** AI 답변과 제조사 설명서를 맞댄 결과. 차를 고르면 그 차가 나온 답에서 다시 센다. 숫자는 모두 API 답변에서 온다(lib/week.ts current) */
export default function Paddle({ all, start, onRide }: { all: NonNullable<Facts["all"]>; start?: string; onRide: (car: string) => void }) {
  const { gap, cars } = all, list = CARS.filter((c) => cars[c.id]).sort((a, b) => cars[b.id].n - cars[a.id].n);
  const [id, setId] = useState(start && cars[start] ? start : list.find((c) => c.manual)?.id ?? ""), c = carOf(id), t = cars[id];
  if (!c || !t) return null;
  const rows: [string, number][] = [["승차감", t.ride], ["멀미", t.sick]];
  return (
    <section id="paddle"><h2 className="sign">AI 답변 {gap.n}개{gap.lower ? " 중" : "가"}<br />{gap.lower ? `${gap.lower}개만 말한 손잡이` : "말하지 않은 손잡이"}</h2>
      <Wheel known={!!c.manual} label={c.manual ? "오른쪽 패들 당겨보기" : `${c.name}의 방법은 설명서에서 확인하지 못했어요`} />
      <p className="after">짧게 당기면 회생제동이 한 단계 약해져요. 현대·기아 전기차 {list.filter((x) => x.manual).length}종의 설명서에 있는 방법이에요. {gap.weeks}주 동안 이 차들이 나온 답 {gap.n}개 중 <b>이 방법을 알려준 답은 {gap.lower}개</b>였어요. 가족이나 패밀리카를 말한 답 {gap.family}개 중 멀미를 말한 답은 {gap.sick}개였어요.</p>
      <label className="field">내 차에서는 어땠나요?<select value={id} onChange={(e) => setId(e.target.value)}>{list.map((x) => <option key={x.id} value={x.id}>{x.maker} {x.name}</option>)}</select></label>
      <ul className="said tell" aria-live="polite"><li><span>{c.name} 이름이 나온 답</span><span className="bar" aria-hidden="true"><i style={{ width: "100%" }} /></span><b>{t.n}개</b></li>
        {rows.map(([name, n]) => <li key={name}><span>그중 {name}</span><span className="bar" aria-hidden="true">{n > 0 && <i style={{ width: `${(n / t.n) * 100}%` }} />}</span><b>{n}개</b></li>)}
        <li className="blank"><span>그중 낮추는 법</span><span className="bar" aria-hidden="true">{t.lower > 0 && <i style={{ width: `${(t.lower / t.n) * 100}%` }} />}</span><b>{t.lower}개</b></li></ul>
      {c.manual ? <p><b>{c.maker} 설명서:</b> 운전자가 오른쪽 패들을 짧게 한 번 당겨요. {c.manual.hold} <a className="tall" href={c.manual.url}>{c.name} {c.manual.year}년형 설명서</a></p>
        : <p>{c.name} 설명서에서는 방법을 확인하지 못했어요. 시승 직원에게 &ldquo;회생제동을 한 단계 낮춰주세요&rdquo;라고 말해보세요.</p>}
      <button type="button" className="go" onClick={() => onRide(c.name)}>{c.name} 뒷자리에서 재보기</button>
      <Source from={gap.from} week={gap.to} />
    </section>
  );
}
