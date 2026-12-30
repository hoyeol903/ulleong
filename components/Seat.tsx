/** 뒷자리에서 본 앞자리와 길. 화면 위쪽을 꽉 채우고 제목은 천장 자리에 놓인다. force에 따라 몸이 쏠리듯 움직인다 */
export default function Seat({ force = 0, sway = 0, road = 0.4 }: { force?: number; sway?: number; road?: number }) {
  return (
    <svg className="view" viewBox="0 0 390 400" preserveAspectRatio="xMidYMin slice" role="img" aria-label="뒷자리에서 본 앞자리와 길">
      <clipPath id="glass"><path d="M24 150Q195 126 366 150L384 318H6Z" /></clipPath>
      <rect width="390" height="400" fill="var(--ink)" />
      <g clipPath="url(#glass)"><g className="move" transform={`translate(${(sway * 6).toFixed(1)} ${(force * 6).toFixed(1)})`}>
        <rect x="-20" y="90" width="430" height="150" fill="#b9cbc3" /><path d="M-20 224L66 190 134 212 214 180 292 208 410 182V250H-20Z" fill="#8fa89e" />
        <rect x="-20" y="230" width="430" height="190" fill="#5d766d" /><path d="M184 230H206L330 420H60Z" fill="#2c4a41" />
        {[0, 1, 2, 3].map((i) => { const z = ((i + road) % 4) / 4, w = 2 + z * z * 13, h = 5 + z * z * 38; return <path key={i} fill="#d5dfda" d={`M${(195 - w / 2).toFixed(1)} ${(232 + z * z * 150).toFixed(1)}h${w.toFixed(1)}l${(w * 0.12).toFixed(1)} ${h.toFixed(1)}h${(-w * 1.24).toFixed(1)}Z`} />; })}
      </g></g>
      <g className="move" transform={`translate(${(-sway * 4).toFixed(1)} ${(-force * 4).toFixed(1)})`} fill="#213f36" stroke="#d5dfda" strokeWidth="3" strokeLinejoin="round">
        {[30, 240].map((x) => <g key={x}><path d={`M${x + 42} 272V300M${x + 78} 272V300`} /><rect x={x + 17} y="214" width="86" height="62" rx="22" /><path d={`M${x} 430V326Q${x} 296 ${x + 30} 296H${x + 90}Q${x + 120} 296 ${x + 120} 326V430Z`} /></g>)}
      </g>
    </svg>
  );
}
