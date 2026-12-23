// Public offers are separate from referral codes. A review deadline hides stale listings.
export const providers = { yandex:"Яндекс Путешествия", ostrovok:"Островок", tripcom:"Trip.com" };
const tripPage = "https://ru.trip.com/ask/questions/промокоды-trip.com.html";
const offers = [
  {id:"yandex", code:"CHUDO27", title:"−15% на жильё", rate:.15, cap:2000,
    stayFrom:"2026-12-29", stayTo:"2027-01-10", bookUntil:"2027-01-09", nights:2,
    terms:"От 2 ночей с 29 декабря по 10 января. До 2 000 ₽ скидки. Применить один раз до 9 января.",
    url:"https://travel.yandex.ru/journal/amp/yandeks-puteshestviya-zapustili-adventkalendar-s-podarkami-skidki-do-15-na-zhilyo-na-novogodnie-prazdniki-i-yanvarskie-kanikuly/"},
  {id:"tripcom", country:"Китай", city:"Санья", title:"Санья · от 7 ночей", nights:7,
    terms:"Спецтарифы в отдельных отелях Саньи. Доступность на ваши даты уточните в подборке Trip.com.",url:tripPage},
  {id:"tripcom",country:"Таиланд",city:"Паттайя",title:"Скидки в Паттайе",
    terms:"Подборка отелей в Паттайе. Даты и размер скидки зависят от отеля.",url:tripPage},
  {id:"ostrovok",country:"Россия",city:"Красная Поляна",stayFrom:"2026-12-01",title:"Красная Поляна · ски-пасс в подарок",
    terms:"Для гостей участвующих отелей курорта. Проверьте список отелей и условия на ваши даты.",
    url:"https://blog.ostrovok.ru/vot-eto-da-oteli-krasnoj-polyany-podaryat-ski-passy-gostyam/"},
  {id:"ostrovok",title:"−6% по карте москвича",rate:.06,
    terms:"Только для владельцев карты москвича. Код выдаёт программа лояльности. С другими акциями не суммируется.",
    url:"https://blog.ostrovok.ru/karta-moskvicha/"}
];
export function hotelOffers({country,city,from,to,today,amount}) {
  const valid = d => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
  if (!country || ![today,from,to].every(valid) || from<today || to<=from) return [];
  const nights=(Date.parse(to)-Date.parse(from))/86400000;
  return offers.filter(o=>today<=(o.bookUntil||"2027-01-09") && (!o.country||country===o.country)
    && (!city||!o.city||city===o.city) && (!o.stayFrom||from>=o.stayFrom) && (!o.stayTo||to<=o.stayTo)
    && nights>=(o.nights||1)).map(o=>({...o,saving:amount>0 && o.rate ? Math.min(o.cap||Infinity,Math.floor(amount*o.rate)):0}))
    .sort((a,b)=>Number(!!b.code)-Number(!!a.code)||b.saving-a.saving);
}

export function providerOffers(id,today){
  return offers.filter(o=>o.id===id && today<=(o.bookUntil||"2027-01-09") && (!o.stayTo||today<o.stayTo));
}
