/** AI 답변에 자주 나온 전기차. manual은 제조사 취급설명서에서 회생제동 단계 조절을 직접 확인한 차만 채운다 */
export type Car = { id: string; maker: string; name: string; find: RegExp; manual?: { url: string; year: string; hold: string } };
const kia = (code: string, page: string) => `https://ownersmanual.kia.com/full_webhelp/${code}/2026/ko_KR/topics/${page}.html`;
const hyundai = (path: string) => `https://ownersmanual.hyundai.com/full_webhelp/${path}/ko_KR/iddf661a37926a.html`;
const AUTO = "오른쪽 패들을 약 1초 당기고 있으면 단계가 저절로 바뀌는 자동 모드가 켜져요. 짧게 한 번만 당기세요.";

export const CARS: Car[] = [
  { id: "ev3", maker: "기아", name: "EV3", find: /EV\s*3(?!\d)/i, manual: { url: kia("SV1", "t00646"), year: "2026", hold: AUTO } },
  { id: "ev4", maker: "기아", name: "EV4", find: /EV\s*4(?!\d)/i, manual: { url: kia("CT1", "t00680"), year: "2026", hold: AUTO } },
  { id: "ev5", maker: "기아", name: "EV5", find: /EV\s*5(?!\d)/i, manual: { url: kia("OV1K", "t00702"), year: "2026", hold: AUTO } },
  { id: "ev6", maker: "기아", name: "EV6", find: /EV\s*6(?!\d)/i, manual: { url: kia("CV1", "chapter5_4_1"), year: "2026", hold: AUTO.replace("약 1초", "0.5초 넘게") } },
  { id: "ev9", maker: "기아", name: "EV9", find: /EV\s*9(?!\d)/i, manual: { url: kia("MV1", "t00841"), year: "2026", hold: AUTO } },
  { id: "ioniq5", maker: "현대", name: "아이오닉 5", find: /아이오닉\s*5/, manual: { url: hyundai("NE1/2026"), year: "2026", hold: "앞차에 맞춰 단계가 저절로 바뀌는 스마트 회생이 켜져 있으면, 오른쪽 패들을 1초 넘게 당겨 먼저 끄세요." } },
  { id: "ioniq6", maker: "현대", name: "아이오닉 6", find: /아이오닉\s*6/, manual: { url: hyundai("CE1/2025"), year: "2025", hold: AUTO.replace("약 1초", "1초 넘게") } },
  { id: "casper", maker: "현대", name: "캐스퍼 일렉트릭", find: /캐스퍼/ },
  { id: "ray", maker: "기아", name: "레이 EV", find: /레이\s*(EV|전기)/i },
  { id: "model-y", maker: "테슬라", name: "모델 Y", find: /(모델|Model)\s*Y/i },
  { id: "model-3", maker: "테슬라", name: "모델 3", find: /(모델|Model)\s*3/i },
  { id: "dolphin", maker: "BYD", name: "돌핀", find: /돌핀|Dolphin/i },
  { id: "ex30", maker: "볼보", name: "EX30", find: /EX\s*30/i },
  { id: "ix3", maker: "BMW", name: "iX3", find: /iX\s*3/i },
];
/** 직접 적은 이름에서 차를 찾는다. "기아 EV3 롱레인지"도 EV3이다 */
export const carNamed = (name: string) => CARS.find((c) => c.name === name || c.find.test(name));
export const carOf = (id?: string) => CARS.find((c) => c.id === id);
