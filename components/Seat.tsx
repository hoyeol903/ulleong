/** 뒷자리에서 본 앞자리와 길. force에 따라 몸이 쏠리듯 움직인다 */
export default function Seat({ force = 0, road = 0.4 }: { force?: number; road?: number }) {
  return (
    <svg className="view" viewBox="0 0 358 200" role="img" aria-label="뒷자리에서 본 앞자리와 길">
      <g className="move" transform={`translate(0 ${(force * 6).toFixed(1)})`}>
        <rect x="-20" y="-40" width="400" height="150" fill="#b9cbc3" /><path d="M-20 96L60 74 122 90 196 66 268 88 380 70V116H-20Z" fill="#8fa89e" />
        <rect x="-20" y="108" width="400" height="140" fill="#5d766d" /><path d="M168 108H190L300 260H58Z" fill="#2c4a41" />
        {[0, 1, 2, 3].map((i) => { const z = ((i + road) % 4) / 4, w = 2 + z * z * 12, h = 5 + z * z * 34; return <path key={i} fill="#d5dfda" d={`M${(179 - w / 2).toFixed(1)} ${(112 + z * z * 130).toFixed(1)}h${w.toFixed(1)}l${(w * 0.12).toFixed(1)} ${h.toFixed(1)}h${(-w * 1.24).toFixed(1)}Z`} />; })}
      </g>
      <path d="M0 0H358V200H0ZM26 18Q179 2 332 18L344 142H14Z" fill="var(--ink)" fillRule="evenodd" />
      <g className="move" transform={`translate(0 ${(-force * 4).toFixed(1)})`} fill="#213f36" stroke="#d5dfda" strokeWidth="3" strokeLinejoin="round">
        {[34, 214].map((x) => <g key={x}><path d={`M${x + 38} 118V146M${x + 72} 118V146`} /><rect x={x + 16} y="66" width="78" height="56" rx="20" /><path d={`M${x} 224V168Q${x} 142 ${x + 28} 142H${x + 82}Q${x + 110} 142 ${x + 110} 168V224Z`} /></g>)}
      </g>
    </svg>
  );
}
