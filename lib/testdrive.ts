import list from "../data/testdrive.json" with { type: "json" };
/** 시승을 권한 답변 하나. seat는 뒷자리를 어떻게 하라고 했는지: sit 시승하며 앉거나 태워보라, space 넓이만 확인하라, "" 앉거나 확인하라는 말 없음 */
export type Advice = { week: string; slug: string; model: string; seat: "sit" | "space" | ""; text?: string };
const all = list as Advice[], FAMILY = "suvs-families-ko";
const split = (a: Advice[]) => ({ all: a, sit: a.filter((x) => x.seat === "sit"), space: a.filter((x) => x.seat === "space"), /** 시승 문장에서 뒷자리를 말한 답 */ said: a.filter((x) => x.text && x.seat !== "space"), none: a.filter((x) => !x.seat) });
/** 전기차를 물은 질문 6개 */
export const ev = split(all.filter((a) => a.slug !== FAMILY));
/** 가족용 SUV를 물은 질문 1개 */
export const family = split(all.filter((a) => a.slug === FAMILY));
