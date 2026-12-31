import { carNamed, carOf } from "../lib/cars";
import { questionUrl, QUESTIONS, type Facts } from "../lib/genrank";
import { perTen, results, type Trip } from "../lib/ride";
import Source from "./Source";
/** 시승표: AI가 추천한 차를 줄로 세우고, 답변에 없는 "내 뒷자리" 칸을 직접 재서 채운다 */
export default function Table({ facts, ask, trips, onAsk, onRide, onOpen }: { facts: Facts; ask: string; trips: Trip[]; onAsk: (slug: string) => void; onRide: (car: string) => void; onOpen: (t: Trip) => void }) {
  const { answers, cars } = facts.asks[ask], tripOf = (id: string) => trips.find((t) => carNamed(t.car)?.id === id);
  const top = cars.slice(0, 4), ids = [...new Set([...top.map(([id]) => id), ...trips.map((t) => carNamed(t.car)?.id).filter((v): v is string => !!v)])];
  const filled = ids.filter(tripOf).length;
  const rates = ids.flatMap((id) => { const t = tripOf(id), r = t && perTen(t.runs[0]); return r == null ? [] : [{ name: carOf(id)!.name, r }]; }).sort((a, b) => a.r - b.r);
  return (
    <section id="table"><h2>이번 주 AI가 추천한 차</h2>
      <p>답변에 없는 <b>내 처방</b> 칸은 뒷자리에서 재서 채우세요. 회생제동 낮추는 방법은 제조사 설명서에서 확인한 차만 적었어요.</p>
      <label className="field">어떤 차를 찾으세요?<select value={ask} onChange={(e) => onAsk(e.target.value)}>{Object.entries(QUESTIONS).map(([s, name]) => <option key={s} value={s}>{name}</option>)}</select></label>
      {!cars.length && <p className="alert" role="status">이 질문의 이번 주 답변에는 울렁이 찾는 전기차 14종이 나오지 않았어요. 다른 질문을 골라보세요.</p>}
      <ul className="rows">{ids.map((id) => {
        const c = carOf(id)!, best = tripOf(id) && results(tripOf(id)!.runs).best, n = cars.find(([k]) => k === id)?.[1] ?? 0, t = tripOf(id);
        return (
          <li key={id}><h3>{c.name}</h3>
            <p>{n > 0 && <span className="pips" aria-hidden="true">{Array.from({ length: answers }, (_, i) => <i key={i} className={i < n ? "on" : undefined} />)}</span>}{n ? <a href={questionUrl(ask)}>답변 {answers}개 중 {n}개에 나옴</a> : "이 질문 답변에는 안 나옴"}<br />{c.manual ? <a href={c.manual.url}>설명서: 오른쪽 패들로 낮춤</a> : "설명서에서 방법 확인 못 함"}</p>
            {t ? <button type="button" className="cell full" onClick={() => onOpen(t)}><span>내 처방</span><b>{best ? best.info.name : t.runs.map((r) => `${r.marks.length}번`).join(" → ")}</b></button>
              : <button type="button" className="cell" onClick={() => onRide(c.name)}><span>내 처방</span><b className="do">재서 채우기</b></button>}</li>
        );
      })}</ul>
      {rates.length > 1 ? <p className="now">10분에 울렁인 횟수는 {rates.map((x) => `${x.name} ${x.r}번`).join(", ")}이에요. 같은 사람이 비슷한 길을 달렸을 때만 비교하세요.</p>
        : <p className="now">{filled ? `${filled}대를 채웠어요. 다음 시승차에서 한 칸 더 채우면 두 차를 비교해드려요.` : "두 대를 채우면 어느 차 뒷자리가 덜 울렁였는지 비교해드려요."}</p>}
      <Source week={facts.week} slugs={[ask]} />
    </section>
  );
}
