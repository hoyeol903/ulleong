import Link from "next/link";
import { FAMILY, questionUrl, QUESTIONS, type Look } from "../lib/genrank";
import { day } from "../lib/day";
import { ev as read } from "../lib/testdrive";
import type { DriveAll } from "../lib/week";
import Source from "./Source";
/** 위에서 본 차 한 대가 답변 하나. 앞자리에는 늘 운전자가 있고, 뒷자리는 AI가 말한 답에서만 채워진다 */
const Car = ({ full }: { full: boolean }) => (
  <svg viewBox="0 0 34 58" className={full ? "on" : undefined}>
    <path d="M3 16Q3 2 17 2T31 16V48Q31 56 23 56H11Q3 56 3 48Z" fill="var(--bag)" />
    <path d="M7 19Q17 13 27 19L25 25H9Z" fill="var(--mid)" /><circle cx="11.5" cy="31" r="3.6" fill="var(--ink)" />
    {full ? <rect x="6" y="37" width="22" height="15" rx="4" fill="var(--sick)" stroke="var(--ink)" strokeWidth="2.5" /> : <rect x="8" y="39" width="18" height="11" rx="3" fill="none" stroke="var(--mid)" strokeDasharray="2 2.5" />}
  </svg>
);
/** 시승 때 보라고 한 것을 차의 그 자리에 놓는다 [무엇, 이름, 글자 x, y, 정렬, 이어지는 점] */
const SPOTS: [Look, string, number, number, "start" | "end", string][] = [
  ["view", "시야·주차", 358, 62, "end", "M268 72H206"], ["wheel", "조작·운전 감각", 0, 112, "start", "M92 134H154"], ["ride", "승차감", 358, 142, "end", "M290 152H214"], ["cargo", "짐칸", 0, 262, "start", "M58 272H150"],
];
function Plan({ look }: { look: Record<Look, number> }) {
  const label = `시승하라는 문장에 함께 나온 말. ${SPOTS.map(([k, name]) => `${name} ${look[k]}개`).join(", ")}, 뒷자리 ${look.back}개`;
  return (
    <svg className="plan" viewBox="0 0 358 312" role="img" aria-label={label}>
      <path d="M112 78Q112 8 179 8T246 78V262Q246 304 210 304H148Q112 304 112 262Z" fill="var(--bag)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M128 88Q179 58 230 88L220 114H138Z" fill="var(--mid)" /><path d="M140 246H218L226 262Q179 274 132 262Z" fill="var(--mid)" />
      {[132, 184].map((x) => <rect key={x} x={x} y="128" width="42" height="44" rx="10" fill="var(--seat)" stroke="var(--ink)" strokeWidth="2" />)}
      <circle cx="153" cy="134" r="11" fill="none" stroke="var(--ink)" strokeWidth="4" /><rect x="128" y="188" width="102" height="46" rx="12" fill="var(--sick)" stroke="var(--ink)" strokeWidth="3" />
      <g fill="none" stroke="var(--ink)" strokeWidth="2">{SPOTS.map(([k, , , , , d]) => <path key={k} d={d} />)}<path d="M286 212H230" /></g>
      {SPOTS.map(([k, name, x, y, a]) => <text key={k} x={x} y={y} textAnchor={a}>{k === "wheel" ? <><tspan x={x}>조작·</tspan><tspan x={x} dy="20">운전 감각</tspan><tspan className="n" x={x} dy="30">{look[k]}개</tspan></> : <>{name}<tspan className="n" x={x} dy="30">{look[k]}개</tspan></>}</text>)}
      <text x="358" y="204" textAnchor="end">뒷자리<tspan className="n big" x="358" dy="40">{look.back}개</tspan></text>
    </svg>
  );
}
const Ratio = ({ name, slug, n, all }: { name: string; slug?: string; n: number; all: number }) => <li><span>{slug ? <a href={questionUrl(slug)}>{name}</a> : name}</span><span className="bar" aria-hidden="true"><i style={{ width: `${(n / Math.max(1, all)) * 100}%` }} /></span><b>{all}개 중 {n}개</b></li>;

/** 이 앱이 있는 이유: AI는 전기차를 시승하라면서 뒷자리를 거의 말하지 않는다. 숫자는 모두 API 답변에서 계산한다(lib/week.ts driveAll) */
export default function BackSeat({ drive, short }: { drive: DriveAll; /** 첫 화면에서는 그림과 근거 문장까지만 */ short?: boolean }) {
  const { ev, family } = drive, source = <Source from={drive.from} week={drive.to} slugs={Object.keys(QUESTIONS).filter((s) => s !== FAMILY)} />;
  const said = <>
    <h3>뒷자리를 말한 문장</h3>
    <p>{day(read.said[0].week)}부터 {day(read.said.at(-1)!.week)}까지 {read.said.length}개예요. 그중 시승하며 앉아보거나 비교하라고 한 답은 {read.sit.length}개예요.</p>
    {read.said.map((a) => <blockquote key={a.week}><p>&ldquo;{a.text}&rdquo;</p><footer>{a.model}, {day(a.week)} <a href={questionUrl(a.slug)}>{QUESTIONS[a.slug]} 질문</a></footer></blockquote>)}
  </>;
  return (
    <>
      <p>{drive.weeks}주 동안 전기차를 물은 AI 답변에서 셌어요. 차 한 대가 답 하나예요. 뒷자리까지 채워진 차는 {ev.look.back}대뿐이에요.</p>
      <div className="lot" role="img" aria-label={`시승을 권한 답 ${ev.n}개 중 뒷자리도 말한 답 ${ev.look.back}개`}>{Array.from({ length: ev.n }, (_, i) => <Car key={i} full={i < ev.look.back} />)}</div>
      {source}
      {short ? <><p className="after"><b>{ev.dry}개는 타보지 않아도 아는 것</b>(가격, 충전, 주행거리)을 말했어요. <a href={questionUrl(FAMILY)}>가족용 SUV</a>를 물으면 {family.n}개 중 {family.look.back}개가 뒷자리를 말했어요. <Link href="/finding">자세히 보기</Link></p>{said}</> : <>
      <h3>그럼 시승 때 무엇을 보라고 했을까요?</h3>
      <p><b>{ev.dry}개는 타보지 않아도 아는 것</b>을 말했어요. 충전 {ev.look.charge}개, 가격 {ev.look.price}개, 주행거리 {ev.look.range}개예요. 앉아봐야 아는 뒷자리는 {ev.look.back}개예요.</p>
      <Plan look={ev.look} />
      <p className="small">시승하라는 문장에 함께 나온 말을 셌어요. 한 답이 여러 자리에 들어갈 수 있어요.</p>
      {source}
      {said}
      <h3>&lsquo;가족용&rsquo;이라고 물으면 달라요</h3>
      <ul className="said ratio"><Ratio name="가족용 SUV" slug={FAMILY} n={family.look.back} all={family.n} /><Ratio name="전기차" n={ev.look.back} all={ev.n} /></ul>
      <p>전기차를 물을 때도 뒷자리에 누가 타는지 함께 적어보세요.</p>
      <Source from={drive.from} week={drive.to} slugs={[FAMILY]} /></>}
    </>
  );
}
