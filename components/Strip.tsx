/** 차가 빨라지고 느려진 정도를 그린 선과 누른 곳 */
export default function Strip({ line, marks, from = 0, to, up = "가속", down = "감속" }: { line: [number, number][]; marks: { t: number }[]; from?: number; to: number; up?: string; down?: string }) {
  const W = 358, H = 92, Y = 50, L = 48, x = (t: number) => L + ((t - from) / Math.max(1, to - from)) * (W - L);
  const p = line.filter(([t]) => t >= from - 0.2 && t <= to).map(([t, v]) => `${x(t).toFixed(1)} ${(Y - Math.max(-3, Math.min(3, v)) * 14).toFixed(1)}`);
  const seen = marks.map((m, i) => ({ t: m.t, n: i + 1 })).filter((m) => m.t >= from), few = seen.length <= 8;
  return (
    <svg className="strip" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`차 움직임을 그린 선. 누른 곳 ${marks.length}번`}>
      <path d={`M${L} ${Y}H${W}`} stroke="var(--mid)" />
      <text x="8" y="22">{up}</text><text x="8" y={H - 7}>{down}</text>
      {seen.map((m) => { const cx = Math.min(W - 13, x(m.t)); return (
        <g key={m.n}><path d={`M${x(m.t)} ${few ? 26 : 14}V${H}`} stroke="var(--ink)" strokeWidth="2" /><circle cx={cx} cy={few ? 14 : 9} r={few ? 12 : 6} fill="var(--sick)" stroke="var(--ink)" strokeWidth="2" />{few && <text className="n" x={cx} y="20" textAnchor="middle">{m.n}</text>}</g>
      ); })}
      {p.length > 1 && <path d={`M${p.join("L")}`} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />}
    </svg>
  );
}
