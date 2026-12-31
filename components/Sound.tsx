"use client";
import { useEffect, useRef, useState } from "react";
import { HZ, SOUND_SEC } from "../lib/ride";
/** 출발 전에 듣는 100Hz 소리 1분. 누른 뒤에만 켜지고, 1분이 지나면 저절로 꺼진다. 나고야대 2025년 연구에 쓴 높이와 시간이고 소리 크기는 휴대폰이 잴 수 없다 */
export default function Sound({ go, note, onDone, onClose }: { go: string; note: string; onDone: () => void; onClose: () => void }) {
  const [left, setLeft] = useState(SOUND_SEC), [state, setState] = useState<"ready" | "on" | "done" | "fail">("ready"), off = useRef(() => {});
  useEffect(() => () => off.current(), []);
  function play() {
    off.current();
    try {
      const ctx = new AudioContext(), tone = ctx.createOscillator(), vol = ctx.createGain(), t0 = performance.now();
      tone.frequency.value = HZ; tone.connect(vol).connect(ctx.destination);
      // 갑자기 커지거나 뚝 끊기지 않게 2초 동안 키우고 1초 동안 줄인다
      vol.gain.setValueAtTime(0, ctx.currentTime); vol.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2);
      vol.gain.setValueAtTime(0.5, ctx.currentTime + SOUND_SEC - 1); vol.gain.linearRampToValueAtTime(0, ctx.currentTime + SOUND_SEC);
      tone.start(); tone.stop(ctx.currentTime + SOUND_SEC); ctx.resume();
      const timer = setInterval(() => { const s = SOUND_SEC - (performance.now() - t0) / 1000; setLeft(Math.max(0, Math.ceil(s))); if (s <= 0) { off.current(); setState("done"); } }, 200);
      off.current = () => { clearInterval(timer); ctx.close().catch(() => {}); off.current = () => {}; };
      setLeft(SOUND_SEC); setState("on");
    } catch { setState("fail"); }
  }
  const wave = Array.from({ length: 131 }, (_, i) => `${i * 3} ${(85 - Math.sin((i / 130) * Math.PI * 14) * 62 * Math.sin((Math.PI * i) / 130)).toFixed(1)}`).join("L");
  return (
    <main className="page sound">
      <h1>{state === "done" ? <>다 들었어요.<br />이제 출발하세요</> : <>출발 전에<br />1분만 들으세요</>}</h1>
      <svg className={state === "on" ? "on" : undefined} viewBox="0 0 390 170" aria-hidden="true"><path d={`M${wave}`} /></svg>
      <p className="sec" role="timer">{left}초</p>
      <p>낮게 웅 하는 100Hz 소리예요. <a href="https://www.jstage.jst.go.jp/article/ehpm/30/0/30_24-00247/_html">나고야대 2025년 연구</a>에서 쓴 높이와 시간이에요.</p>
      <ul><li><b>운전하는 사람은 듣지 마세요.</b></li><li>이어폰을 끼고, 작게 틀어 편하게 들리는 크기로 맞추세요. 휴대폰 스피커로는 거의 안 들려요.</li><li>불편하면 바로 멈추세요. 누구에게나 듣는 방법은 아니에요.</li></ul>
      <p className="alert" role="alert">{state === "fail" ? "이 브라우저에서는 소리를 켜지 못했어요." : note}</p>
      <div className="end">{state === "on" ? <button type="button" className="go" onClick={() => { off.current(); setLeft(SOUND_SEC); setState("ready"); }}>멈추기</button>
        : <button type="button" className="go" onClick={state === "done" ? onDone : play}>{state === "done" ? go : "소리 켜기"}</button>}
        <button type="button" className="plain" onClick={() => { off.current(); onClose(); }}>돌아가기</button></div>
    </main>
  );
}
