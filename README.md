# 울렁

**내 차에서 덜 울렁이는 법을 찾습니다.** 멀미하는 가족이 전기차 뒷자리에서 울렁일 때마다 누르면, 방법을 바꿔 달린 결과를 비교해 그 차에 맞는 방법을 알려주는 웹앱입니다.

바로 쓰기: https://ulleong.vercel.app (차가 없어도 연습 주행이 됩니다)

## 실행 방법

Node.js 22.18 이상이 필요합니다.

```bash
npm ci
npm run dev
```

`npm test`는 테스트, `npm run build`는 배포용 빌드입니다. `.env.local`에 `GENRANK_API_KEY`를 넣으면 최신 답변을 받고, 없으면 저장해둔 주로 움직입니다. 키는 서버에서만 읽습니다. 휴대폰 센서는 https 주소에서만 켜집니다.

## 사용한 GenRank.com API

| 경로 | 쓰는 곳 |
|---|---|
| `GET /api/v2/runs?language=ko&scope=national` | 끝난 측정 주 확인 |
| `GET /api/v2/questions/{slug}/results?language=ko&week=YYYY-MM-DD` | 추천 차, 차마다 나온 답변 수, 시승을 권한 답, 함께 나온 말 |

[lib/week.ts](lib/week.ts)가 서버에서 받아 6시간 저장합니다. [scripts/weekly.ts](scripts/weekly.ts)와 [GitHub Actions](.github/workflows/weekly.yml)가 매주 새 주를 더합니다. 원본 답변 전체는 저장소에 올리지 않습니다.

## 하는 일

1. **차마다 해볼 방법**을 보여줍니다. 회생제동 낮추기는 제조사 설명서에서 [7개 차종](lib/cars.ts)을 확인했고, 나머지는 확인하지 못했다고 적습니다. 출발 전 100Hz 소리 1분은 [나고야대 2025년 연구](https://www.jstage.jst.go.jp/article/ehpm/30/0/30_24-00247/_html)의 높이와 시간입니다([Sound.tsx](components/Sound.tsx)).
2. 같은 길을 방법만 바꿔 달리며 울렁일 때마다 누릅니다. 휴대폰이 **직전에 차가 어떻게 움직였는지**(감속, 가속, 커브, 방지턱) 찾습니다.
3. 그대로 달린 것과 비교해 가장 많이 줄어든 방법을 **내 처방**으로 보여줍니다([lib/ride.ts](lib/ride.ts)의 `results`).
4. 울렁인 순간을 **링크로 보냅니다.** 운전자가 열면 화면이 그때처럼 쏠리고 휴대폰이 떨립니다. ([/feel](https://ulleong.vercel.app/feel), [lib/feel.ts](lib/feel.ts)) 기록은 주소의 `#` 뒤에만 있어 서버로 가지 않습니다.
5. 이번 주 AI가 추천한 차마다 "내 처방" 빈칸을 채우고, 다음에 탈 차를 받습니다.

## 찾은 사실: AI는 시승하라면서 뒷자리를 잊습니다

9주(2026-10-25~12-20) 동안 받은 차 추천 답변 461개에서 회생제동을 낮춰보라는 답은 0개였습니다. 울렁은 AI가 빠뜨린 이 방법을 채웁니다.

10주(2026-10-25~12-27) 동안 전기차를 물었을 때 시승을 권한 AI 답변은 49개였습니다.

- **20개**는 충전, 가격, 주행거리처럼 타보지 않아도 아는 것을 함께 말했습니다.
- 앉아봐야 아는 **뒷자리를 말한 답은 3개**였습니다. 그중 앉아보거나 비교하라고 한 답은 2개입니다.
- "가족용 SUV"를 물으면 19개 중 9개였습니다.

화면의 숫자는 API로 받은 답변에서 새 주마다 다시 계산합니다([lib/genrank.ts](lib/genrank.ts)의 `driveOf`, [lib/week.ts](lib/week.ts)의 `driveAll`). 규칙은 12월 20일까지의 답변을 Claude가 읽고 나눈 [표](data/testdrive.json)와 같은 수가 나오는지 [테스트](tests/ride.test.ts)로 확인합니다. 사람이 확인한 숫자는 아니며 GenRank의 공식 발표도 아닙니다.

## 화면

| 첫 화면 | 차마다 해볼 방법 | 출발 전 소리 1분 | 내 차 처방 |
|---|---|---|---|
| <img src="docs/screens/390-home-top.png" width="200" alt="열자마자 달리는 차와 울렁 버튼"> | <img src="docs/screens/390-ways.png" width="200" alt="EV3에서 해볼 방법과 출처"> | <img src="docs/screens/390-sound.png" width="200" alt="100Hz 소리를 들으며 남은 시간을 보는 화면"> | <img src="docs/screens/390-rx.png" width="200" alt="방법 세 가지를 비교해 회생제동을 낮춰주세요라고 적은 멀미 봉투 카드"> |

- **순서:** 누르기, 방법 바꿔 비교하기, AI가 빠뜨린 것, 이번 주 차 고르기.
- **색:** 짙은 녹색과 회녹색 위에 연두색 하나. 울렁 버튼, 울렁인 횟수, 채워진 칸, 켜진 소리에만 씁니다.
- **모양:** 점선은 빈칸, 실선은 채운 칸. 색을 못 봐도 구분됩니다. 결과 카드는 멀미 봉투입니다.
- **크기:** 360, 390, 430px에서 확인했습니다. 글자 16px 이상, 누르는 곳 44px 이상. 기준은 [globals.css](app/globals.css) 맨 위에 있습니다.
- 숫자마다 바로 아래에 측정일과 [질문 링크](components/Source.tsx)가 있습니다.

[모든 화면](docs/screens)은 배포된 주소에서 찍었습니다. 처방 카드의 6번, 2번, 4번과 두 대를 채운 시승표는 실제로 잰 값이 아니라 예시 기록이고, 진짜로 재는 화면은 가상 센서 신호입니다.

## 잘 안 될 때

| 상황 | 알리는 곳 |
|---|---|
| 응답이 늦음, 횟수 초과, 빈 답변, 연결 실패 | [DataNotice.tsx](components/DataNotice.tsx)가 이유를 나눠 적고 저장해둔 주를 보여줌 |
| 센서 신호 없음, 권한 거절, 휴대폰 기울어짐, 두 번 잰 시간이 다름 | [Ride.tsx](components/Ride.tsx) |
| 받은 링크가 잘림 | [Feel.tsx](components/Feel.tsx) |

## 아직 모르는 것

감지 기준([motion.js](public/motion.js))은 가상 주행으로 맞췄고 실제 차에서는 확인하지 않았습니다. 멀미 진단이나 치료가 아니며 직전 움직임이 원인이라고 단정하지 않습니다. 소리의 효과는 울렁이 확인한 것이 아니고, 연구처럼 소리 크기를 맞출 수도 없습니다. 연습 주행에서는 소리의 효과를 흉내 내지 않습니다. 추천에 나온 횟수는 품질이나 판매 순위가 아닙니다.

## 만든 방법

Claude Code(Claude Opus)로 조사, 코드, 테스트, 문구 초안을 만들었고 아이디어와 시안은 사람이 고르고 확정했습니다. 회생제동 낮추는 방법은 현대·기아 공식 취급설명서에서 확인한 [7개 차종](lib/cars.ts)만 적었습니다. 글꼴은 Gasoek One, IBM Plex Sans KR(OFL)이고 그림은 직접 그린 SVG입니다.

출처: [GenRank.com](https://www.genrank.com)
