"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="page"><h1>화면이 멈췄어요</h1><p>저장된 시승 기록은 이 휴대폰에 그대로 있어요. 달리던 중이었다면 10초마다 저장한 곳까지 남아 있어요.</p><button type="button" className="go" onClick={reset}>다시 열기</button></main>;
}
