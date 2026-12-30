import type { Stale } from "../lib/genrank";
import { day } from "../lib/day";
/** GenRank 답변을 새로 받지 못한 이유를 화면에 알린다. 이유는 lib/week.ts의 why()가 고른다 */
const WHY: Record<Exclude<Stale, "">, string> = {
  slow: "GenRank 응답이 8초를 넘겨서", // 느린 응답
  limit: "오늘 받을 수 있는 횟수를 다 써서", // 429
  empty: "새 답변이 아직 비어 있어서", // 빈 결과
  fail: "GenRank에 연결하지 못해서", // 그 밖의 API 오류
};
export default function DataNotice({ stale, week }: { stale?: Stale; week: string }) {
  if (!stale) return null;
  return <p className="notice" role="status"><b>{WHY[stale]} 새 답변을 못 받았어요.</b> 저장해둔 {day(week)} 답변을 보여드려요. 뒷자리 재기는 그대로 쓸 수 있어요.</p>;
}
