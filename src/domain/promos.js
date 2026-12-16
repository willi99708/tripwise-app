import {localDay} from './route-state.js';
export const isReferralUrl = (url) => {
	if (!url) return false;
	try {
		const u = new URL(url);
		if (u.protocol !== "https:" || u.username || u.password) return false;
		return u.hostname === "tp.media" || [...u.searchParams].some(([k,v]) => /^(ref|refid|aff|affiliate|affiliate_id|partner|partner_id|marker|clickid|subid)$/i.test(k) && v.trim());
	} catch {
		return false;
	}
};
export const promoPlace = (value) => String(value || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase().replace(/ё/g, "е");
export function matchHotelPromos(services, { country, city, from, to, today = localDay(), browse = false } = {}) {
	const validDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
	const amount = (value) => Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0;
	if (!validDate(today) || from && !validDate(from) || to && !validDate(to) || from && to && to <= from) return [];
	const out = [];
	for (const service of services) for (const promo of service.promos || []) {
		const url = promo.refUrl || service.refUrl;
		const code = typeof promo.code === "string" ? promo.code.trim() : "";
		if (promo.verified !== true || !code || !isReferralUrl(url)) continue;
		const { startDate, endDate, stayFrom, stayTo } = promo;
		if ([startDate, endDate, stayFrom, stayTo].some((date) => date && !validDate(date))) continue;
		if (startDate && today < startDate || endDate && today > endDate || stayTo && today >= stayTo || stayFrom && stayTo && stayFrom >= stayTo) continue;
		if (!browse) {
			if (from && from < today) continue;
			if (promo.country && promoPlace(promo.country) !== promoPlace(country) || promo.city && promoPlace(promo.city) !== promoPlace(city)) continue;
			if (stayFrom && (!from || from < stayFrom) || stayTo && (!to || to > stayTo || from && from >= stayTo)) continue;
		}
		out.push({ ...promo, code, refUrl: url, service: service.name, serviceId: service.id, serviceUrl: url, _svc: service });
	}
	out.sort((a, b) => amount(b.discountRub) - amount(a.discountRub) || amount(a.minSpendRub) - amount(b.minSpendRub) || a.code.localeCompare(b.code, "ru"));
	const seen = new Set();
	return out.filter((promo) => {
		const key = JSON.stringify([promo.serviceId, promo.code]);
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}
