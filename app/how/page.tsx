import Link from "next/link";
import { meta } from "../../lib/site";
export const metadata = meta("/how", "뒷자리에서 울렁임 재는 법 - 울렁", "휴대폰을 놓는 방향, 누르는 때, 방법을 바꿔 비교하는 순서와 이 방법으로 알 수 없는 것을 설명해요.");
export default function How() {
  return (
    <main className="page">
      <h1>같은 사람, 같은 길,<br />방법만 바꿔 비교해요</h1>
      <ol className="steps"><li>뒷자리에 앉아 휴대폰을 <b>화면은 위로, 윗부분은 차 앞쪽</b>으로 놓아요.</li><li>창밖을 보다가 울렁일 때마다 화면을 눌러요.</li><li>휴대폰이 누르기 전 4초 동안의 감속, 가속, 커브, 방지턱을 찾아요.</li><li>회생제동을 낮추거나 출발 전에 소리를 1분 듣고, 같은 길을 다시 달려요. 다시 달리기 전에는 쉬세요.</li></ol>
      <section><h2>방법은 어디서 왔나요</h2><ul className="steps"><li><b>회생제동 낮추기:</b> 현대와 기아의 공식 설명서에서 차마다 확인했어요. 확인하지 못한 차는 그렇다고 적었어요.</li><li><b>출발 전 소리 1분:</b> <a href="https://www.jstage.jst.go.jp/article/ehpm/30/0/30_24-00247/_html">나고야대 2025년 연구</a>에서, 뒷자리에서 글을 읽으며 3분 달린 사람들이 100Hz 소리를 1분 들은 뒤에 증상을 더 적게 느꼈어요. 연구자 일부는 관련 특허와 회사에 이해관계가 있어요.</li><li>연구에서는 귀 옆 스피커로 80dBZ를 맞췄어요. 휴대폰은 소리 크기를 잴 수 없어서 똑같이 따라 할 수는 없어요.</li></ul></section>
      <section><h2>이걸로는 알 수 없어요</h2><ul className="steps"><li>멀미 진단이나 치료가 아니에요. 다른 사람의 결과와 비교할 수도 없어요.</li><li>멀미는 움직임보다 늦게 오기도 해서, 직전 움직임이 원인이라고 단정할 수 없어요.</li><li>한 번씩만 달리면 우연일 수 있어요. 한 번 차이는 비슷하다고 보세요.</li><li>차가 감속하는 힘이 회생제동인지 브레이크인지는 휴대폰이 구분하지 못해요.</li><li>감지 기준은 가상 주행으로 맞췄어요. 실제 차에서는 아직 확인하는 중이에요.</li></ul></section>
      <section><h2>내 기록은 어디에 있나요</h2><p>이 휴대폰에만 있어요. 서버로 보내지 않고 위치도 쓰지 않아요.</p></section>
      <Link className="go" href="/">재러 가기</Link><Link className="more" href="/test.html" prefetch={false}>센서가 잘 잡는지 시험하기</Link>
    </main>
  );
}
