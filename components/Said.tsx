import { TOPICS, type Say, type Topic } from "../lib/genrank";
/** AI 답변 n개에 어떤 말이 들어 있었나. mine은 AI가 비워둔 자리에 놓는, 뒷자리에서 직접 잰 결과 */
export default function Said({ n, say, only, mine }: { n: number; say: Say; only?: Topic[]; mine?: { name: string; value: string } }) {
  return (
    <ul className="said">
      {(only ?? (Object.keys(TOPICS) as Topic[])).map((k) => (
        <li key={k} className={k === "sick" ? "blank" : undefined}><span>{TOPICS[k].name}</span><span className="bar" aria-hidden="true">{say[k] > 0 && <i style={{ width: `${(say[k] / Math.max(1, n)) * 100}%` }} />}</span><b>{say[k]}개</b></li>
      ))}
      {mine && <li className="mine-row"><span>{mine.name}</span><b>{mine.value}</b></li>}
    </ul>
  );
}
