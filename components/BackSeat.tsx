import { questionUrl, QUESTIONS, type Facts } from "../lib/genrank";
import { day } from "../lib/day";
import { ev, family, type Advice } from "../lib/testdrive";
/** 위에서 본 차 한 대가 답변 하나. 앞자리에는 늘 운전자가 있고, 뒷자리는 AI가 앉아보라고 한 답에서만 채워진다 */
function Car({ seat }: { seat: Advice["seat"] }) {
  return (
    <svg viewBox="0 0 34 58" aria-hidden="true">
      <path d="M3 16Q3 2 17 2T31 16V48Q31 56 23 56H11Q3 56 3 48Z" fill="var(--bag)" stroke="var(--ink)" strokeWidth="2" />
      <path d="M7 19Q17 13 27 19L25 25H9Z" fill="var(--mid)" /><circle cx="11.5" cy="31" r="3.6" fill="var(--ink)" />
      {seat === "sit" ? <rect x="7" y="38" width="20" height="13" rx="4" fill="var(--sick)" stroke="var(--ink)" strokeWidth="2" /> : <rect x="8" y="39" width="18" height="11" rx="3" fill="none" stroke="var(--ink)" strokeWidth={seat ? 2 : 1} strokeDasharray={seat ? undefined : "2 2.5"} />}
    </svg>
  );
}
const KEY: [Advice["seat"], string, number][] = [["sit", "시승하며 뒷자리에 앉아보라", ev.sit.length], ["space", "뒷자리 넓이만 확인하라", ev.space.length], ["", "뒷자리 확인은 말하지 않음", ev.none.length]];
/** 이 앱이 있는 이유가 되는 사실: 전기차를 시승하라는 답은 많지만 뒷자리에 앉아보라는 답은 거의 없다 */
export default function BackSeat({ facts }: { facts?: Facts }) {
  const d = facts?.drive;
  return (
    <>
      <p>9주 동안 전기차를 물었을 때 시승을 권한 AI 답변을 차 한 대씩 그렸어요. 뒷자리까지 채워진 차는 {ev.sit.length}대예요.</p>
      <div className="lot" role="img" aria-label={`시승을 권한 답 ${ev.all.length}개 중 뒷자리에 앉아보라는 답 ${ev.sit.length}개`}>{[...ev.sit, ...ev.space, ...ev.none].map((a, i) => <Car key={i} seat={a.seat} />)}</div>
      <ul className="key">{KEY.map(([seat, name, n]) => <li key={name}><Car seat={seat} /><span>{name}</span><b>{n}개</b></li>)}</ul>
      {ev.sit.map((a) => <blockquote key={a.week}><p>&ldquo;{a.text}&rdquo;</p><footer>{a.model}, {day(a.week)} <a href={questionUrl(a.slug)}>{QUESTIONS[a.slug]} 질문</a></footer></blockquote>)}
      {d && <><h3>이번 주에는 달라졌을까요?</h3>
        <p className="week">{d.n ? <>{day(facts.week)}에 전기차를 물은 답 {d.answers}개 중 시승을 말한 답은 <b>{d.n}개</b>, 같은 문장에서 뒷자리도 말한 답은 <b>{d.back}개</b>예요.</> : <>{day(facts.week)}에 전기차를 물은 답 {d.answers}개에는 시승하라는 말이 없었어요.</>} 새 답변을 받을 때마다 낱말로 다시 세요.</p></>}
      <h3>&lsquo;가족용&rsquo;이라고 물으면 달라요</h3>
      <ul className="said ratio"><li><span>가족용 SUV</span><span className="bar" aria-hidden="true"><i style={{ width: `${(family.sit.length / family.all.length) * 100}%` }} /></span><b>{family.all.length}개 중 {family.sit.length}개</b></li>
        <li><span>전기차</span><span className="bar" aria-hidden="true"><i style={{ width: `${(ev.sit.length / ev.all.length) * 100}%` }} /></span><b>{ev.all.length}개 중 {ev.sit.length}개</b></li></ul>
      <p>시승을 권하면서 뒷자리에도 앉거나 태워보라고 한 답이에요. 전기차를 물을 때는 뒷자리에 누가 타는지도 함께 적어보세요.</p>
    </>
  );
}
