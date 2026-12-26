import Link from "next/link";
import { meta } from "../../lib/site";
export const metadata = meta("/how", "뒷자리에서 울렁임 재는 법 - 울렁", "휴대폰을 놓는 방향, 누르는 때, 두 번 달려 비교하는 방법과 이 방법으로 알 수 없는 것을 설명해요.");
export default function How() {
  return (
    <main className="page">
      <h1>같은 사람, 같은 길,<br />두 번 달려 비교해요</h1>
      <ol className="steps"><li>뒷자리에 앉아 휴대폰을 <b>화면은 위로, 윗부분은 차 앞쪽</b>으로 놓아요.</li><li>창밖을 보다가 울렁일 때마다 화면을 눌러요.</li><li>휴대폰이 누르기 전 4초 동안의 감속, 가속, 커브, 방지턱을 찾아요.</li><li>가장 많았던 움직임을 줄이고 같은 길을 다시 달려요. 두 번째 전에는 쉬세요.</li></ol>
      <section><h2>이걸로는 알 수 없어요</h2><ul className="steps"><li>멀미 진단이 아니에요. 다른 사람의 결과와 비교할 수도 없어요.</li><li>멀미는 움직임보다 늦게 오기도 해서, 직전 움직임이 원인이라고 단정할 수 없어요.</li><li>한 번씩만 달리면 우연일 수 있어요. 한 번 차이는 비슷하다고 보세요.</li><li>차가 감속하는 힘이 회생제동인지 브레이크인지는 휴대폰이 구분하지 못해요.</li><li>감지 기준은 가상 주행으로 맞췄어요. 실제 차에서는 아직 확인하는 중이에요.</li></ul></section>
      <section><h2>내 기록은 어디에 있나요</h2><p>이 휴대폰에만 있어요. 서버로 보내지 않고 위치도 쓰지 않아요.</p></section>
      <Link className="go" href="/">재러 가기</Link><Link className="more" href="/test.html" prefetch={false}>센서가 잘 잡는지 시험하기</Link>
    </main>
  );
}
