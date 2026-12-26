import Link from "next/link";
export default function NotFound() {
  return <main className="page"><h1>여기로 가는<br />길은 없어요</h1><p>주소가 바뀌었거나 아직 다루지 않는 차예요. 첫 화면에서는 차 이름을 직접 적고 잴 수 있어요.</p><Link className="go" href="/">첫 화면으로</Link></main>;
}
