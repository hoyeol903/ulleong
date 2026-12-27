export const day = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;
/** 시승 날을 하루 일정으로 담은 달력 파일. 휴대폰 안에서만 만든다 */
export function ics(car: string, date: string, url: string) {
  const plain = (d: Date) => d.toISOString().slice(0, 10).replaceAll("-", ""), from = new Date(`${date}T00:00:00Z`), to = new Date(+from + 864e5);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ulleong//KO", "BEGIN:VEVENT", `UID:${plain(from)}-${encodeURIComponent(car)}@ulleong`, `DTSTAMP:${plain(new Date())}T000000Z`,
    `DTSTART;VALUE=DATE:${plain(from)}`, `DTEND;VALUE=DATE:${plain(to)}`, `SUMMARY:${car.replace(/([\\,;])/g, "\\$1")} 시승: 뒷자리 재기`, `URL:${url}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}
