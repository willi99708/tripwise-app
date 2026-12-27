import {compactNo,dayOf,flightPlan,legView,metro,ticketSum,ticketView} from "./domain/flight-plan.js";
import "./route-banner.css";
import {attachBackSwipe,lockWindow} from "./domain/navigation.js";
import {flightCards,vehicleFor,vehicles,displayAmount,scanPass} from "./domain/trip-tools.js";
import {stopKind,stopNights,cityVisit,fareGap,inviteMessage} from "./domain/flight-display.js";
import { documentChecked, orderedChecks, recommendedCheck, checkSummary } from "./domain/preparation.js";
import { roadChecks, readinessGroups } from "./domain/readiness.js";
import "./account.css";
import { defaultAirport, changeDefault, passportStatus, picked, legacySelections } from "./domain/profile.js";
import "./documents.css";
import "./deals.css";
import {hotelOffers,providers,providerOffers} from "./domain/hotel-offers.js";
import "./flights.css";
import {fareReader,exploreFares} from "./domain/explorer.js";
import {exampleFlights} from "./domain/example.js";
import {cities,cityCode,pilot,assemble,selectOffers} from "./domain/planner.js";
import "./home.css";
import "./journeys.css";
import "./atlas-layout.css";
import {vacant,occupied,itinerary,stopError,ticketSummary,ticketSync,visiblePolls,syncProblem} from "./domain/journey.js";
import {viaOutbound,extraCountry,previousFare,nextEvent,calendarGap,homePlace} from "./domain/home.js";
import { parseDay, localDay, routeSearch, routeKey, matchesSaved, tripMatchesRoute, routeChanges } from "./domain/route-state.js";
import React, { Component, useEffect, useRef, useState } from "react";
import {connectionAfter} from "./lib/connection-view.js";

import {tripDocCompletion, tripPhase, calculateReadiness, tripBlocks, lodgingGap, stopoverNeedsHotel, pendingTasks} from "./domain/readiness.js";
import {isReferralUrl} from "./domain/promos.js";
import {coverKey,coverSrc, connectionRisk, orderedRoutes, shiftSearch, opaqueLeg, incompleteFare, withinFlightLimit, ticketRows} from "./domain/travel-view.js";
//#region TripWiseAI-v7-release/frontend/src/domain/recovery.js
const _jEq = (a, b) => {
	try {
		return JSON.stringify(a) === JSON.stringify(b);
	} catch (e) {
		return a === b;
	}
};
function mergeTripRecovery(base, local, remote) {
	if (_jEq(local, base)) return remote;
	if (_jEq(remote, base)) return local;
	if (local === undefined) return undefined;
	if (base === null || local === null || remote === null || typeof base !== "object" || typeof local !== "object" || typeof remote !== "object") return local;
	if (Array.isArray(base) || Array.isArray(local) || Array.isArray(remote)) {
		if (!Array.isArray(base) || !Array.isArray(local) || !Array.isArray(remote)) return local;
		const objIds = [
			...base,
			...local,
			...remote
		].filter(Boolean).every((x) => typeof x === "object" && !Array.isArray(x) && x.id != null);
		if (objIds) {
			const bm = new Map((base || []).map((x) => [String(x.id), x])), lm = new Map(local.map((x) => [String(x.id), x])), rm = new Map(remote.map((x) => [String(x.id), x]));
			const order = [...remote.map((x) => String(x.id)), ...local.map((x) => String(x.id)).filter((id) => !rm.has(id))], out = [];
			for (const id of [...new Set(order)]) {
				const bh = bm.has(id), lh = lm.has(id), rh = rm.has(id);
				if (bh && !lh) continue;
				if (!lh) {
					if (rh) out.push(rm.get(id));
					continue;
				}
				if (!bh) {
					out.push(rh ? mergeTripRecovery(undefined, lm.get(id), rm.get(id)) : lm.get(id));
					continue;
				}
				if (!rh) continue;
				out.push(mergeTripRecovery(bm.get(id), lm.get(id), rm.get(id)));
			}
			return out;
		}
		const primitive = [
			...base,
			...local,
			...remote
		].every((x) => x == null || [
			"string",
			"number",
			"boolean"
		].includes(typeof x));
		if (primitive) {
			const bs = new Set(base), ls = new Set(local), out = [...remote.filter((x) => !(bs.has(x) && !ls.has(x)))];
			for (const x of local) if (!bs.has(x) && !out.some((y) => _jEq(x, y))) out.push(x);
			return out;
		}
		return local;
	}
	const out = { ...remote }, keys = new Set([
		...Object.keys(base || {}),
		...Object.keys(local || {}),
		...Object.keys(remote || {})
	]);
	for (const k of keys) {
		const bh = Object.prototype.hasOwnProperty.call(base || {}, k), lh = Object.prototype.hasOwnProperty.call(local || {}, k), rh = Object.prototype.hasOwnProperty.call(remote || {}, k);
		if (bh && !lh) {
			delete out[k];
			continue;
		}
		if (!lh) {
			continue;
		}
		if (!bh) {
			out[k] = rh ? mergeTripRecovery(undefined, local[k], remote[k]) : local[k];
			continue;
		}
		if (!rh) {
			delete out[k];
			continue;
		}
		out[k] = mergeTripRecovery(base[k], local[k], remote[k]);
	}
	return out;
}
function deleteOutcome(result) {
	if (result.ok || [404, 410].includes(result.status)) return "done";
	if ([
		400,
		401,
		403,
		422
	].includes(result.status) || result.error === "telegram required") return "rejected";
	return "retry";
}

//#endregion
//#region TripWiseAI-v7-release/frontend/src/domain/budget.js
function AmountInput({value,onChange,...props}){
 const ref=useRef(null),caret=useRef(null);
 useEffect(()=>{
  if(caret.current===null||!ref.current)return;
  const el=ref.current;
  let i=0,left=caret.current;
  while(i<el.value.length&&left>0)if(el.value[i++]!==" ")left--;
  if(document.activeElement===el)el.setSelectionRange(i,i);
  caret.current=null;
 });
 return <input {...props} ref={ref} value={displayAmount(value)} onChange={e=>{
  const raw=e.target.value.replace(/\s/g,"").replace(",",".");
  if(!/^\d*(?:\.\d*)?$/.test(raw))return;
  caret.current=e.target.value.slice(0,e.target.selectionStart).replace(/\s/g,"").length;
  onChange({target:{value:raw}});
 }}/>;
}
function VehiclePicker({value,change}){
 return <div className="tw-vehicles">{Object.entries(vehicles).map(([k,label])=><button type="button" key={k} aria-pressed={value===k} onClick={()=>change(value===k?"":k)}>
  <img alt="" src={vehicleIcon(k)}/>{label}</button>)}</div>
}
function vehicleIcon(k){return k==="plane"?atlasArt("plane"):journeyArt(k)}

const currencyScale = (c) => 10 ** new Intl.NumberFormat("en", {
	style: "currency",
	currency: c
}).resolvedOptions().maximumFractionDigits;
function activeTravelers(t) {
	const raw = Array.isArray(t && t.travelers) ? t.travelers.filter((x) => x && x.active !== false) : [];
	if (raw.length) return raw;
	const cnt = Math.max(1, Number(t && t.travelerTarget) || Number(t && t.adults) || 1);
	return Array.from({ length: cnt }, (_, i) => ({
		id: `legacy_tr_${i + 1}`,
		name: i === 0 ? "Вы" : `Путешественник ${i + 1}`,
		memberId: i === 0 && t && t._viewer ? t._viewer.id : null,
		active: true
	}));
}
function itemSplitIds(t, x) {
	const ids = Array.isArray(x && x.splitTravelerIds) ? x.splitTravelerIds.filter(Boolean) : [];
	return ids.length ? ids : activeTravelers(t).map((tr) => tr.id);
}
function itemCost(t, x) {
	const a = Number(x && x.priceAmount);
	if (!(a > 0)) return null;
	const ids = itemSplitIds(t, x), mode = x && x.pricingMode === "per_person" ? "per_person" : "total";
	return {
		amount: a,
		currency: String(x.currency || t.baseCurrency || "EUR").toUpperCase(),
		splitIds: ids,
		total: mode === "per_person" ? a * Math.max(1, ids.length) : a,
		mode,
		paidByTravelerId: x.paidByTravelerId || null
	};
}
function budgetItems(t) {
	const rows = [];
	const push = (kind, x, name) => {
		const c = itemCost(t, x);
		if (c) rows.push({
			kind,
			id: x.id || kind,
			name: name || x.name || kind,
			...c,
			raw: x
		});
	};
	const pricedJourneys = [...t.flightJourneys||[],...t.manualFlights||[]].filter((x) => Number(x.priceAmount) > 0);
	if (!pricedJourneys.length && !(t.custom||[]).some(x=>x.routeExpense&&Number(x.priceAmount)>0) && t.route && Number(t.route.total) > 0) rows.push({
		kind: "route",
		id: "route",
		name: "Билеты · оценка TripWise",
		amount: Number(t.route.total),
		currency: String(t.route.currency || "RUB").toUpperCase(),
		splitIds: activeTravelers(t).map((x) => x.id),
		total: Number(t.route.total),
		mode: "total",
		paidByTravelerId: null,
		estimate: true,
		raw: t.route
	});
	for (const x of t.flightJourneys || []) push("journey", x, x.name || "Перелёт");
	for (const x of t.manualFlights || []) push("manualFlights", x, x.name || "Перелёт");
	for (const x of t.stays || []) push("stays", x, x.name || "Жильё");
	for (const x of t.transport || []) push("transport", x, x.name || "Транспорт");
	for (const x of t.activities || []) push("activities", x, x.name || "Активность");
	for (const x of t.custom || []) push("custom", x, x.name || "Расход");
	return rows;
}
function itemPayments(t, it) {
	const src = it && it.raw ? it.raw : it;
	const c = itemCost(t, src);
	if (!c) return [];
	const rows = Array.isArray(src && src.payments) ? src.payments.filter((x) => x && x.travelerId && Number(x.amount) > 0).map((x) => ({
		travelerId: x.travelerId,
		amount: Number(x.amount)
	})) : [];
	if (rows.length) return rows;
	return c.paidByTravelerId ? [{
		travelerId: c.paidByTravelerId,
		amount: c.total
	}] : [];
}
function fxToBase(t, currency, amount) {
	const base = String(t && t.baseCurrency || "EUR").toUpperCase(), cur = String(currency || base).toUpperCase(), v = Number(amount);
	if (!Number.isFinite(v)) return null;
	if (cur === base) return v;
	const fx = t && t.fxSnapshot;
	if (!fx || String(fx.base || "").toUpperCase() !== base) return null;
	const rate = Number(fx.rates && fx.rates[cur]);
	return rate > 0 ? v / rate : null;
}
function budgetSummary(t) {
	const trs = activeTravelers(t), allTrs = t.travelers?.length ? t.travelers : trs, names = Object.fromEntries(allTrs.map((x) => [x.id, x.name]));
	const me = !t._viewer?trs[0]:trs.find((x) => t._viewer && String(x.memberId || "") === String(t._viewer.id || "")), groups = {};
	const group = (cur) => groups[cur] || (groups[cur] = {
		currency: cur,
		total: 0,
		paid: 0,
		shares: {},
		balances: {},
		items: [],
		settled: 0,
		scale: currencyScale(cur)
	});
	const add = (obj, id, n) => {
		obj[id] = (obj[id] || 0) + n;
	};
	for (const it of budgetItems(t)) {
		const g = group(it.currency), scale = g.scale, total = Math.round(it.total * scale), ids = [...new Set(it.splitIds)].sort();
		const payments = itemPayments(t, it).map((x) => ({
			...x,
			minor: Math.round(x.amount * scale)
		}));
		const paid = payments.reduce((a, x) => a + x.minor, 0);
		it.payments = payments.map(({ minor, ...x }) => ({
			...x,
			amount: minor / scale
		}));
		it.paidAmount = paid / scale;
		g.total += total;
		g.paid += paid;
		g.items.push(it);
		ids.forEach((id, i) => {
			add(g.shares, id, Math.floor(total / ids.length) + (i < total % ids.length ? 1 : 0));
			add(g.balances, id, -Math.floor(paid / ids.length) - (i < paid % ids.length ? 1 : 0));
		});
		payments.forEach((x) => add(g.balances, x.travelerId, x.minor));
	}
	for (const x of t.settlementPayments || []) {
		const g = group(String(x.currency || t.baseCurrency || "EUR").toUpperCase()), amount = Math.round(Number(x.amount) * g.scale);
		if (!(amount > 0)) continue;
		add(g.balances, x.fromTravelerId, amount);
		add(g.balances, x.toTravelerId, -amount);
		g.settled += amount;
	}
	let baseTotal = 0, basePaid = 0, baseKnown = true;
	for (const g of Object.values(groups)) {
		const debtors = Object.entries(g.balances).filter(([, v]) => v < 0).map(([id, v]) => ({
			id,
			amount: -v
		})).sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id));
		const creditors = Object.entries(g.balances).filter(([, v]) => v > 0).map(([id, v]) => ({
			id,
			amount: v
		})).sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id));
		g.settlements = [];
		let i = 0, j = 0;
		while (i < debtors.length && j < creditors.length) {
			const amount = Math.min(debtors[i].amount, creditors[j].amount);
			if (amount > 0) g.settlements.push({
				from: debtors[i].id,
				to: creditors[j].id,
				amount: amount / g.scale,
				currency: g.currency
			});
			debtors[i].amount -= amount;
			creditors[j].amount -= amount;
			if (debtors[i].amount === 0) i++;
			if (creditors[j].amount === 0) j++;
		}
		g.total /= g.scale;
		g.paid /= g.scale;
		g.settled /= g.scale;
		for (const key of ["shares", "balances"]) for (const id of Object.keys(g[key])) g[key][id] /= g.scale;
		g.unpaidProvider = Math.max(0, g.total - g.paid);
		g.overpaidProvider = Math.max(0, g.paid - g.total);
		g.myShare = me ? g.shares[me.id] || 0 : 0;
		g.myBalance = me ? g.balances[me.id] || 0 : 0;
		g.baseTotal = fxToBase(t, g.currency, g.total);
		g.basePaid = fxToBase(t, g.currency, g.paid);
		if (g.baseTotal == null || g.basePaid == null) baseKnown = false;
		else {
			baseTotal += g.baseTotal;
			basePaid += g.basePaid;
		}
	}
	return {
		groups: Object.values(groups),
		items: budgetItems(t),
		names,
		me,
		baseCurrency: String(t.baseCurrency || "EUR").toUpperCase(),
		baseTotal: baseKnown ? baseTotal : null,
		basePaid: baseKnown ? basePaid : null
	};
}

//#endregion
//#region TripWiseAI-v7-release/frontend/src/App.jsx
const API_BASE = import.meta.env.VITE_API_BASE || "https://functions.yandexcloud.net/d4e3hpvr0lrijksc8i1r";
const APP_VERSION = "7.0.0-rc.7";
const YM_ID = Number(import.meta.env.VITE_METRIKA_ID) || 0;
const YM_TAB_PATH = {
	home: "/home",
	routes: "/trips",
	hotels: "/hotels",
	docs: "/documents",
	profile: "/profile"
};
const YM_TAB_TITLE = {
	home: "Главная",
	routes: "Путешествия",
	hotels: "Отели",
	docs: "Документы",
	profile: "Профиль"
};
function ym_safe() {
	try {
		return typeof window !== "undefined" && typeof window.ym === "function" ? window.ym : null;
	} catch (e) {
		return null;
	}
}
function trackPage(path, title) {
	const f = ym_safe();
	if (!f) return;
	try {
		f(YM_ID, "hit", path, { title });
	} catch (e) {}
}
function trackGoal(goal, params) {
	const f = ym_safe();
	if (!f) return;
	try {
		params ? f(YM_ID, "reachGoal", goal, params) : f(YM_ID, "reachGoal", goal);
	} catch (e) {}
}
function trackAppOpenBackend() {
	try {
		const tg = window.Telegram && window.Telegram.WebApp;
		const initData = tg && tg.initData;
		if (!initData) return;
		fetch(API_BASE + "?action=track", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				event: "app_open",
				initData
			})
		}).catch(() => {});
	} catch (e) {}
}
const T = {
	bg: "#020914",
	bg2: "#010610",
	card: "#061321",
	card2: "#091a2c",
	line: "rgba(129,156,204,.22)",
	line2: "rgba(141,171,228,.38)",
	text: "#f7f8fc",
	sub: "#9aa3b8",
	subd: "#93a0b9",
	violet: "#9364f5",
	cyan: "#31c7f3",
	green: "#39d98a",
	gold: "#d7b46a",
	pink: "#d66cf1"
};
const GRAD = {
	hero: "linear-gradient(135deg,#3a1d6e,#7c3a9e 40%,#f0863a 78%,#ffd16b)",
	ocean: "linear-gradient(135deg,#0f3b5e,#1b7a8c,#3fe0c0)",
	city: "linear-gradient(135deg,#2a1b4e,#7a3a9e,#ff7db0)",
	sunset: "linear-gradient(135deg,#3a1d6e,#b14a8a,#f0863a)",
	night: "linear-gradient(135deg,#141438,#3a2a7e,#5e4ad0)",
	violet: "linear-gradient(135deg,#7c5cff,#6d4dff)",
	cta: "linear-gradient(100deg,#7c5cff,#6d4dff 55%,#48b0ff)"
};
const HOME_T = {
	bg: "#020914",
	bgDeep: "#010610",
	surface: "#061321",
	surface2: "#091a2c",
	surface3: "#0d1d32",
	border: "rgba(129,156,204,.22)",
	borderStrong: "rgba(141,171,228,.38)",
	text: "#f7f8fc",
	sub: "#9aa3b8",
	subDim: "#93a0b9",
	violet: "#9364f5",
	pink: "#d66cf1",
	cyan: "#31c7f3",
	gold: "#d7b46a"
};
const HOME_ASSETS = {
	documents: "/graphics/home/documents.png",
	hotels: "/graphics/home/hotels.png",
	services: "/graphics/home/services.png",
};
function TripCover({trip}) {
  const v=journeyView(trip);
  return <div className="jr-cover" style={v.style}>
    <div><strong>{v.title}</strong>{v.detail && <small>{v.detail}</small>}<small>{v.dates}</small></div>
    <img alt="" src={v.img}/>
  </div>;
}

const GP = [
	GRAD.ocean,
	GRAD.city,
	GRAD.sunset,
	GRAD.night
];
const gradFor = (code) => {
	const s = String(code || "X");
	return GP[((s.charCodeAt(0) || 0) + (s.charCodeAt(1) || 0)) % GP.length];
};
const CUR = {
	USM: "samui",
	DPS: "bali",
	MLE: "maldives",
	HND: "tokyo",
	HKT: "phuket",
	ZNZ: "zanzibar",
	PQC: "phuquoc",
	CMB: "srilanka",
	MRU: "mauritius",
	SEZ: "seychelles",
	MNL: "philippines"
};
const RAW_AIRPORTS = [
	[
		"MOW",
		"Москва",
		"Россия",
		"🇷🇺"
	],
	[
		"LED",
		"Санкт-Петербург",
		"Россия",
		"🇷🇺"
	],
	[
		"AER",
		"Сочи",
		"Россия",
		"🇷🇺"
	],
	[
		"MRV",
		"Минеральные Воды",
		"Россия",
		"🇷🇺"
	],
	[
		"AAQ",
		"Анапа",
		"Россия",
		"🇷🇺"
	],
	[
		"GDZ",
		"Геленджик",
		"Россия",
		"🇷🇺"
	],
	[
		"SVX",
		"Екатеринбург",
		"Россия",
		"🇷🇺"
	],
	[
		"OVB",
		"Новосибирск",
		"Россия",
		"🇷🇺"
	],
	[
		"KZN",
		"Казань",
		"Россия",
		"🇷🇺"
	],
	[
		"KRR",
		"Краснодар",
		"Россия",
		"🇷🇺"
	],
	[
		"VVO",
		"Владивосток",
		"Россия",
		"🇷🇺"
	],
	[
		"KGD",
		"Калининград",
		"Россия",
		"🇷🇺"
	],
	[
		"UFA",
		"Уфа",
		"Россия",
		"🇷🇺"
	],
	[
		"MSQ",
		"Минск",
		"Беларусь",
		"🇧🇾"
	],
	[
		"ALA",
		"Алматы",
		"Казахстан",
		"🇰🇿"
	],
	[
		"NQZ",
		"Астана",
		"Казахстан",
		"🇰🇿"
	],
	[
		"TAS",
		"Ташкент",
		"Узбекистан",
		"🇺🇿"
	],
	[
		"GYD",
		"Баку",
		"Азербайджан",
		"🇦🇿"
	],
	[
		"EVN",
		"Ереван",
		"Армения",
		"🇦🇲"
	],
	[
		"TBS",
		"Тбилиси",
		"Грузия",
		"🇬🇪"
	],
	[
		"IST",
		"Стамбул",
		"Турция",
		"🇹🇷"
	],
	[
		"AYT",
		"Анталья",
		"Турция",
		"🇹🇷"
	],
	[
		"DXB",
		"Дубай",
		"ОАЭ",
		"🇦🇪"
	],
	[
		"AUH",
		"Абу-Даби",
		"ОАЭ",
		"🇦🇪"
	],
	[
		"DOH",
		"Доха",
		"Катар",
		"🇶🇦"
	],
	[
		"CAI",
		"Каир",
		"Египет",
		"🇪🇬"
	],
	[
		"HRG",
		"Хургада",
		"Египет",
		"🇪🇬"
	],
	[
		"SSH",
		"Шарм-эль-Шейх",
		"Египет",
		"🇪🇬"
	],
	[
		"LHR",
		"Лондон",
		"Великобритания",
		"🇬🇧"
	],
	[
		"CDG",
		"Париж",
		"Франция",
		"🇫🇷"
	],
	[
		"AMS",
		"Амстердам",
		"Нидерланды",
		"🇳🇱"
	],
	[
		"FRA",
		"Франкфурт",
		"Германия",
		"🇩🇪"
	],
	[
		"BER",
		"Берлин",
		"Германия",
		"🇩🇪"
	],
	[
		"MAD",
		"Мадрид",
		"Испания",
		"🇪🇸"
	],
	[
		"BCN",
		"Барселона",
		"Испания",
		"🇪🇸"
	],
	[
		"FCO",
		"Рим",
		"Италия",
		"🇮🇹"
	],
	[
		"MXP",
		"Милан",
		"Италия",
		"🇮🇹"
	],
	[
		"VIE",
		"Вена",
		"Австрия",
		"🇦🇹"
	],
	[
		"ZRH",
		"Цюрих",
		"Швейцария",
		"🇨🇭"
	],
	[
		"PRG",
		"Прага",
		"Чехия",
		"🇨🇿"
	],
	[
		"ATH",
		"Афины",
		"Греция",
		"🇬🇷"
	],
	[
		"LIS",
		"Лиссабон",
		"Португалия",
		"🇵🇹"
	],
	[
		"HEL",
		"Хельсинки",
		"Финляндия",
		"🇫🇮"
	],
	[
		"BKK",
		"Бангкок",
		"Таиланд",
		"🇹🇭"
	],
	[
		"HKT",
		"Пхукет",
		"Таиланд",
		"🇹🇭"
	],
	[
		"USM",
		"Самуи",
		"Таиланд",
		"🇹🇭"
	],
	[
		"KBV",
		"Краби",
		"Таиланд",
		"🇹🇭"
	],
	[
		"DPS",
		"Бали",
		"Индонезия",
		"🇮🇩"
	],
	[
		"CGK",
		"Джакарта",
		"Индонезия",
		"🇮🇩"
	],
	[
		"SIN",
		"Сингапур",
		"Сингапур",
		"🇸🇬"
	],
	[
		"KUL",
		"Куала-Лумпур",
		"Малайзия",
		"🇲🇾"
	],
	[
		"MLE",
		"Мальдивы",
		"Мальдивы",
		"🇲🇻"
	],
	[
		"HAN",
		"Ханой",
		"Вьетнам",
		"🇻🇳"
	],
	[
		"SGN",
		"Хошимин",
		"Вьетнам",
		"🇻🇳"
	],
	[
		"CXR",
		"Нячанг",
		"Вьетнам",
		"🇻🇳"
	],
	[
		"HKG",
		"Гонконг",
		"Гонконг",
		"🇭🇰"
	],
	[
		"PEK",
		"Пекин",
		"Китай",
		"🇨🇳"
	],
	[
		"PVG",
		"Шанхай",
		"Китай",
		"🇨🇳"
	],
	[
		"ICN",
		"Сеул",
		"Южная Корея",
		"🇰🇷"
	],
	[
		"HND",
		"Токио",
		"Япония",
		"🇯🇵"
	],
	[
		"NRT",
		"Токио (Нарита)",
		"Япония",
		"🇯🇵"
	],
	[
		"DEL",
		"Дели",
		"Индия",
		"🇮🇳"
	],
	[
		"BOM",
		"Мумбаи",
		"Индия",
		"🇮🇳"
	],
	[
		"GOI",
		"Гоа",
		"Индия",
		"🇮🇳"
	],
	[
		"CMB",
		"Коломбо",
		"Шри-Ланка",
		"🇱🇰"
	],
	[
		"KTM",
		"Катманду",
		"Непал",
		"🇳🇵"
	],
	[
		"TLV",
		"Тель-Авив",
		"Израиль",
		"🇮🇱"
	],
	[
		"JFK",
		"Нью-Йорк",
		"США",
		"🇺🇸"
	],
	[
		"LAX",
		"Лос-Анджелес",
		"США",
		"🇺🇸"
	],
	[
		"MIA",
		"Майами",
		"США",
		"🇺🇸"
	],
	[
		"YYZ",
		"Торонто",
		"Канада",
		"🇨🇦"
	],
	[
		"GRU",
		"Сан-Паулу",
		"Бразилия",
		"🇧🇷"
	],
	[
		"MEX",
		"Мехико",
		"Мексика",
		"🇲🇽"
	],
	[
		"CUN",
		"Канкун",
		"Мексика",
		"🇲🇽"
	],
	[
		"HAV",
		"Гавана",
		"Куба",
		"🇨🇺"
	],
	[
		"PUJ",
		"Пунта-Кана",
		"Доминикана",
		"🇩🇴"
	],
	[
		"CPT",
		"Кейптаун",
		"ЮАР",
		"🇿🇦"
	],
	[
		"JNB",
		"Йоханнесбург",
		"ЮАР",
		"🇿🇦"
	],
	[
		"NBO",
		"Найроби",
		"Кения",
		"🇰🇪"
	],
	[
		"MRU",
		"Маврикий",
		"Маврикий",
		"🇲🇺"
	],
	[
		"SEZ",
		"Сейшелы",
		"Сейшелы",
		"🇸🇨"
	],
	[
		"SYD",
		"Сидней",
		"Австралия",
		"🇦🇺"
	],
	[
		"MEL",
		"Мельбурн",
		"Австралия",
		"🇦🇺"
	],
	[
		"AKL",
		"Окленд",
		"Новая Зеландия",
		"🇳🇿"
	],
	[
		"WAW",
		"Варшава",
		"Польша",
		"🇵🇱"
	],
	[
		"OTP",
		"Бухарест",
		"Румыния",
		"🇷🇴"
	],
	[
		"BEG",
		"Белград",
		"Сербия",
		"🇷🇸"
	],
	[
		"TLL",
		"Таллин",
		"Эстония",
		"🇪🇪"
	],
	[
		"RIX",
		"Рига",
		"Латвия",
		"🇱🇻"
	],
	[
		"VNO",
		"Вильнюс",
		"Литва",
		"🇱🇹"
	],
	[
		"RMO",
		"Кишинёв",
		"Молдова",
		"🇲🇩"
	],
	[
		"BJV",
		"Бодрум",
		"Турция",
		"🇹🇷"
	],
	[
		"DLM",
		"Даламан",
		"Турция",
		"🇹🇷"
	],
	[
		"RAK",
		"Марракеш",
		"Марокко",
		"🇲🇦"
	],
	[
		"BAH",
		"Бахрейн",
		"Бахрейн",
		"🇧🇭"
	],
	[
		"MCT",
		"Маскат",
		"Оман",
		"🇴🇲"
	],
	[
		"KWI",
		"Кувейт",
		"Кувейт",
		"🇰🇼"
	],
	[
		"PEN",
		"Пенанг",
		"Малайзия",
		"🇲🇾"
	],
	[
		"TPE",
		"Тайбэй",
		"Тайвань",
		"🇹🇼"
	],
	[
		"MNL",
		"Манила",
		"Филиппины",
		"🇵🇭"
	],
	[
		"DAD",
		"Дананг",
		"Вьетнам",
		"🇻🇳"
	],
	[
		"REP",
		"Сием-Рип",
		"Камбоджа",
		"🇰🇭"
	],
	[
		"VTE",
		"Вьентьян",
		"Лаос",
		"🇱🇦"
	],
	[
		"LCA",
		"Ларнака",
		"Кипр",
		"🇨🇾"
	],
	[
		"PFO",
		"Пафос",
		"Кипр",
		"🇨🇾"
	],
	[
		"HER",
		"Ираклион",
		"Греция",
		"🇬🇷"
	],
	[
		"RHO",
		"Родос",
		"Греция",
		"🇬🇷"
	],
	[
		"CFU",
		"Корфу",
		"Греция",
		"🇬🇷"
	],
	[
		"JMK",
		"Миконос",
		"Греция",
		"🇬🇷"
	],
	[
		"JTR",
		"Санторини",
		"Греция",
		"🇬🇷"
	],
	[
		"KGS",
		"Кос",
		"Греция",
		"🇬🇷"
	],
	[
		"AGP",
		"Малага",
		"Испания",
		"🇪🇸"
	],
	[
		"PMI",
		"Пальма-де-Майорка",
		"Испания",
		"🇪🇸"
	],
	[
		"IBZ",
		"Ибица",
		"Испания",
		"🇪🇸"
	],
	[
		"ALC",
		"Аликанте",
		"Испания",
		"🇪🇸"
	],
	[
		"TFS",
		"Тенерифе",
		"Испания",
		"🇪🇸"
	],
	[
		"LPA",
		"Гран-Канария",
		"Испания",
		"🇪🇸"
	],
	[
		"VLC",
		"Валенсия",
		"Испания",
		"🇪🇸"
	],
	[
		"OPO",
		"Порту",
		"Португалия",
		"🇵🇹"
	],
	[
		"FAO",
		"Фару",
		"Португалия",
		"🇵🇹"
	],
	[
		"FNC",
		"Фуншал (Мадейра)",
		"Португалия",
		"🇵🇹"
	],
	[
		"VCE",
		"Венеция",
		"Италия",
		"🇮🇹"
	],
	[
		"NAP",
		"Неаполь",
		"Италия",
		"🇮🇹"
	],
	[
		"CTA",
		"Катания",
		"Италия",
		"🇮🇹"
	],
	[
		"PMO",
		"Палермо",
		"Италия",
		"🇮🇹"
	],
	[
		"BLQ",
		"Болонья",
		"Италия",
		"🇮🇹"
	],
	[
		"NCE",
		"Ницца",
		"Франция",
		"🇫🇷"
	],
	[
		"LYS",
		"Лион",
		"Франция",
		"🇫🇷"
	],
	[
		"MRS",
		"Марсель",
		"Франция",
		"🇫🇷"
	],
	[
		"MUC",
		"Мюнхен",
		"Германия",
		"🇩🇪"
	],
	[
		"DUS",
		"Дюссельдорф",
		"Германия",
		"🇩🇪"
	],
	[
		"HAM",
		"Гамбург",
		"Германия",
		"🇩🇪"
	],
	[
		"BRU",
		"Брюссель",
		"Бельгия",
		"🇧🇪"
	],
	[
		"CPH",
		"Копенгаген",
		"Дания",
		"🇩🇰"
	],
	[
		"ARN",
		"Стокгольм",
		"Швеция",
		"🇸🇪"
	],
	[
		"OSL",
		"Осло",
		"Норвегия",
		"🇳🇴"
	],
	[
		"DUB",
		"Дублин",
		"Ирландия",
		"🇮🇪"
	],
	[
		"MAN",
		"Манчестер",
		"Великобритания",
		"🇬🇧"
	],
	[
		"EDI",
		"Эдинбург",
		"Великобритания",
		"🇬🇧"
	],
	[
		"GVA",
		"Женева",
		"Швейцария",
		"🇨🇭"
	],
	[
		"BUD",
		"Будапешт",
		"Венгрия",
		"🇭🇺"
	],
	[
		"KRK",
		"Краков",
		"Польша",
		"🇵🇱"
	],
	[
		"SOF",
		"София",
		"Болгария",
		"🇧🇬"
	],
	[
		"DBV",
		"Дубровник",
		"Хорватия",
		"🇭🇷"
	],
	[
		"SPU",
		"Сплит",
		"Хорватия",
		"🇭🇷"
	],
	[
		"ZAG",
		"Загреб",
		"Хорватия",
		"🇭🇷"
	],
	[
		"TIV",
		"Тиват",
		"Черногория",
		"🇲🇪"
	],
	[
		"ADB",
		"Измир",
		"Турция",
		"🇹🇷"
	],
	[
		"GZP",
		"Аланья-Газипаша",
		"Турция",
		"🇹🇷"
	],
	[
		"BUS",
		"Батуми",
		"Грузия",
		"🇬🇪"
	],
	[
		"FRU",
		"Бишкек",
		"Киргизия",
		"🇰🇬"
	],
	[
		"DYU",
		"Душанбе",
		"Таджикистан",
		"🇹🇯"
	],
	[
		"SKD",
		"Самарканд",
		"Узбекистан",
		"🇺🇿"
	],
	[
		"JED",
		"Джидда",
		"Саудовская Аравия",
		"🇸🇦"
	],
	[
		"RUH",
		"Эр-Рияд",
		"Саудовская Аравия",
		"🇸🇦"
	],
	[
		"AMM",
		"Амман",
		"Иордания",
		"🇯🇴"
	],
	[
		"BEY",
		"Бейрут",
		"Ливан",
		"🇱🇧"
	],
	[
		"RMF",
		"Марса-Алам",
		"Египет",
		"🇪🇬"
	],
	[
		"TUN",
		"Тунис",
		"Тунис",
		"🇹🇳"
	],
	[
		"DJE",
		"Джерба",
		"Тунис",
		"🇹🇳"
	],
	[
		"CMN",
		"Касабланка",
		"Марокко",
		"🇲🇦"
	],
	[
		"AGA",
		"Агадир",
		"Марокко",
		"🇲🇦"
	],
	[
		"ZNZ",
		"Занзибар",
		"Танзания",
		"🇹🇿"
	],
	[
		"JRO",
		"Килиманджаро",
		"Танзания",
		"🇹🇿"
	],
	[
		"MBA",
		"Момбаса",
		"Кения",
		"🇰🇪"
	],
	[
		"LOS",
		"Лагос",
		"Нигерия",
		"🇳🇬"
	],
	[
		"ACC",
		"Аккра",
		"Гана",
		"🇬🇭"
	],
	[
		"ADD",
		"Аддис-Абеба",
		"Эфиопия",
		"🇪🇹"
	],
	[
		"UTP",
		"Паттайя",
		"Таиланд",
		"🇹🇭"
	],
	[
		"CNX",
		"Чиангмай",
		"Таиланд",
		"🇹🇭"
	],
	[
		"HDY",
		"Хатъяй",
		"Таиланд",
		"🇹🇭"
	],
	[
		"LGK",
		"Лангкави",
		"Малайзия",
		"🇲🇾"
	],
	[
		"BKI",
		"Кота-Кинабалу",
		"Малайзия",
		"🇲🇾"
	],
	[
		"CEB",
		"Себу",
		"Филиппины",
		"🇵🇭"
	],
	[
		"SUB",
		"Сурабая",
		"Индонезия",
		"🇮🇩"
	],
	[
		"PQC",
		"Фукуок",
		"Вьетнам",
		"🇻🇳"
	],
	[
		"PNH",
		"Пномпень",
		"Камбоджа",
		"🇰🇭"
	],
	[
		"RGN",
		"Янгон",
		"Мьянма",
		"🇲🇲"
	],
	[
		"KIX",
		"Осака",
		"Япония",
		"🇯🇵"
	],
	[
		"CTS",
		"Саппоро",
		"Япония",
		"🇯🇵"
	],
	[
		"FUK",
		"Фукуока",
		"Япония",
		"🇯🇵"
	],
	[
		"OKA",
		"Окинава",
		"Япония",
		"🇯🇵"
	],
	[
		"CAN",
		"Гуанчжоу",
		"Китай",
		"🇨🇳"
	],
	[
		"CTU",
		"Чэнду",
		"Китай",
		"🇨🇳"
	],
	[
		"MAA",
		"Ченнаи",
		"Индия",
		"🇮🇳"
	],
	[
		"BLR",
		"Бангалор",
		"Индия",
		"🇮🇳"
	],
	[
		"HYD",
		"Хайдарабад",
		"Индия",
		"🇮🇳"
	],
	[
		"COK",
		"Кочи",
		"Индия",
		"🇮🇳"
	],
	[
		"TRV",
		"Тривандрам",
		"Индия",
		"🇮🇳"
	],
	[
		"YVR",
		"Ванкувер",
		"Канада",
		"🇨🇦"
	],
	[
		"YUL",
		"Монреаль",
		"Канада",
		"🇨🇦"
	],
	[
		"YYC",
		"Калгари",
		"Канада",
		"🇨🇦"
	],
	[
		"SFO",
		"Сан-Франциско",
		"США",
		"🇺🇸"
	],
	[
		"LAS",
		"Лас-Вегас",
		"США",
		"🇺🇸"
	],
	[
		"ORD",
		"Чикаго",
		"США",
		"🇺🇸"
	],
	[
		"BOS",
		"Бостон",
		"США",
		"🇺🇸"
	],
	[
		"SEA",
		"Сиэтл",
		"США",
		"🇺🇸"
	],
	[
		"MCO",
		"Орландо",
		"США",
		"🇺🇸"
	],
	[
		"HNL",
		"Гонолулу",
		"США",
		"🇺🇸"
	],
	[
		"GIG",
		"Рио-де-Жанейро",
		"Бразилия",
		"🇧🇷"
	],
	[
		"EZE",
		"Буэнос-Айрес",
		"Аргентина",
		"🇦🇷"
	],
	[
		"LIM",
		"Лима",
		"Перу",
		"🇵🇪"
	],
	[
		"BOG",
		"Богота",
		"Колумбия",
		"🇨🇴"
	],
	[
		"SCL",
		"Сантьяго",
		"Чили",
		"🇨🇱"
	],
	[
		"MBJ",
		"Монтего-Бей",
		"Ямайка",
		"🇯🇲"
	],
	[
		"AUA",
		"Аруба",
		"Аруба",
		"🇦🇼"
	],
	[
		"NAS",
		"Нассау",
		"Багамы",
		"🇧🇸"
	],
	[
		"SJU",
		"Сан-Хуан",
		"Пуэрто-Рико",
		"🇵🇷"
	],
	[
		"BNE",
		"Брисбен",
		"Австралия",
		"🇦🇺"
	],
	[
		"PER",
		"Перт",
		"Австралия",
		"🇦🇺"
	],
	[
		"NAN",
		"Нанди",
		"Фиджи",
		"🇫🇯"
	]
];
const AIRPORTS = RAW_AIRPORTS.map(([code, city, country, flag]) => ({
	code,
	city,
	country,
	flag,
	destId: CUR[code] || null,
	grad: gradFor(code)
}));
const byDest = (id) => AIRPORTS.find((a) => a.destId === id) || AIRPORTS.find((a) => a.code === "DPS");
const filterAirports = (q) => {
	const s = (q || "").trim().toLowerCase();
	if (!s) return AIRPORTS;
	return AIRPORTS.filter((a) => a.city.toLowerCase().includes(s) || a.country.toLowerCase().includes(s) || a.code.toLowerCase().includes(s));
};
const MONTHS_S = [
	"янв",
	"фев",
	"мар",
	"апр",
	"мая",
	"июн",
	"июл",
	"авг",
	"сен",
	"окт",
	"ноя",
	"дек"
];
const MON_NOM = [
	"Январь",
	"Февраль",
	"Март",
	"Апрель",
	"Май",
	"Июнь",
	"Июль",
	"Август",
	"Сентябрь",
	"Октябрь",
	"Ноябрь",
	"Декабрь"
];
const WD = [
	"Пн",
	"Вт",
	"Ср",
	"Чт",
	"Пт",
	"Сб",
	"Вс"
];
const AIRLINES = {
	SU: "Аэрофлот",
	S7: "S7 Airlines",
	U6: "Уральские авиалинии",
	DP: "Победа",
	UT: "ЮТэйр",
	N4: "Nordwind",
	"5N": "Smartavia",
	WZ: "Red Wings",
	TK: "Turkish Airlines",
	PC: "Pegasus",
	LH: "Lufthansa",
	AF: "Air France",
	KL: "KLM",
	BA: "British Airways",
	AY: "Finnair",
	LX: "Swiss",
	OS: "Austrian",
	AZ: "ITA Airways",
	IB: "Iberia",
	VY: "Vueling",
	W6: "Wizz Air",
	FR: "Ryanair",
	U2: "easyJet",
	EK: "Emirates",
	QR: "Qatar Airways",
	FZ: "flydubai",
	EY: "Etihad",
	WY: "Oman Air",
	GF: "Gulf Air",
	SV: "Saudia",
	MS: "EgyptAir",
	ET: "Ethiopian",
	CA: "Air China",
	MU: "China Eastern",
	CZ: "China Southern",
	CX: "Cathay Pacific",
	HX: "Hong Kong Airlines",
	SQ: "Singapore Airlines",
	TR: "Scoot",
	MH: "Malaysia Airlines",
	AK: "AirAsia",
	D7: "AirAsia X",
	TG: "Thai Airways",
	GA: "Garuda",
	KE: "Korean Air",
	OZ: "Asiana",
	JL: "JAL",
	NH: "ANA",
	VN: "Vietnam Airlines",
	VJ: "VietJet",
	AI: "Air India",
	"6E": "IndiGo",
	UL: "SriLankan",
	PG: "Bangkok Airways",
	HY: "Uzbekistan Airways",
	KC: "Air Astana",
	J2: "AZAL",
	PS: "МАУ",
	B2: "Belavia",
	JQ: "Jetstar",
	QF: "Qantas",
	VA: "Virgin Australia",
	NZ: "Air New Zealand",
	BR: "EVA Air",
	CI: "China Airlines",
	PR: "Philippine Airlines",
	"5J": "Cebu Pacific",
	ID: "Batik Air",
	QZ: "AirAsia Indonesia",
	FD: "Thai AirAsia",
	SL: "Thai Lion Air",
	DD: "Nok Air",
	OD: "Batik Malaysia",
	"9C": "Spring Airlines",
	HU: "Hainan Airlines",
	MF: "Xiamen Air",
	"3U": "Sichuan Airlines",
	SC: "Shandong Airlines",
	G9: "Air Arabia",
	XY: "flynas",
	J9: "Jazeera",
	WF: "Widerøe",
	DY: "Norwegian",
	SK: "SAS",
	A3: "Aegean",
	RO: "TAROM",
	JU: "Air Serbia",
	OK: "Czech Airlines",
	LO: "LOT",
	SN: "Brussels Airlines",
	TP: "TAP Portugal",
	EW: "Eurowings",
	HV: "Transavia",
	DE: "Condor"
};
const airlineName = (c) => AIRLINES[c] || (c ? c : "Авиакомпания");
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtShort = (d) => d ? `${d.getDate()} ${MONTHS_S[d.getMonth()]}` : "";
let searchController = null;
async function apiSearch(req,parent) {
 if(parent?.aborted)throw new Error("cancelled");
 if(!parent)searchController?.abort();
	const ctrl = new AbortController();
	if(!parent)searchController = ctrl;
 const cancel=()=>ctrl.abort(); parent?.addEventListener("abort",cancel,{once:true});
	const timer = setTimeout(() => ctrl.abort(), 35e3);
	try {
		const r = await fetch(`${API_BASE}?action=search-routes`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				...req,
				initData: tgInitData()
			}),
			signal: ctrl.signal
		});
		const d = await r.json();
		if (!r.ok || !d.ok) throw Object.assign(new Error(d.error || "Search unavailable"), { status: r.status });
		return { ...d, routes: Array.isArray(d.routes) ? d.routes : [], priceNotice: d.priceNotice || "" };
	} finally {
    parent?.removeEventListener("abort",cancel);
		clearTimeout(timer);
	}
}
function tgInitData() {
	try {
		return window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData || "";
	} catch (e) {
		return "";
	}
}
// Keep the direct request alive while trying the same-origin route on slow networks.
function loadTrips(){
  return new Promise(resolve=>{
    let done=false,started=false,failed=0;
    const finish=result=>{
      if(done)return;
      done=true;
      clearTimeout(deadline);
      clearTimeout(delay);
      resolve(result);
    };
    const receive=result=>{
      if(done)return;
      if(result?.ok||result?.status===401||result?.status===403||result?.error==="invalid initData")
        return finish(result);
      if(++failed===2)return finish(result);
      fallback();
    };
    const fallback=()=>{
      if(done||started)return;
      started=true;
      sharedApi("list-trips",{},9500,true).then(receive,()=>receive(null));
    };
    const deadline=setTimeout(()=>finish({ok:false,error:"timeout"}),12500);
    const delay=setTimeout(fallback,2700);
    sharedApi("list-trips",{},12000).then(receive,()=>receive(null));
  });
}
async function sharedApi(action, payload = {}, timeoutMs = 3e4, relay=false) {
	const initData = tgInitData();
	if (!initData) return {
		ok: false,
		error: "telegram required"
	};
	const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
	const timer = ctrl ? setTimeout(() => ctrl.abort(), Math.max(1e3, timeoutMs || 3e4)) : null;
	try {
		const url=relay&&action==="list-trips"?"/api/list-trips":action==="export-document" && payload.delivery==="telegram" ? "/api/document-delivery" : API_BASE + "?action=" + encodeURIComponent(action);
		const r = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				...payload,
				initData
			}),
			signal: ctrl ? ctrl.signal : undefined
		});
		const d = await r.json().catch(() => ({}));
		if (!r.ok) return {
			...d,
			ok: false,
			error: d?.error || "HTTP " + r.status,
			status: r.status
		};
		return d;
	} catch (e) {
		if (e && (e.name === "AbortError" || String(e.message || e).toLowerCase().includes("abort"))) return {
			ok: false,
			error: "timeout"
		};
		return {
			ok: false,
			error: String(e && e.message || e)
		};
	} finally {
		if (timer) clearTimeout(timer);
	}
}
function aiErrorText(error, fallback = "Помощник сейчас недоступен.", meta = {}) {
	const key = String(error || "").toLowerCase();
	const diagnosticKey = String(meta.code || meta.detail || "").toLowerCase();
	const diagnostic = String(meta.code || "").trim().replace(/[^a-z0-9_.-]/gi, "").slice(0, 32);
	const suffix = diagnostic ? ` Код: ${diagnostic}.` : "";
	if (key === "timeout" || key.includes("etimedout") || diagnosticKey.includes("etimedout") || diagnosticKey.includes("timeout")) return "ИИ не ответил вовремя. Попробуйте ещё раз через несколько секунд.";
	if (key.includes("self_signed_cert_in_chain") || diagnosticKey.includes("self_signed_cert_in_chain")) return "Не удалось проверить сертификат GigaChat. Проверьте GIGACHAT_STRICT_TLS и цепочку CA на сервере.";
	if (key.includes("not configured") || key.includes("not set") || key.includes("missing")) return "ИИ ещё не подключён на сервере. Нужны настройки GigaChat-прокси.";
	if (key.includes("proxy unauthorized") || key.includes("unauthorized")) return "ИИ-прокси отклонил ключ. Проверьте, что GIGACHAT_PROXY_KEY совпадает с PROXY_SHARED_SECRET.";
	if (key.includes("rate limit") || key.includes("too many")) return "Лимит запросов к ИИ исчерпан. Попробуйте позже.";
	if (key.includes("provider") || key.includes("unavailable")) return `Сервис GigaChat временно недоступен. Попробуйте ещё раз позже.${suffix}`;
	return error ? `${fallback} (${String(error).slice(0, 120)})` : fallback;
}
function stripServerFields(trip) {
	if (!trip) return trip;
	const { members, askGroup, creatorId, shareCode, schemaVersion, revision, updatedAt, _viewer, activityLog, travelerStates, settlementPayments, ...core } = trip;
	return core;
}
async function syncTripToServer(trip, baseRevision) {
	if (!trip) return { ok: false };
	const d = await sharedApi("save-trip", {
		trip: stripServerFields(ticketSync(trip)),
		baseRevision: baseRevision == null ? trip.revision || 0 : baseRevision
	});
	if (!d.ok && d.error !== "revision conflict") console.warn("[TripWiseAI] save-trip failed", d.error);
	return d;
}
async function deleteTripOnServer(tripId) {
	if (!tripId) return { ok: false };
	const d = await sharedApi("delete-trip", { tripId });
	if (!d.ok) console.warn("[TripWiseAI] delete-trip failed", d.error);
	return d;
}
const rub = (n) => n == null ? "—" : Math.round(n).toLocaleString("ru-RU") + " ₽";
const hm = (min) => {
	if (!min || min <= 0) return "—";
	const h = Math.floor(min / 60), m = min % 60;
	return `${h}ч${m ? " " + m + "м" : ""}`;
};
const isoOff = (iso) => {
	const m = String(iso || "").match(/([+-]\d{2}):?(\d{2})$/);
	if (!m) return 0;
	const sign = m[1][0] === "-" ? -1 : 1;
	return sign * (parseInt(m[1].slice(1), 10) * 60 + parseInt(m[2], 10));
};
const depOf = (s) => s.departHM || (s.departISO ? String(s.departISO).slice(11, 16) : "—");
const arrOf = (s) => {
	if (s.timingUnverified || (s.transfers || 0) > 0) return "—";
	if (s.arriveHM) return s.arriveHM;
	// The departure offset is not the arrival airport’s timezone.
	return "—";
};
const legDur = (segs) => (segs || []).filter((s) => s.mode !== "ferry").reduce((s, x) => s + (x.durationMin || 0), 0);
const legTimeUnverified = (segs) => (segs || []).some(s => s.timingUnverified || (s.transfers || 0) > 0);
const stopoverText = (stop) => stop.kind === "layover" ? `${hm(stop.waitMin)} ожидания · ${stop.city}` : `${stop.nights} ${plural(stop.nights, "ночь", "ночи", "ночей")} · ${stop.city}`;

const LABELS = {
	recommended: {
		t: "Выбор TripWise",
		c: T.violet,
		icon: "✦"
	},
	cheapest: {
		t: "Дешевле из найденных",
		c: T.green,
		icon: "₽"
	},
	fastest: {
		t: "Быстрее из найденных",
		c: T.cyan,
		icon: "⚡"
	},
	relevant: {
		t: "Хитрый маршрут",
		c: T.cyan,
		icon: "✈"
	},
	stopover: {
		t: "Лучший stopover",
		c: T.violet,
		icon: "🌙"
	}
};
const dayWord = (n) => {
	const a = Math.abs(n) % 100, b = a % 10;
	if (a > 10 && a < 20) return "дней";
	if (b === 1) return "день";
	if (b >= 2 && b <= 4) return "дня";
	return "дней";
};
const PREP = {
	"Куала-Лумпур": "Куала-Лумпуре",
	"Сингапур": "Сингапуре",
	"Стамбул": "Стамбуле",
	"Дубай": "Дубае",
	"Пекин": "Пекине",
	"Бангкок": "Бангкоке",
	"Сеул": "Сеуле",
	"Доха": "Дохе",
	"Гонконг": "Гонконге",
	"Абу-Даби": "Абу-Даби"
};
const prep = (c) => PREP[c] || c;
const stopLabel = (s) => s.kind==="layover" ? `${hm(s.waitMin)} в ${prep(s.city)}` : stopoverText(s);
function storageScope() {
	try {
		const p = new URLSearchParams(tgInitData()), u = JSON.parse(p.get("user") || "null");
		return "tw7_" + encodeURIComponent(API_BASE) + "_" + (u?.id || "local") + "_";
	} catch {
		return "tw7_local_";
	}
}
const store = {
	get(k, d) {
		try {
			const v = localStorage.getItem(storageScope() + k);
			return v != null ? JSON.parse(v) : d;
		} catch {
			return d;
		}
	},
	set(k, v) {
		try {
			localStorage.setItem(storageScope() + k, JSON.stringify(v));
			return true;
		} catch {
			window.dispatchEvent(new Event("tripwise-storage-error"));
			return false;
		}
	},
	remove(k) {
		try {
			localStorage.removeItem(storageScope() + k);
		} catch {}
	}
};
const localDocRecord = (tripId, docId) => (store.get("mydocs", []) || []).filter((x) => String(x.docKey || "") === String(docId || "") && String(x.tripId || "") === String(tripId || "")).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || null;
const plural = (n, one, few, many) => {
	const a = Math.abs(n) % 100, b = a % 10;
	if (a > 10 && a < 20) return many;
	if (b === 1) return one;
	if (b >= 2 && b <= 4) return few;
	return many;
};
function Icon({ d, size = 20, color = T.violet }) {
	return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
}
const I = {
	grid: <><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>,
	check: <path d="M5 13l4 4 10-11" />,
	share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></>,
	doc: <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h4" /></>,
	armchair: <><path d="M6 11V7a3 3 0 013-3h6a3 3 0 013 3v4" /><path d="M4 11a2 2 0 012 2v2h12v-2a2 2 0 114 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4a2 2 0 012-2z" /></>,
	sim: <><rect x="5" y="3" width="14" height="18" rx="2" /><rect x="9" y="12" width="6" height="5" rx="1" /></>,
	car: <><path d="M5 15l1.2-4.5A2 2 0 018.1 9h7.8a2 2 0 011.9 1.5L19 15" /><rect x="3.5" y="15" width="17" height="4" rx="1.2" /><circle cx="7.5" cy="19.5" r="1.2" /><circle cx="16.5" cy="19.5" r="1.2" /></>,
	user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
	pin: <><path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
	cal: <><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M3 10h18M8 2v4M16 2v4" /></>,
	swap: <><path d="M7 4v16M7 4l-3 3M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3" /></>,
	back: <><path d="M15 18l-6-6 6-6" /></>,
	arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
	clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
	moon: <><path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z" /></>,
	heart: <><path d="M12 21s-7-4.5-9.5-9A5 5 0 0112 5a5 5 0 019.5 7c-2.5 4.5-9.5 9-9.5 9z" /></>,
	plane: <><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L11 19v-5.5z" /></>,
	spark: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /></>,
	home: <><path d="M3 11l9-8 9 8M5 10v10h14V10" /></>,
	route: <><circle cx="6" cy="19" r="2" /><circle cx="18" cy="5" r="2" /><path d="M8 19h7a4 4 0 000-8H9a4 4 0 010-8h7" /></>,
	hotel: <><path d="M3 21V5h18v16M3 21h18M7 9h.01M11 9h.01M15 9h.01" /></>,
	chevR: <><path d="M9 6l6 6-6 6" /></>,
	chevL: <><path d="M15 6l-6 6 6 6" /></>,
	close: <><path d="M6 6l12 12M18 6L6 18" /></>,
	bag: <><rect x="5" y="8" width="14" height="12" rx="2" /><path d="M9 8V6a3 3 0 016 0v2" /></>,
	copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" /></>,
	shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /></>,
	search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></>,
	filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>
};
function Porthole({ grad = GRAD.sunset, image, h = 150, label, sub, codeRight, style }) {
	return <div style={{
		position: "relative",
		borderRadius: 18,
		overflow: "hidden",
		height: h,
		background: image ? undefined : grad,
		backgroundImage: image ? `url(${image})` : undefined,
		backgroundSize: "cover",
		backgroundPosition: "center",
		boxShadow: "inset 0 0 40px rgba(0,0,0,.35), inset 0 0 0 3px rgba(255,255,255,.08)",
		...style
	}}>
    <div style={{
		position: "absolute",
		inset: 0,
		background: "radial-gradient(120% 80% at 70% 20%, rgba(255,255,255,.25), transparent 60%)"
	}} />
    <div style={{
		position: "absolute",
		left: 0,
		right: 0,
		bottom: -2,
		height: "60%",
		background: "linear-gradient(transparent, rgba(5,5,20,.9))"
	}} />
    {label && <div style={{
		position: "absolute",
		left: 12,
		bottom: 10
	}}><div style={{
		color: "#fff",
		fontWeight: 700,
		fontSize: 15,
		fontFamily: "Sora,sans-serif"
	}}>{label}</div>{sub && <div style={{
		color: "rgba(255,255,255,.8)",
		fontSize: 12
	}}>{sub}</div>}</div>}
    {codeRight && <div style={{
		position: "absolute",
		right: 10,
		bottom: 10,
		color: "#fff",
		fontWeight: 700,
		fontSize: 12,
		opacity: .9
	}}>{codeRight}</div>}
  </div>;
}
function PageHero({ title, sub, emoji, grad = GRAD.night, bullets }) {
	return <div style={{ margin: "4px 20px 14px" }}>
    <div style={{
		position: "relative",
		borderRadius: 20,
		overflow: "hidden",
		background: grad,
		padding: "18px 16px",
		minHeight: 96,
		display: "flex",
		alignItems: "center",
		gap: 14
	}}>
      <div style={{
		position: "absolute",
		inset: 0,
		background: "radial-gradient(120% 80% at 78% 10%, rgba(255,255,255,.22), transparent 55%)"
	}} />
      <div style={{
		position: "relative",
		flex: 1
	}}>
        <div style={{
		fontFamily: "Sora,sans-serif",
		fontWeight: 800,
		fontSize: 20,
		color: "#fff",
		lineHeight: 1.15
	}}>{title}</div>
        {sub && <div style={{
		fontSize: 12.5,
		color: "rgba(255,255,255,.82)",
		marginTop: 4,
		lineHeight: 1.35
	}}>{sub}</div>}
      </div>
      <div style={{
		position: "relative",
		width: 60,
		height: 60,
		borderRadius: 16,
		background: "rgba(255,255,255,.14)",
		border: "1px solid rgba(255,255,255,.22)",
		display: "grid",
		placeItems: "center",
		fontSize: 30,
		flexShrink: 0
	}}>{emoji}</div>
    </div>
    {bullets && bullets.length > 0 && <div style={{
		display: "flex",
		flexDirection: "column",
		gap: 6,
		marginTop: 10
	}}>
      {bullets.map((b, i) => <div key={i} style={{
		display: "flex",
		alignItems: "center",
		gap: 8
	}}><span style={{
		width: 5,
		height: 5,
		borderRadius: 999,
		background: T.violet,
		flexShrink: 0
	}} /><span style={{
		fontSize: 12,
		color: T.sub
	}}>{b}</span></div>)}
    </div>}
  </div>;
}
function Badge({ label, color = T.violet, icon }) {
	return <span style={{
		display: "inline-flex",
		alignItems: "center",
		gap: 5,
		padding: "5px 10px",
		borderRadius: 999,
		background: color + "22",
		border: `1px solid ${color}55`,
		color,
		fontSize: 12,
		fontWeight: 700,
		whiteSpace: "nowrap"
	}}>{icon && <span style={{ fontSize: 12 }}>{icon}</span>}{label}</span>;
}
function Btn({ disabled=false, children, onClick, grad = GRAD.cta, style }) {
	return <button disabled={disabled} onClick={onClick} className="press" style={{
		border: "none",
		cursor: "pointer",
		color: "#fff",
		fontWeight: 700,
		fontFamily: "Sora,sans-serif",
		fontSize: 15,
		borderRadius: 16,
		padding: "16px 20px",
		width: "100%",
		background: grad,
		boxShadow: "0 10px 30px -8px rgba(124,92,255,.6)",
		...style
	}}>{children}</button>;
}
function UiImage({ src, alt = "", style, fallback = null }) {
	const [failed, setFailed] = useState(false);
	if (failed) return fallback;
	return <img src={src} alt={alt} draggable={false} onError={() => setFailed(true)} style={{
		display: "block",
		userSelect: "none",
		...style
	}} />;
}
function Logo({ home = false }) {
	return <div style={{
		fontFamily: "Sora,sans-serif",
		fontWeight: 800,
		fontSize: 18,
		color: home ? HOME_T.text : T.text,
		letterSpacing: .2
	}}>
    TripWise<span style={{ color: home ? HOME_T.cyan : T.violet }}>AI</span>
  </div>;
}
function KidsPicker({ ages, onChange }) {
	const [adding, setAdding] = useState(false);
	return <div>
    <div style={{
		display: "flex",
		alignItems: "center",
		flexWrap: "wrap",
		gap: 6
	}}>
      <span style={{
		fontSize: 12.5,
		color: T.subd,
		marginRight: 2
	}}>Дети</span>
      {(ages || []).map((a, i) => <span key={i} className="press" onClick={() => onChange(ages.filter((_, k) => k !== i))} style={{
		fontSize: 12,
		fontWeight: 700,
		color: T.violet,
		background: T.violet + "16",
		border: `1px solid ${T.violet}44`,
		borderRadius: 999,
		padding: "4px 9px",
		cursor: "pointer"
	}}>{a} {plural(a, "год", "года", "лет")} ×</span>)}
      <span onClick={() => setAdding(!adding)} className="press" style={{
		fontSize: 12,
		fontWeight: 700,
		color: T.subd,
		border: `1px dashed ${T.line}`,
		borderRadius: 999,
		padding: "4px 10px",
		cursor: "pointer"
	}}>＋ ребёнок</span>
    </div>
    {adding && <div className="carousel" style={{
		display: "flex",
		gap: 6,
		overflowX: "auto",
		marginTop: 8,
		paddingBottom: 2
	}}>
      {Array.from({ length: 18 }, (_, a) => <span key={a} onClick={() => {
		onChange([...ages || [], a]);
		setAdding(false);
	}} className="press" style={{
		flexShrink: 0,
		fontSize: 12.5,
		fontWeight: 700,
		color: T.text,
		background: T.card2,
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: "7px 12px",
		cursor: "pointer"
	}}>{a}</span>)}
    </div>}
  </div>;
}
function Header({ onBack, title, subtitle, onEdit }) {
	if (!title && !subtitle && !onEdit) return null;
	return <div style={{
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		padding: "16px 20px 8px",
		position: "relative",
		minHeight: 30
	}}>
    
    <div style={{ transform: title ? "translateY(-4px)" : "translateY(-7px)" }}>{title ? <div style={{
		textAlign: "center",
		maxWidth: 220
	}}><div style={{
		fontFamily: "Sora,sans-serif",
		fontWeight: 700,
		color: T.text,
		fontSize: 15,
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap"
	}}>{title}</div>{subtitle && <div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 2
	}}>{subtitle}</div>}</div> : null}</div>
    {onEdit && <span onClick={onEdit} className="press" style={{
		position: "absolute",
		right: 20,
		top: 16,
		transform: "translateY(25px)",
		color: T.violet,
		fontSize: 13,
		fontWeight: 700,
		zIndex: 5,
		cursor: "pointer"
	}}>Изменить</span>}
  </div>;
}
function BottomNav({ tab, setTab, bottomStr = "0px" }) {
  const items = [["home","Главная"],["routes","Поездки"],["hotels","Скидки"],["docs","Документы"],["profile","Профиль"]];
	return <div style={{
		position: "fixed",
		bottom: 0,
		left: "50%",
		transform: "translateX(-50%)",
		width: "100%",
		maxWidth: 420,
		zIndex: 40,
		minHeight: 82,
		padding: `8px 7px max(${bottomStr}, 12px)`,
		display: "flex",
		background: "rgba(0,20,41,.97)",
		backdropFilter: "blur(18px)",
		borderTop: `1px solid ${HOME_T.border}`,
		boxShadow: "0 -10px 28px rgba(0,0,0,.18)"
	}}>
    {items.map(([k, label], index) => {
		const active = tab === k;
		return <button aria-current={active?"page":undefined} key={k} onClick={() => {
			trackPage(YM_TAB_PATH[k] || "/" + k, YM_TAB_TITLE[k] || label);
			if (k === "hotels") trackGoal("hotels_opened");
			else if (k === "docs") trackGoal("documents_opened");
			setTab(k);
		}} className="press" style={{
			flex: 1,
			minWidth: 0,
			background: active ? "#ffffff14" : "none",
			borderRadius: 16,
			border: "none",
			cursor: "pointer",
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			justifyContent: "center",
			gap: 4,
			padding: "1px 0 0",
			color: active ? HOME_T.pink : HOME_T.subDim
		}}>
        {k==="hotels"?<span className="tw-nav-art kit-art kit-tag" aria-hidden="true"/>:<img className="tw-nav-art" src={atlasArt("tab-"+index)+"?v=2"} alt=""/>}
        <span style={{fontSize:"clamp(10px,2.95vw,12px)",fontWeight:active?700:500,color:active?"#ffffff":"#c7cfe0"}}>{label}</span>
      </button>;
    })}
  </div>;
}
function Toast({ msg }) {
	if (!msg) return null;
	return <div style={{
		position: "fixed",
		left: "50%",
		bottom: 86,
		transform: "translateX(-50%)",
		zIndex: 100,
		background: "#1c1c40",
		border: `1px solid ${T.line2}`,
		color: T.text,
		fontSize: 13,
		fontWeight: 600,
		padding: "10px 18px",
		borderRadius: 999,
		boxShadow: "0 8px 30px rgba(0,0,0,.5)",
		animation: "fadeUp .25s ease"
	}}>{msg}</div>;
}
let modalSequence = 0;
const modalBackStack = [];
function syncModalBack() {
	if (typeof window === "undefined") return;
	const top = [...modalBackStack].sort((a, b) => b.layer - a.layer || b.id - a.id)[0];
	window.__tripwiseModalBack = top ? () => top.close.current?.() : null;
	const bb = window.Telegram?.WebApp?.BackButton;
	try {
		if (top || window.__tripwiseAppCanBack) bb?.show();
		else bb?.hide();
	} catch {}
}
function useModalBack(onClose, layer, enabled=true, panel=null) {
	const close = useRef(onClose);
	close.current = onClose;
	const id = useRef(null);
	if (id.current === null) id.current = ++modalSequence;
 React.useLayoutEffect(()=>{
  if(panel?.current&&enabled)return lockWindow(panel.current,layer,id.current);
 },[layer,panel,enabled]);
	useEffect(() => {
		if(!enabled)return;
		const entry = {
			id: id.current,
			close,
			layer
		};
		modalBackStack.push(entry);
		syncModalBack();
		const key = (e) => {
			if (e.key === "Escape" && window.__tripwiseModalBack && [...modalBackStack].sort((a, b) => b.layer - a.layer || b.id - a.id)[0] === entry) {
				e.stopImmediatePropagation();
				window.__tripwiseModalBack();
			}
		};
		document.addEventListener("keydown", key);
		return () => {
			const i = modalBackStack.indexOf(entry);
			if (i >= 0) modalBackStack.splice(i, 1);
			document.removeEventListener("keydown", key);
			syncModalBack();
		};
	}, [layer,enabled]);
}
function telegramBack(){
 return !!(tgInitData()&&window.Telegram?.WebApp?.BackButton?.show);
}
function Overlay({ variant="", journey=true, full=false, children, onClose, zIndex = 90, centered = false }) {
	const panel=useRef(null);
 useModalBack(onClose, zIndex,true,panel);
 return <div ref={panel} role="dialog" aria-modal="true" data-tripwise-modal className={"tw-layer "+(centered?"centered ":"")+variant} style={{
		position: "fixed",
		inset: 0,
		zIndex,
		display: "flex",
		flexDirection: "column",
		justifyContent: centered ? "center" : "flex-end",
		padding: centered ? "max(env(safe-area-inset-top),16px) 16px max(env(safe-area-inset-bottom),16px)" : 0
	}}>
    <div onClick={onClose} style={{
		position: "absolute",
		inset: 0,
		background: "rgba(0,0,0,.66)",
		backdropFilter: "blur(4px)",
		animation: "fade .2s ease"
	}} />
    <div className={"tw-window"+(journey?" jr-sheet":"")+(full?" jr-full":"")} style={{
		position: "relative",
		background: T.bg2,
		borderRadius: centered ? 24 : "24px 24px 0 0",
		border: `1px solid ${T.line}`,
		paddingTop: 16,
		paddingLeft: 20,
		paddingRight: 20,
		paddingBottom: centered ? 18 : "calc(24px + env(safe-area-inset-bottom))",
		width: "100%",
		maxWidth: 420,
		minWidth: 0,
		maxHeight: centered ? "calc(100dvh - max(env(safe-area-inset-top),16px) - max(env(safe-area-inset-bottom),16px) - 24px)" : "calc(100dvh - max(env(safe-area-inset-top),12px) - 8px)",
		overflowY: "auto",
		overflowX: "hidden",
		overscrollBehavior: "contain",
		overscrollBehaviorX: "none",
		margin: "0 auto",
		animation: centered ? "fadeUp .22s ease" : "slideUp .28s cubic-bezier(.2,.8,.2,1)"
	}}>
      {!centered && <div style={{
		width: 40,
		height: 4,
		borderRadius: 2,
		background: T.line2,
		margin: "0 auto 14px"
	}} />}{children}
    </div>
  </div>;
}
function SheetHead({ art, title, onClose }) {
	return <div className="tw-window-title">
  {art&&<img src={planArt(art)} alt="" className="jr-head-art"/>}
  <span>{title}</span>
  {!telegramBack()&&<button type="button" onClick={onClose} aria-label="Закрыть"><Icon d={I.close} size={20} color="#c3e3fa"/></button>}
 </div>;
}
function FullScreenOverlay({ variant="", children, onClose, journey=false }) {
	const panel=useRef(null);
 useModalBack(onClose, 72,true,panel);
 return <div ref={panel} role="dialog" aria-modal="true" data-tripwise-modal className={"tw-page "+variant} style={{
		position: "fixed",
		inset: 0,
		zIndex: 72,
		width: "100%",
		maxWidth: 420,
		background: journey?"#001831":`radial-gradient(110% 58% at 82% 0%,#0d1830 0%,${T.bg} 52%,#010610 100%)`,
		margin: "0 auto",
		overflowY: "auto",
		overflowX: "hidden",
		overscrollBehavior: "contain",
		overscrollBehaviorX: "none",
		padding: journey?"calc(var(--journey-safe,52px) + 10px) 16px calc(28px + env(safe-area-inset-bottom,0px))":"calc(env(safe-area-inset-top,0px) + 16px) 16px calc(28px + env(safe-area-inset-bottom,0px))",
		animation: "slideIn .18s ease-out"
	}}>
    {children}
  </div>;
}
function ScreenHero({ title, sub, image, eyebrow, action, onAction }) {
	return <div style={{
		margin: "0 16px 14px",
		minHeight: 118,
		borderRadius: 22,
		overflow: "hidden",
		position: "relative",
		background: `linear-gradient(135deg,${HOME_T.surface2},${HOME_T.surface})`,
		border: `1px solid ${HOME_T.borderStrong}`,
		padding: "18px 16px",
		display: "flex",
		alignItems: "center",
		gap: 10
	}}>
    <div style={{
		flex: 1,
		minWidth: 0,
		position: "relative",
		zIndex: 2
	}}>
      {eyebrow && <div style={{
		color: HOME_T.cyan,
		fontSize: 12,
		fontWeight: 800,
		letterSpacing: .45,
		textTransform: "uppercase",
		marginBottom: 6
	}}>{eyebrow}</div>}
      <div style={{
		fontFamily: "Sora,sans-serif",
		fontWeight: 800,
		fontSize: 22,
		color: HOME_T.text,
		lineHeight: 1.08
	}}>{title}</div>
      {sub && <div style={{
		color: HOME_T.sub,
		fontSize: 12,
		lineHeight: 1.38,
		marginTop: 7,
		maxWidth: 230
	}}>{sub}</div>}
      {action && <div onClick={onAction} className="press" style={{
		display: "inline-flex",
		marginTop: 10,
		padding: "7px 11px",
		borderRadius: 999,
		border: `1px solid ${HOME_T.borderStrong}`,
		background: "rgba(255,255,255,.04)",
		color: HOME_T.text,
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>{action}</div>}
    </div>
    {image && <UiImage src={image} alt="" style={{
		width: 105,
		height: 100,
		objectFit: "contain",
		flexShrink: 0,
		opacity: .96
	}} />}
  </div>;
}
function EmptyState({ image, icon = "✦", title, sub, action, onAction, compact = false }) {
	return <div style={{
		textAlign: "center",
		padding: compact ? "18px 12px" : "34px 18px",
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 18
	}}>
    {image ? <img alt="" loading="lazy" src={image} style={{width:"100%",aspectRatio:"4 / 1",objectFit:"cover",borderRadius:12,marginBottom:10}} /> : <div style={{
		width: 42,
		height: 42,
		borderRadius: 14,
		margin: "0 auto 10px",
		background: `linear-gradient(135deg,${T.card2},rgba(147,100,245,.22))`,
		border: `1px solid ${T.line}`,
		display: "grid",
		placeItems: "center",
		fontSize: 18
	}}>{icon}</div>}
    <div style={{
		fontFamily: "Sora,sans-serif",
		fontSize: 14,
		fontWeight: 800,
		color: T.text
	}}>{title}</div>
    {sub && <div style={{
		fontSize: 12,
		lineHeight: 1.45,
		color: T.subd,
		margin: "6px auto 0",
		maxWidth: 280
	}}>{sub}</div>}
    {action && <div onClick={onAction} className="press" style={{
		display: "inline-block",
		marginTop: 12,
		color: T.cyan,
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>{action} →</div>}
  </div>;
}
function ErrorState({ title = "Что-то пошло не так", sub = "Попробуйте ещё раз.", onRetry }) {
	return <EmptyState icon="!" title={title} sub={sub} action={onRetry ? "Повторить" : null} onAction={onRetry} />;
}
function ConfirmSheet({ title, text, danger = false, confirmLabel = "Подтвердить", onConfirm, onClose }) {
	return <Overlay onClose={onClose}><SheetHead title={title} onClose={onClose} />
    <div style={{
		fontSize: 12.5,
		color: T.sub,
		lineHeight: 1.5,
		marginBottom: 14
	}}>{text}</div>
    <div style={{
		display: "flex",
		gap: 9
	}}><div onClick={onClose} className="press" style={{
		flex: 1,
		textAlign: "center",
		border: `1px solid ${T.line}`,
		background: T.card,
		borderRadius: 13,
		padding: 12,
		color: T.text,
		fontSize: 12.5,
		fontWeight: 800,
		cursor: "pointer"
	}}>Отмена</div><div onClick={onConfirm} className="press" style={{
		flex: 1.25,
		textAlign: "center",
		border: `1px solid ${danger ? "#ff6db055" : T.violet + "55"}`,
		background: danger ? "#ff6db018" : GRAD.cta,
		borderRadius: 13,
		padding: 12,
		color: danger ? "#ff7ba9" : "#fff",
		fontSize: 12.5,
		fontWeight: 800,
		cursor: "pointer"
	}}>{confirmLabel}</div></div>
  </Overlay>;
}
function ActionToast({ data }) {
	if (!data) return null;
	return <div style={{
		position: "fixed",
		left: "50%",
		bottom: 94,
		transform: "translateX(-50%)",
		zIndex: 120,
		width: "calc(100% - 32px)",
		maxWidth: 388,
		background: "#081728",
		border: `1px solid ${T.line2}`,
		boxShadow: "0 14px 40px rgba(0,0,0,.45)",
		borderRadius: 15,
		padding: "11px 12px",
		display: "flex",
		alignItems: "center",
		gap: 10,
		animation: "fadeUp .2s ease"
	}}><span style={{
		flex: 1,
		color: T.text,
		fontSize: 12.5,
		fontWeight: 700
	}}>{data.text}</span>{data.action && <span onClick={data.onAction} className="press" style={{
		color: T.cyan,
		fontSize: 12,
		fontWeight: 900,
		cursor: "pointer"
	}}>{data.action}</span>}</div>;
}
const addIsoDays = (v, n) => {
	if (!v) return "";
	const d = new Date(v + "T12:00:00");
	d.setDate(d.getDate() + n);
	return localDay(d);
};
function AirportPicker({ title, onPick, onClose }) {
	const [q, setQ] = useState("");
	const list = filterAirports(q).slice(0, 60);
	return <Overlay journey variant="tw-airport" zIndex={110} onClose={onClose}>
    <SheetHead art="tickets" title={title} onClose={onClose} />
    <div className="tw-city-search" style={{
		display: "flex",
		alignItems: "center",
		gap: 8,
		background: T.card,
		border: `1px solid ${T.line2}`,
		borderRadius: 12,
		padding: "10px 14px",
		marginBottom: 12
	}}>
      <Icon d={I.search} size={18} color={T.subd} />
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Город, страна или код" style={{
		flex: 1,
		background: "none",
		border: "none",
		outline: "none",
		color: T.text,
		fontSize: 15,
		fontFamily: "Manrope,sans-serif"
	}} />
    </div>
    <div style={{
		maxHeight: 320,
		overflowY: "auto"
	}}>
      {list.map((a) => <button type="button" key={a.code} onClick={() => onPick(a)} className="press" style={{
		display: "flex",
		alignItems: "center",
		gap: 12,
		padding: "12px 4px",
		borderBottom: `1px solid ${T.line}`,
		cursor: "pointer"
	}}>
        <span style={{ fontSize: 22 }}>{a.flag}</span>
        <div style={{ flex: 1 }}><div style={{
		fontSize: 14.5,
		color: T.text,
		fontWeight: 600
	}}>{a.city} {a.destId && <span style={{
		fontSize: 12,
		color: T.violet
	}}>✦ умный поиск</span>}</div><div style={{
		fontSize: 12,
		color: T.subd
	}}>{a.country}</div></div>
        <span style={{
		fontSize: 12,
		color: T.subd,
		fontWeight: 700
	}}>{a.code}</span>
      </button>)}
      {!list.length && <div style={{
		color: T.subd,
		fontSize: 13,
		padding: 20,
		textAlign: "center"
	}}>Ничего не найдено</div>}
    </div>
  </Overlay>;
}
function Calendar({ initial, onClose, onApply }) {
	const [round, setRound] = useState(initial.round);
	const [dep, setDep] = useState(initial.dep);
	const [ret, setRet] = useState(initial.ret);
	const [view, setView] = useState(new Date(initial.dep || Date.now()));
	const y = view.getFullYear(), m = view.getMonth();
	const startWd = (new Date(y, m, 1).getDay() + 6) % 7;
	const days = new Date(y, m + 1, 0).getDate();
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const pick = (d) => {
		if (!round) {
			setDep(d);
			return;
		}
		if (!dep || dep && ret || d < dep) {
			setDep(d);
			setRet(null);
		} else if (d > dep) setRet(d);
		else setDep(d);
	};
	const inRange = (d) => round && dep && ret && d > dep && d < ret;
	const same = (a, b) => a && b && a.getTime() === b.getTime();
	const cells = [];
	for (let i = 0; i < startWd; i++) cells.push(null);
	for (let dn = 1; dn <= days; dn++) cells.push(new Date(y, m, dn));
	return <Overlay variant="tw-calendar" journey zIndex={112} onClose={onClose}>
    <SheetHead art="calendar" title="Когда летим?" onClose={onClose} />
    <div style={{
		display: "flex",
		background: T.card,
		borderRadius: 12,
		padding: 4,
		marginBottom: 16
	}}>
      {[["Туда и обратно", true], ["В одну сторону", false]].map(([t, r]) => <button key={t} onClick={() => {
		setRound(r);
		if (!r) setRet(null);
	}} style={{
		flex: 1,
		border: "none",
		cursor: "pointer",
		borderRadius: 9,
		padding: 10,
		fontWeight: 700,
		fontSize: 13,
		background: round === r ? "#28587d" : "transparent",
		color: round === r ? "#fff" : T.sub
	}}>{t}</button>)}
    </div>
    <div style={{
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 10
	}}>
      <div onClick={() => setView(new Date(y, m - 1, 1))} className="press" style={{
		cursor: "pointer",
		padding: 6
	}}><Icon d={I.chevL} size={18} color={T.sub} /></div>
      <span style={{
		fontFamily: "Sora,sans-serif",
		fontWeight: 700,
		color: T.text,
		fontSize: 15
	}}>{MON_NOM[m]} {y}</span>
      <div onClick={() => setView(new Date(y, m + 1, 1))} className="press" style={{
		cursor: "pointer",
		padding: 6
	}}><Icon d={I.chevR} size={18} color={T.sub} /></div>
    </div>
    <div style={{
		display: "grid",
		gridTemplateColumns: "repeat(7,1fr)",
		gap: 2,
		marginBottom: 4
	}}>{WD.map((w) => <div key={w} style={{
		textAlign: "center",
		fontSize: 12,
		color: T.subd,
		padding: "4px 0"
	}}>{w}</div>)}</div>
    <div style={{
		display: "grid",
		gridTemplateColumns: "repeat(7,1fr)",
		gap: 2
	}}>
      {Array.from({length:42},(_,i)=>cells[i]).map((d, i) => {
		if (!d) return <div key={i} aria-hidden="true" style={{minHeight:38}}/>;
		const dis = d < today;
		const sel = same(d, dep) || same(d, ret);
		const rng = inRange(d);
		return <div key={i} className="tw-day-cell" onClick={() => !dis && pick(d)} style={{
			textAlign: "center",
			padding: "9px 0",
			borderRadius: 9,
			fontSize: 13.5,
			cursor: dis ? "default" : "pointer",
			color: dis ? T.subd + "66" : sel ? "#002846" : T.text,
			fontWeight: sel ? 800 : 500,
			background: sel ? "#88f1d6" : rng ? "#205276" : "transparent"
		}}>{d.getDate()}</div>;
	})}
    </div>
    <div style={{ marginTop: 16 }}><Btn disabled={!dep||(round&&!ret)} onClick={() => dep && (!round || ret) && onApply({
		round,
		dep,
		ret: round ? ret : null
	})} style={{ opacity: dep && (!round || ret) ? 1 : .5 }}>{dep ? round ? ret ? `${fmtShort(dep)} — ${fmtShort(ret)}` : "Выберите дату возврата" : fmtShort(dep) : "Выберите дату"}</Btn></div>
  </Overlay>;
}
function DateRangePicker({ journey=false, title = "Выберите даты", from = "", to = "", minDate = "", allowSameDay = false, onApply, onClose }) {
	const parse = (v) => v ? new Date(v + "T12:00:00") : null;
	const [start, setStart] = useState(parse(from));
	const [end, setEnd] = useState(parse(to));
	const [view, setView] = useState(parse(from) || new Date());
	const y = view.getFullYear(), m = view.getMonth();
	const startWd = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
	const min = minDate ? new Date(minDate + "T00:00:00") : (() => {
		const d = new Date();
		d.setHours(0, 0, 0, 0);
		return d;
	})();
	const same = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
	const between = (d) => start && end && d > start && d < end;
	const pick = (d) => {
		if (d < min) return;
		if (!start || end || d < start) {
			setStart(d);
			setEnd(null);
		} else if (same(d, start)) {
			if (allowSameDay) setEnd(d);
			else {
				setStart(d);
				setEnd(null);
			}
		} else setEnd(d);
	};
	const cells = [];
	for (let i = 0; i < startWd; i++) cells.push(null);
	for (let n = 1; n <= days; n++) cells.push(new Date(y, m, n));
	return <Overlay variant="tw-calendar" journey zIndex={112} onClose={onClose}><SheetHead art="calendar" title={title} onClose={onClose} />
    <div style={{
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 10
	}}><div onClick={() => setView(new Date(y, m - 1, 1))} className="press" style={{
		padding: 6,
		cursor: "pointer"
	}}><Icon d={I.chevL} size={18} color={T.sub} /></div><div style={{
		fontFamily: "Sora,sans-serif",
		fontSize: 15,
		fontWeight: 800,
		color: T.text
	}}>{MON_NOM[m]} {y}</div><div onClick={() => setView(new Date(y, m + 1, 1))} className="press" style={{
		padding: 6,
		cursor: "pointer"
	}}><Icon d={I.chevR} size={18} color={T.sub} /></div></div>
    <div style={{
		display: "grid",
		gridTemplateColumns: "repeat(7,1fr)",
		gap: 2
	}}>{WD.map((w) => <div key={w} style={{
		textAlign: "center",
		fontSize: 12,
		color: T.subd,
		padding: "4px 0"
	}}>{w}</div>)}{Array.from({length:42},(_,i)=>cells[i]).map((d, i) => {
		if (!d) return <div key={i} aria-hidden="true" style={{minHeight:38}}/>;
		const disabled = d < min, sel = same(d, start) || same(d, end), rng = between(d);
		return <div key={i} className="tw-day-cell" onClick={() => !disabled && pick(d)} style={{
			textAlign: "center",
			padding: "9px 0",
			borderRadius: 9,
			fontSize: 13.5,
			cursor: disabled ? "default" : "pointer",
			color: disabled ? T.subd + "55" : sel ? "#002846" : T.text,
			fontWeight: sel ? 800 : 500,
			background: sel ? "#88f1d6" : rng ? "#205276" : "transparent"
		}}>{d.getDate()}</div>;
	})}</div>
    <div style={{
		marginTop: 14,
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 11px",
		fontSize: 12,
		color: start ? T.text : T.subd
	}}>{start ? `${fmtShort(start)}${end ? ` — ${fmtShort(end)}` : " · выберите дату окончания"}` : "Выберите дату начала и окончания"}</div>
    <div style={{ marginTop: 12 }}><Btn disabled={!start||!end} onClick={() => start && end && onApply && onApply(iso(start), iso(end))} style={{ opacity: start && end ? 1 : .45,...(journey?{color:"#001d37",background:"#f5eddc",boxShadow:"none"}:{}) }}>Применить даты</Btn></div>
  </Overlay>;
}
function DateRangeField({ journey=true, from = "", to = "", title = "Даты", placeholder = "Выберите период", minDate = "", allowSameDay = false, onChange, style }) {
	const [open, setOpen] = useState(false);
	const label = from && to ? from === to ? ddmm(from) : `${ddmm(from)} — ${ddmm(to)}` : placeholder;
	return <><div onClick={() => setOpen(true)} className="press" style={{
		display: "flex",
		alignItems: "center",
		gap: 9,
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 11px",
		color: from && to ? T.text : T.subd,
		fontSize: 13,
		cursor: "pointer",
		...style || {}
	}}>{journey?<img src={journeyArt("calendar")} width="27" alt=""/>:<span style={{ fontSize: 15 }}>📅</span>}<span style={{ flex: 1 }}>{label}</span><Icon d={I.chevR} size={14} color={T.subd} /></div>{open && <DateRangePicker journey={journey} title={title} from={from} to={to} minDate={minDate} allowSameDay={allowSameDay} onClose={() => setOpen(false)} onApply={(a, b) => {
		onChange && onChange(a, b);
		setOpen(false);
	}} />}</>;
}
function Stepper({ v, set }) {
	return <div onClick={(e) => e.stopPropagation()} style={{
		display: "flex",
		alignItems: "center",
		gap: 10
	}}>
    <div onClick={() => set(Math.max(1, v - 1))} className="press" style={{
		width: 26,
		height: 26,
		borderRadius: 8,
		background: T.card2,
		display: "grid",
		placeItems: "center",
		cursor: "pointer",
		color: T.sub
	}}>−</div>
    <span style={{
		fontWeight: 700,
		color: T.text,
		minWidth: 12,
		textAlign: "center"
	}}>{v}</span>
    <div onClick={() => set(Math.min(9, v + 1))} className="press" style={{
		width: 26,
		height: 26,
		borderRadius: 8,
		background: T.card2,
		display: "grid",
		placeItems: "center",
		cursor: "pointer",
		color: T.violet
	}}>+</div>
  </div>;
}
function SearchSheet({ pending, form, setForm, onClose, onSubmit, setToast }) {
	const [picker, setPicker] = useState(null);
	const [cal, setCal] = useState(false);
	const datesLabel = form.dep ? form.round && form.ret ? `${fmtShort(form.dep)} — ${fmtShort(form.ret)}` : fmtShort(form.dep) : "Выберите даты";
	const rows = [
		[
			"Откуда",
			form.origin ? form.origin.city : "Выберите аэропорт",
			I.pin,
			() => setPicker("origin"),
			true
		],
		[
			"Куда",
			form.dest ? `${form.dest.city}, ${form.dest.country}` : "Выберите направление",
			I.pin,
			() => setPicker("dest")
		],
		[
			"Когда",
			datesLabel,
			I.cal,
			() => setCal(true),
			false,
			form.round ? "Туда и обратно" : "В одну сторону"
		],
		[
			"Пассажиры и класс",
			`${form.adults} взр.${(form.children || []).length ? ` · ${form.children.length} дет.` : ""}, Эконом`,
			I.user,
			null
		]
	];
	const valid = form.origin && form.dest && cityCode(form.origin.code)!==cityCode(form.dest.code) && form.dep && (!form.round || form.ret);
	return <>
    <Overlay journey onClose={onClose}>
      <SheetHead art="tickets" title="Куда летим?" onClose={onClose} />
      <div className="fl-search">
      <div style={{
		display: "flex",
		flexDirection: "column",
		gap: 10
	}}>
        {rows.map(([label, val, ic, fn, swap, tag]) => <div key={label} onClick={fn || undefined} className={fn ? "press" : ""} style={{
		display: "flex",
		alignItems: "center",
		gap: 12,
		background: "#143958ac",
		border: `1px solid ${T.line}`,
		borderRadius: 17,
		padding: "12px 14px",
		cursor: fn ? "pointer" : "default"
	}}>
          <div style={{
		width: 34,
		height: 34,
		borderRadius: 10,
		background: "#1e5274",
		display: "grid",
		placeItems: "center"
	}}><Icon d={ic} size={17} color="#fff" /></div>
          <div style={{ flex: 1 }}><div style={{
		fontSize: 12,
		color: T.subd
	}}>{label}</div><div style={{
		fontSize: 15,
		color: T.text,
		fontWeight: 600
	}}>{val}</div></div>
          {tag && <span style={{
		fontSize: 12,
		color: T.sub
	}}>{tag}</span>}
          {label === "Откуда" ? <div onClick={(e) => {
		e.stopPropagation();
		setForm({
			...form,
            via:null,returnVia:null,
			origin: form.dest,
			dest: form.origin
		});
	}} style={{ cursor: "pointer" }}><Icon d={I.swap} size={18} color={T.sub} /></div> : label === "Пассажиры и класс" ? <Stepper v={form.adults} set={(n) => setForm({
		...form,
		adults: n
	})} /> : <Icon d={I.chevR} size={18} color={T.subd} />}
        </div>)}
      </div>
      <div className="fl-kids"><KidsPicker ages={form.children || []} onChange={(a) => setForm({
		...form,
		children: a
	})} /></div>
      <FlightOptions form={form} setForm={setForm}/>
      {pending||<button className="fl-primary" disabled={!valid} aria-disabled={!valid} onClick={()=>valid?onSubmit():setToast("Укажите города и даты")}>Найти билеты</button>}
      {!pending&&<SearchExample/>}
      </div>
    </Overlay>
    {picker && <AirportPicker title={picker === "origin" ? "Откуда" : "Куда"} onClose={() => setPicker(null)} onPick={(a) => {
		setForm({
			...form,
            returnVia:null,via:picker==="dest" || a.code===form.via?.code ? null : form.via,
			[picker]: a
		});
		setPicker(null);
	}} />}
    {cal && <Calendar initial={{
		round: form.round,
		dep: form.dep,
		ret: form.ret
	}} onClose={() => setCal(false)} onApply={(v) => {
		setForm({
			...form,
			...v
		});
		setCal(false);
	}} />}
  </>;
}

const ideas = [
  ["Бали","Сингапур","SIN","bali"],
  ["Токио","Сеул","ICN","tokyo"],
  ["Мальдивы","Дубай","DXB","maldives"],
  ["Пхукет","Куала-Лумпур","KUL","phuket"]
];

const art = name => "/graphics/home/"+name+".webp";
const goals = [["price","Дешевле"],["time","Быстрее"],["country","Ещё одна страна"]];
function SearchGoals({value,onChange}) {
  return <div className="tw-goals" role="group" aria-label="Цель поиска">
    {goals.map(([key,label])=><button type="button" key={key} aria-pressed={key===value}
      onClick={()=>onChange(value===key?"best":key)}>{label}</button>)}
  </div>;
}

const atlasArt = name => name==="phuket"?journeyArt("phuket-isle"):name==="bangkok"?journeyArt("bangkok-isle"):"/graphics/atlas/"+name+".webp";
function HomeTrip({trip,phase,onOpenTrip,today=tripClock(trip).today}) {
  const {title,detail}=homePlace(trip,AIRPORTS,MONTHS_S);
  const cover=coverKey(trip);
  const nights=calendarGap(trip.df,trip.dt);
  const days=calendarGap(today,trip.df);
  const flight=days>0 && tripTimeline(trip).some(e=>e.type==="flight" && e.date===trip.df && e.raw?.direction!=="return");
  const countdown=days>0 ? (flight?"До вылета ":"До поездки ")+days+" "+plural(days,"день","дня","дней") : "";
  const active=phase.key==="in_trip";
  const clock=active && tripTodayState(trip);
  const event=active && nextEvent(clock);
  const pct=!active && tripProgress(trip).pct;
  const step=!active && nextAction(trip);
  const dates=[...new Set([trip.df,trip.dt])].map(parseDay).filter(Boolean).map(d=>fmtShort(d)).join(" — ");
  const section=active?"timeline":({prep:"extras",services:"extras"})[step?.block] || step?.block;
  const day=event && (event.date===clock.today?"Сегодня":fmtShort(parseDay(event.date)));
  const caption=active
    ? (event?[day,event.time].filter(Boolean).join(" · "):"В путешествии")
    : (!step?.block || step.tone===T.green?"Подготовка":"Следующий шаг");
  const action=active ? event?.title || "Открыть план поездки" : step?.title || "Открыть план";
  return <section className="tw-trip" aria-label="Моя поездка">
    <button className="tw-overview" onClick={()=>onOpenTrip(trip.id)}>
      <span className="tw-copy">
        <span className="tw-place"><strong>{title}</strong>{detail && <span>{detail}</span>}</span>
        <small>{dates || phase.label}{nights>0 && <span className="tw-nights"> · {nights} {plural(nights,"ночь","ночи","ночей")}</span>}</small>
        {active ? <small>{phase.label}</small> : <>
          {countdown && <small>{countdown}</small>}
          <span className="tw-readiness"><span>Подготовка</span><b>{pct}%</b></span>
          <span className="tw-progress"><i style={{width:pct+"%"}}/></span>
        </>}
      </span>
      <img alt="" src={cover==="journey"?art("plan"):atlasArt(cover)}/>
    </button>
    <button className="tw-next" onClick={()=>onOpenTrip(trip.id,section)}>
      <span className="tw-copy"><small>{caption}</small>{action}</span>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7"/></svg>
    </button>
  </section>;
}

function Home({pending,onSearch,onPickDest,goTab,openServices,trips,onNewTrip,onOpenTrip,recent,saved,origin}) {
  const [all,setAll]=useState(false);
  const [,refresh]=useState(0);
  useEffect(()=>{
    const timer=setInterval(()=>refresh(n=>n+1),60000);
    return ()=>clearInterval(timer);
  },[]);
  const current=trips.map(trip=>{
    const today=tripClock(trip).today;
    return {trip,today,phase:tripPhase(trip,today)};
  })
    .filter(x=>!["completed","cancelled"].includes(x.phase.key))
    .sort((a,b)=>Number(b.phase.key==="in_trip")-Number(a.phase.key==="in_trip") ||
      (a.trip.df||"9999").localeCompare(b.trip.df||"9999"))[0];
  const last=recent.find(x=>x.form?.origin && x.form.dest && x.form.dep>=localDay() && parseDay(x.form.dep));
  const interests=[...recent.map(x=>x.form?.dest?.code),...saved.map(x=>x.search?.dc||x.query?.destCode),current?.trip.dc].filter(Boolean);
  const rank=id=>interests.indexOf(byDest(id).code);
  const choices=ideas.filter(([, ,code,id])=>![code,byDest(id).code].includes(origin?.code))
    .sort((a,b)=>(rank(a[3])<0?Infinity:rank(a[3]))-(rank(b[3])<0?Infinity:rank(b[3])));
  const active=current?.phase.key==="in_trip";
  const repeat=last && <button className="tw-recent" onClick={()=>onSearch(last.form.goal,last.form)}>
      <span className="tw-copy"><small>Повторить поиск · {last.dates}</small><strong>{last.name}</strong>
      {last.fare>0 && Date.now()-last.at<86400000 && <small>В прошлом поиске от {rub(last.fare)}</small>}</span>→
    </button>;
  return <main className="tw-home">
    <header>
      <div><h1>{active?<>Вы в<br/><span>путешествии</span></>:<>Куда<br/><span>отправимся?</span></>}</h1>
      <p>{active?"Ваш маршрут и ближайшие события": "Превратим пересадку в путешествие."}</p></div>

    </header>
    <button className="tw-search" onClick={()=>onSearch("best")}>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M21 3c-1-1-2.7-.6-4  .7l-4.4 4.4L4 6 2.4 7.6l7 4-4.2 4.6-3-.3L1 17l4 2 2 4 1.2-1.2-.3-3 4.6-4.2 4 7L18 20l-2.1-8.6L20.3 7C21.6 5.7 22 4 21 3Z"/>
      </svg><span>Найти авиабилеты</span>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg>
    </button>
    {pending}
    {!pending&&<>
    {current && <HomeTrip {...current} onOpenTrip={onOpenTrip}/>}
    {!current && repeat}
    </>}
    <section aria-label="Помощь в поездке" className="tw-tools">
      {[
        ["wallet","Документы","Визы и анкеты с ИИ",()=>goTab("docs")],
        ["hotel","Отели","Скидки на жильё",()=>goTab("hotels")],
        ["seat","Сервисы",<>eSIM, страховки<br/>и лаунжи</>,openServices]
      ].map(([id,label,sub,action])=><button key={id} onClick={action}>
        <img alt="" src={atlasArt(id)}/><span><strong>{label}</strong><small>{sub}</small></span>
      </button>)}
    </section>
    <div className="tw-inspiration">
    <div className="tw-heading"><h2>Две страны за одну поездку</h2>
      <button aria-expanded={all} aria-controls="tw-ideas" onClick={()=>setAll(!all)}>{all?"Свернуть":"Все"}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d={all?"m3 10 5-5 5 5":"m6 3 5 5-5 5"}/></svg></button>
    </div>
    <section id="tw-ideas" aria-label="Идеи маршрутов">
      {choices.slice(0,all?choices.length:2).map(([city,hub,code,id])=><button key={id} aria-label={city+" + "+hub+" · Подобрать даты"} onClick={()=>onPickDest(id,{code,hub})}>
        <img alt="" src={art(id)}/><span><strong>{city}</strong><small>+ {hub}</small></span>
      </button>)}
    </section>
    </div>
    {!pending&&<>
    {current && repeat}
    <button className="tw-plan" onClick={onNewTrip}>
      <img alt="" src={art(current?"routes":"plan")}/>
      <span className="tw-copy"><strong>{current?"Создать поездку":"Спланировать поездку"}</strong>
      <small>Билеты, жильё и документы в одном плане</small></span>→
    </button>
    </>}
  </main>;
}
function Skeleton() {
	return <div style={{
		height: 150,
		borderRadius: 18,
		background: `linear-gradient(90deg,${T.card},${T.card2},${T.card})`,
		border: `1px solid ${T.line}`,
		backgroundSize: "200% 100%",
		animation: "sh 1.3s infinite"
	}} />;
}
const flightLabel=day=>fmtShort(parseDay(day?.slice(0,10)));
const moneyLabel=q=>q.children?.length?"только за взрослых":q.adults>1?"за "+q.adults+" взрослых":"за человека";
const legsOf=(r,back)=>r[back?"return":"outbound"]?.segments||r.segments?.filter(s=>(s.direction==="return")===back)||[];
const stopsOf=r=>[r.outbound?.stopover||(!r.roundTrip&&r.stopover),r.return?.stopover].filter(Boolean);
const flightHubName=h=>cities[h]?.[0]||AIRPORTS.find(a=>a.code===h)?.city||h;
function FlightArt({code}){
 const east=['PEK','PVG','CAN','CTU','SZX','XIY','KUL','SIN','TAS'];
 const west=['ICN','KIX','HAN','CMB','MNL','DEL','DOH','AUH','MCT'];
 const c=({SGN:'HAN',CXR:'HAN',OSA:'KIX',SEL:'ICN',BJS:'PEK',SHA:'PVG'})[code]||code;
 const i=[...east,...west].indexOf(c);
 if(i>=0)return <span className="fl-art" aria-hidden="true" style={{backgroundImage:'url('+atlasArt(i<9?'east':'west')+')',backgroundPosition:(i%3)*50+'% '+(Math.floor(i/3)%3)*50+'%'}}/>;

 const key=coverKey({dc:c});
 return <img className="fl-art" alt="" src={c==="HKG"?journeyArt("hongkong"):key==="journey"?journeyArt("mountain"):atlasArt(key)}/>;
}
function FlightOptions({form,setForm}){
 const hubs=pilot({...form,noSplit:false});
 const [open,toggle]=useState(!!form.via||!!form.returnVia||!!form.sameHub);
 const set=data=>setForm({...form,...data});
 if(!hubs.length)return <p className="fl-note">Для этого направления ищем обычные авиабилеты.</p>;
 const groups=[...new Set(Object.values(cities).map(c=>c[1]))];
 return <section className="fl-extra fl-options">
  <button className="fl-between" aria-expanded={open} onClick={()=>toggle(!open)}><span>Пожелания к пересадке<small>{form.noSplit?"Только авиабилеты":form.via||form.round&&(form.returnVia||form.sameHub)?[form.via?.hub,form.round&&(form.sameHub?"Тот же город":form.returnVia&&"Обратно через "+form.returnVia.hub)].filter(Boolean).join(" · "):"Любой город · "+(({short:"6–12 часов",day:"12–24 часа",long:"1–3 суток"})[form.stay]||"до 3 суток")}</small></span>{open?"−":"＋"}</button>
  {open&&<><label><input type="checkbox" checked={!form.noSplit} onChange={e=>set({noSplit:!e.target.checked,via:null,returnVia:null,sameHub:false,goal:'best'})}/>Искать отдельные билеты</label>
  {!form.noSplit&&<>
   {(form.round?["via","returnVia"]:["via"]).map(k=><label key={k}>{k==="via"?"Туда через":"Обратно через"}<select value={k==="returnVia"&&form.sameHub?"same":form[k]?.code||""} onChange={e=>{
    const code=e.target.value,sameHub=k==="returnVia"?code==="same":form.sameHub;
    const change={[k]:code&&code!=="same"?{code,hub:flightHubName(code)}:null,sameHub};
    const next={...form,...change};
    set({...change,goal:next.via||next.round&&(next.returnVia||sameHub)?"country":"best"});
   }}>
    <option value="">Любой город</option>
    {k==="returnVia"&&<option value="same">Тот же город</option>}
    {groups.map(g=><optgroup label={g} key={g}>{Object.keys(cities).filter(c=>cities[c][1]===g&&cityCode(c)!==cityCode(form.dest.code)).map(c=><option key={c} value={c}>{cities[c][0]}</option>)}</optgroup>)}
   </select></label>)}
   <label>Остановка<select value={form.stay||"any"} onChange={e=>set({stay:e.target.value})}><option value="any">6–72 часа</option><option value="short">6–12 часов</option><option value="day">12–24 часа</option><option value="long">1–3 суток</option></select></label>
   {form.round&&<><label>Ночей на месте<select value={form.minimum||0} onChange={e=>set({minimum:+e.target.value})}>{[0,1,2,3,4,5,7,10,14].map(n=><option value={n} key={n}>{n?"От "+n:"Любое число"}</option>)}</select></label>
</>}
   <label><input type="checkbox" checked={!!form.noChange} onChange={e=>set({noChange:e.target.checked})}/>Без смены аэропорта</label>
   <small>Дата обратно — вылет из места отдыха. Домой можно прилететь позже.</small>
  </>}</>}
 </section>
}
function FlightLine({r,back=false}){
 const legs=legsOf(r,back),a=legs[0],b=legs.at(-1);
 if(!a)return null;
 const d=legs.some(opaqueLeg)?null:back?r.durationRet:r.durationOut||r.outbound?.durationMin||(!r.roundTrip?r.durationMin:0);
 const n=legs.reduce((sum,s)=>sum+Number(s.transfers||0),legs.length-1);
 const unknown=legs.some(s=>s.transferCountKnown===false||s.timingUnverified&&!s.transfers);
 const count=unknown?"Пересадки уточняются":n?n+" "+plural(n,"пересадка","пересадки","пересадок"):"Прямой";
 const plus=b.arriveLocalDate&&a.departISO?calendarGap(a.departISO.slice(0,10),b.arriveLocalDate):0;
 const known=r[back?"return":"outbound"]?.stopover||(!back&&!r.roundTrip&&r.stopover);
 return <div className="fl-flight">
  <div><b>{depOf(a)}</b><small>{a.fromCode} · {flightLabel(a.departISO)}</small></div>
  <div>{d>0?hm(d):"Время неизвестно"}<i>{Array.from({length:Math.min(n,4)},(_,i)=><em key={i}/>)}</i><span>{known?known.city+" · "+hm(known.waitMin):count}</span></div>
  <div><b>{arrOf(b)}{plus>0&&<sup>+{plus}</sup>}</b><small>{b.toCode}{b.arriveLocalDate?" · "+flightLabel(b.arriveLocalDate):""}</small></div>
  {n>0&&!known&&<small className="fl-unknown">{legs.length>1?legs.slice(1).map(s=>flightHubName(s.fromCode)+(s.connectMin?" · "+hm(s.connectMin):"")).join(" / "):"Нет данных о городах и времени ожидания. Проверьте маршрут в Aviasales."}</small>}
 </div>
}
function FlightHeart({onLike,liked,r}){
 return <button className="fl-heart" aria-label={liked?"Убрать из сохранённых":"Сохранить маршрут"} aria-pressed={!!liked} onClick={()=>onLike(r)}><Icon d={I.heart} color={liked?"#ff9fbc":"#d9eafa"}/></button>
}
function FlightScene({r,query}){
 const visit=s=>s&&stopKind(s)!=="transit"?s:null;
 const out=visit(r.outbound?.stopover),back=visit(r.return?.stopover);
 const codes=[out?.hubCode,query.destCode,back?.hubCode].filter((x,i,all)=>x&&all.indexOf(x)===i);

 return <div className="fl-scene">{codes.length>1&&<><svg viewBox="0 0 320 90" aria-hidden="true"><path d="M67 52 Q160 -14 253 52" fill="none" stroke="#ffe2a0" strokeWidth="1.6" strokeDasharray="3 5" strokeLinecap="round"/></svg><img alt="" src={atlasArt('jet')}/></>}{codes.map(c=><span className="fl-landmark" key={c}>
   <FlightArt code={c}/><span>{c===query.destCode?query.destName:c===out?.hubCode?out.city:back?.city}</span>
  </span>)}</div>
}
function PriceGap({r}){
 if(!r.baseTotal)return null;
 return <small className={r.savings>0?"fl-green":""}>{r.savings===0?"Как прямой перелёт":rub(Math.abs(r.savings))+(r.savings>0?" дешевле":" дороже")+" прямого перелёта"} · только билеты</small>
}
const nightCount=n=>n===0?"без ночёвки":n+" "+plural(n,"ночь","ночи","ночей");
function StopSummary({stop:s,direction}){
 if(!s)return null;
 const kind=stopKind(s),n=stopNights(s);
 const idea=s.hubCode==="BKK"?"Прогулка у Ват-Аруна на берегу Чаупхраи":cities[s.hubCode]?.[2]?.split(" · ")[0];
 return <div className={"fl-stop-row "+kind}>
  <span>{direction}</span><div><strong>{s.city}{n?" · "+nightCount(n):""}</strong>
  {kind==="visit"?<><small>До {hm(s.daylight)} на город</small>{idea&&<small>{idea}</small>}</>:kind==="stay"?<small>Долгая остановка{n?" · планируйте ночлег":""}</small>:<small>Пересадка</small>}</div>
  <span>{hm(s.waitMin)}</span>
 </div>
}
function RouteCard({query,r,onOpen,liked,onLike,badge,compact=false}){
 const adventure=!!r.strategy&&!compact;
 const stops=stopsOf(r);
 const arrival=r.outbound?.segments?.at(-1)?.arriveISO;
 const departure=r.return?.segments?.[0]?.departISO;
 const links=r.bookingLinks?.length||1;
 const price=<div className="fl-price"><b>{rub(r.total)}</b><small>{moneyLabel(query)}</small></div>;
 return <article className={"fl-card"+(adventure?" fl-trip":"")}>
  <FlightHeart {...{r,onLike,liked}}/>
  <button className="fl-body" onClick={()=>onOpen(r)}>
   {adventure?<><FlightScene {...{r,query}}/><div className="fl-content">
    <h2>{query.destName}{r.roundTrip&&Number.isInteger(r.resortNights)?" · "+nightCount(r.resortNights):""}</h2>
    {arrival&&<small className="fl-stay-dates">{flightLabel(arrival)}{departure?" — "+flightLabel(departure):""}{badge?" · "+badge:""}</small>}
    <StopSummary stop={r.outbound?.stopover} direction="Туда"/>
    <StopSummary stop={r.return?.stopover} direction="Обратно"/>
    <div className="fl-rule"/>{price}<PriceGap r={r}/>
    <small className="fl-risk">{stops.length===1?"Самостоятельная пересадка":"Самостоятельные пересадки"}{stops.some(s=>s.change)?" · смена аэропорта":""}</small>
    <div className="fl-link">Посмотреть маршрут <Icon d={I.arrow} color="currentColor"/></div>
   </div></>:<div className="fl-content">
     {price}<div className="fl-carriers">{[...new Set(r.segments.map(s=>s.airline).filter(Boolean))].join(" · ")}{badge&&<span className="fl-tag">{badge}</span>}</div>
     <FlightLine r={r}/>{r.roundTrip&&<FlightLine r={r} back/>}
     {r.strategy&&<small className="fl-warn">Самостоятельная пересадка{stops.some(s=>s.change)?" · смена аэропорта":stops.some(s=>s.unknown)?" · проверьте аэропорты":""}</small>}
     <div className="fl-link"><span>{r.agent?"Туда и обратно":links>1?"Отдельные билеты":"В одну сторону"}</span><span>Подробнее ›</span></div>
    </div>}
  </button></article>
}
const flightNight=r=>r.segments.some(s=>[s.departHM,s.arriveHM].some(x=>x&&parseInt(x,10)<6))||stopsOf(r).some(s=>s.nights>0);
function FareCompare({rows,query,onOpen,demo=false}){
 const [choice,choose]=useState(0);
 const [open,toggle]=useState(demo);
 const cheap=[...rows].sort((a,b)=>a.total-b.total||a.durationMin-b.durationMin);
 const fast=[...cheap].sort((a,b)=>a.durationMin-b.durationMin)[0];
 const nested=cheap.find(r=>r.strategy==="nested");
 const other=cheap.find(r=>r.strategy&&r!==cheap[0]&&r!==fast&&
  (r.outbound?.stopover?.hubCode!==cheap[0]?.outbound?.stopover?.hubCode||r.return?.stopover?.hubCode!==cheap[0]?.return?.stopover?.hubCode));
 const picks=[[cheap[0],"Дешевле"],[nested||other,nested?"Два туда-обратно":"Другой путь"],[fast,"Быстрее"]]
  .filter(([r],i,a)=>r&&a.findIndex(x=>x[0]===r)===i);
 if(picks.length<2)return null;
 const r=(picks[choice]||picks[0])[0],stops=stopsOf(r);
 const links=r.bookingLinks?.length>1?r.bookingLinks.map((u,i)=>({...u,total:u.total||r.segments[i]?.priceLive})):[{from:r.segments[0].fromCode,to:r.segments[0].toCode,returnISO:r.roundTrip,total:r.total}];
 const gap=fast.total-r.total,delay=r.durationMin-fast.durationMin;
 return <section className="fc">
  {demo?<small>Пример расчёта · условные цены · 8–17 февраля 2027</small>:
   <button className="fc-toggle" aria-expanded={open} onClick={()=>toggle(!open)}>Сравнить маршруты <span>{open?"Свернуть":"от "+rub(cheap[0].total)+" ›"}</span></button>}
  {open&&<>
   <div className="fc-choice">{picks.map(([row,label],i)=><button key={label} aria-pressed={row===r} onClick={()=>choose(i)}>{label}<strong>{rub(row.total)}</strong></button>)}</div>
   <FlightScene r={r} query={query}/>
   <div className="fc-info">
    <strong>{query.origin} → {query.destName}{r.roundTrip?" → "+query.origin:""}</strong>
    {stops.length===0?<div>Без пересадок · в пути {hm(r.durationMin)} {r.roundTrip?"суммарно":""}</div>:
     ["outbound","return"].filter(k=>k==="outbound"||r.roundTrip).map(k=>{
      const s=r[k]?.stopover;
      return <div key={k}>{k==="outbound"?"Туда":"Обратно"} · {s?s.city+" · "+hm(s.waitMin):"прямой рейс"}
       {s&&<small>{s.change?"Смена аэропорта · ":s.unknown?"Аэропорт нужно уточнить · ":""}{cityVisit(s)?"На город до "+hm(s.daylight):stopKind(s)==="stay"?"Долгая остановка":"Транзит"}</small>}</div>
     })}
    {gap>0&&<div className="fc-gain">На {rub(gap)} дешевле самого быстрого{delay>0?" · дольше на "+hm(delay):""}</div>}
    {r===fast&&r.total>cheap[0].total&&<div className="fc-gain">Экономите {hm(cheap[0].durationMin-r.durationMin)} за {rub(r.total-cheap[0].total)}</div>}
    <div className="fc-cost">{links.map((u,i)=><div key={i}><span>{u.from||r.segments[0].fromCode} {u.returnISO?"↔":"→"} {u.to||r.segments[0].toCode}</span><strong>{u.total?rub(u.total):"В общей цене"}</strong></div>)}</div>
    {r.strategy&&<small>Самостоятельные пересадки. Оценка времени в городе оставляет по 3 часа с каждой стороны. Проверьте условия въезда и багаж.</small>}
    {!demo&&<button className="fl-primary" onClick={()=>onOpen(r)}>Открыть маршрут · {rub(r.total)}</button>}
   </div>
  </>}
 </section>
}
function SearchExample(){
 const [open,toggle]=useState(false);
 const [rows]=useState(exampleFlights);
 return <div className="fc-example">
  <button className="fc-toggle" aria-expanded={open} onClick={()=>toggle(!open)}>{open?"Скрыть пример":"Как найти дешевле через Китай?"}<span>{open?"−":"Пример ›"}</span></button>
  {open&&<FareCompare demo rows={rows} query={{origin:"Москва",destName:"Пхукет",destCode:"HKT"}}/>}
 </div>
}
function Results({query,form,onShift,routes,loading,error,onRetry,onBack,onEdit,onOpen,isLiked,onLike,explore={},view,setView}){
 const [local,setLocal]=useState({});
 const prefs=view||local,patch=data=>(setView||setLocal)({...prefs,...data});
 const trips=prefs.trips??(!!form.via||form.goal==="country");
 const [filters,show]=useState(false);
 const dateRef=useRef(null);
 useEffect(()=>{const el=dateRef.current;if(el)el.scrollLeft=(el.scrollWidth-el.clientWidth)/2},[]);
 const smart=pilot(form).length>0;
 const offers=smart?selectOffers(form,routes,explore.rows||[]):null;
 const plans=offers?.trips||[],tickets=offers?.tickets||ticketRows(routes,[]),pool=trips?plans:tickets;
 const sort=prefs.sort||"best";
 const filtered=pool.filter(r=>(!prefs.direct||r.segments.every(s=>!s.transfers&&!s.timingUnverified)&&!r.selfTransfer)
  &&(!prefs.single||r.bookingLinks?.length===1)
  &&(!prefs.airport||!stopsOf(r).some(s=>s.change||s.unknown)&&!r.segments.some(s=>s.timingUnverified))
  &&(!prefs.day||!flightNight(r)&&!r.segments.some(s=>s.timingUnverified))
  &&withinFlightLimit(r,prefs.max)
  &&(!prefs.avoid||!stopsOf(r).some(s=>s.country===prefs.avoid)&&!r.segments.some(s=>s.timingUnverified)));
 const partialRows=filtered.filter(incompleteFare);
 const ranked=filtered.filter(r=>!incompleteFare(r));
 const sorted=sort==="rest"?[...ranked].sort((a,b)=>b.resortNights-a.resortNights):sort==="more"?[...ranked].sort((a,b)=>new Set(stopsOf(b).map(x=>x.hubCode)).size-new Set(stopsOf(a).map(x=>x.hubCode)).size):orderedRoutes(ranked,sort);
 const min=Math.min(...ranked.map(r=>r.total)),fast=Math.min(...ranked.map(r=>r.durationMin));
 const active=["single","airport","day","direct","max","avoid"].filter(k=>prefs[k]).length;
 const clear=()=>patch({single:false,airport:false,day:false,direct:false,max:0,avoid:""});
 const ranges=[-3,-2,-1,0,1,2,3].map(n=>[n,shiftSearch(form,n)]).filter(x=>x[1]);
 const cheapest=Math.min(...tickets.filter(r=>!incompleteFare(r)).map(r=>r.total));
 const tripMin=Math.min(...plans.map(r=>r.total));
 const saving=active||explore.pending||explore.partial||explore.stale?0:fareGap(offers?.direct||[],plans,query.children);
 return <main className="fl">
  <header className="fl-heading">{!telegramBack()&&<button aria-label="Назад" onClick={onBack}><Icon d={I.chevL} color="currentColor"/></button>}<div><h1>{query.origin} → {query.destName}</h1><small>{query.datesLabel} · {query.adults||1} взр.{query.children?.length?" · "+query.children.length+" дет.":""}</small></div><button onClick={onEdit}>Изменить</button></header>
  <div className="fl-scroll fl-dates" ref={dateRef}>{ranges.map(([n,f])=>{
   const price=n?explore.dates?.[n]:cheapest;
   return <button key={n} aria-pressed={!n} onClick={()=>n&&onShift(f)}>{flightLabel(localDay(f.dep))}{f.round?" – "+flightLabel(localDay(f.ret)):""}<b>{isFinite(price)&&price>0?rub(price):n?"Проверить":"Выбрано"}</b></button>
  })}</div>
  <div className="fl-tabs">{["Билеты","Путешествия"].map((name,i)=>{
    const price=i?tripMin:cheapest;
    return <button key={name} aria-pressed={trips===!!i} onClick={()=>patch({trips:!!i,sort:"best",single:false,direct:false,avoid:""})}>
      <span>{name} <em>{i?plans.length:tickets.length}</em></span>
      <small className={i&&saving?"fl-saving":""}>{i&&saving?"−"+rub(saving)+" от прямого":Number.isFinite(price)?active?"Все варианты":"от "+rub(price):explore.pending?"Ищем…":"Нет вариантов"}</small>
    </button>
  })}</div>
  {explore.pending>0&&<div className="fl-status" role="status"><i/>Проверяем рейсы · осталось {explore.pending}</div>}
  {trips&&(form.via||form.returnVia||form.sameHub)&&<button className="fl-via" onClick={onEdit}>{[form.via&&"Туда через "+form.via.hub,form.returnVia&&"Обратно через "+form.returnVia.hub,form.sameHub&&"Один город пересадки"].filter(Boolean).join(" · ")} ›</button>}
  {!!explore.checked?.length&&<small>Проверены города · {explore.checked.map(flightHubName).join(", ")}</small>}
  <div className="fl-scroll fl-chips"><button onClick={()=>show(true)}>☷ Фильтры{active?" · "+active:""}</button>
   {[["best","Лучшие"],["price","Дешевле"],["time","Быстрее"],...(trips?[["more","Больше городов"],...(form.round?[["rest","Дольше на месте"]]:[])]:[])].map(([k,s])=><button key={k} aria-pressed={sort===k} onClick={()=>patch({sort:k})}>{s}</button>)}</div>
  {smart&&sorted.length>1&&<FareCompare rows={sorted} query={query} onOpen={onOpen}/>}
  {explore.partial&&<small className="fl-warn">Не все цены удалось проверить. <button onClick={onRetry}>Повторить</button></small>}
  {loading||explore.pending&&!sorted.length&&!partialRows.length?<><Skeleton/><Skeleton/></>:sorted.length?sorted.map((r,i)=><RouteCard key={r.id} compact={!trips} {...{r,query,onOpen,onLike}} liked={isLiked(r)} badge={ranked.length<2?"":r.total===min?"Лучшая цена":r.durationMin===fast?"Быстрее всего":i===0&&sort==="best"?"Выбор TripWise":""}/>):partialRows.length?null:<div className="fl-empty">
   <img alt="" src={journeyArt("tickets")}/><h2>{error?error===401?"Откройте поиск в Telegram":error===429?"Лимит запросов исчерпан":"Нет ответа от поиска":active?"Нет совпадений":trips&&!pilot(form).length?"Маршрут вне подборки" :smart?"Подходящих рейсов пока нет":"На эти даты вариантов нет"}</h2>
   <p>{error?error===401?"Для поиска нужна активная сессия мини-приложения.":"Попробуйте повторить запрос позже.":trips&&!pilot(form).length?"Составные маршруты пока доступны из Москвы по выбранным направлениям." :smart&&trips?"Нет подходящих стыковок. Попробуйте соседние даты или другой город.":smart?"Проверили прямые рейсы и выгодные стыковки. Попробуйте другие даты.":"Попробуйте соседний день или другой город пересадки."}</p>
   <button className="fl-primary" onClick={error?onRetry:active?clear:onEdit}>{error?"Повторить":active?"Снять фильтры":"Изменить поиск"}</button>
  </div>}
  {!!partialRows.length&&<details key={sorted.length?"extra":"only"}>
   <summary className="fl-warn" style={{padding:"14px 0",cursor:"pointer"}}>Без полного расписания · {partialRows.length} · от {rub(Math.min(...partialRows.map(r=>r.total)))}</summary>
   <small>Aviasales не передал все участки. Время в пути с учётом пересадок неизвестно.</small>
   <div style={{display:"grid",gap:12,marginTop:12}}>{orderedRoutes(partialRows,"price").map(r=><RouteCard key={r.id} compact {...{r,query,onOpen,onLike}} liked={isLiked(r)}/>)}</div>
  </details>}
  {!explore.pending&&explore.more&&<button className="fl-via fl-more" onClick={explore.more}>Проверить ещё · {explore.next.map(flightHubName).join(", ")} →</button>}
  {!loading&&<small>{query.priceNotice} {explore.stale?"Часть данных из кэша за последний час.":""}</small>}
  {filters&&<Overlay journey onClose={()=>show(false)}><SheetHead art="tickets" title="Фильтры" onClose={()=>show(false)}/><div className="fl-extra">
   {[...(!trips?[["direct","Только прямые"],["single","Одна покупка"]]:[]),["airport","Без смены аэропорта"],["day","Без ночных рейсов и пересадок"]].map(([k,s])=><label key={k}><input type="checkbox" checked={!!prefs[k]} onChange={()=>patch({[k]:!prefs[k]})}/>{s}</label>)}
   <label>В пути в одну сторону<select value={prefs.max||0} onChange={e=>patch({max:+e.target.value})}>{[0,12,18,24,36,48,72].map(v=><option key={v} value={v}>{v?"До "+v+" ч":"Любое время"}</option>)}</select></label>
   {trips&&<label>Исключить пересадку<select value={prefs.avoid||""} onChange={e=>patch({avoid:e.target.value})}><option value="">Нет</option>{[...new Set(plans.flatMap(r=>stopsOf(r).map(x=>x.country)))].map(c=><option key={c}>{c}</option>)}</select></label>}
   <small>Если стыковка неизвестна, строгие фильтры её исключат. Багаж уточняйте у продавца.</small>
   <button className="fl-primary" onClick={()=>show(false)}>Показать · {sorted.length}</button><button onClick={clear}>Сбросить</button>
  </div></Overlay>}
 </main>
}

function Empty({ onEdit, children }) {
	return children ? <div style={{
		padding: "12px 0",
		fontSize: 13,
		color: T.sub,
		lineHeight: 1.5
	}}>{children}</div> : <EmptyState image="/graphics/trip-flights.webp" title="Подходящего маршрута пока нет" sub="Измените даты, аэропорты или количество пассажиров — текущий поиск останется сохранён." action="Изменить параметры" onAction={onEdit} />;
}
function ServiceLogo({id,name}) {
	return <span aria-hidden="true" className={"deal-icon deal-"+id}/>;
}
function AirlineLogo({ code }) {
	const colors = [
		"#7c5cff",
		"#48dcdc",
		"#39d98a",
		"#f5c451",
		"#ff6db0",
		"#f59640"
	];
	const c = colors[(code || "X").charCodeAt(0) % colors.length];
	return <div style={{
		position: "relative",
		width: 30,
		height: 30,
		borderRadius: 8,
		background: c + "26",
		border: `1px solid ${c}55`,
		display: "grid",
		placeItems: "center",
		color: c,
		fontWeight: 800,
		fontSize: 12,
		fontFamily: "Sora,sans-serif",
		overflow: "hidden"
	}}>
    {(code || "✈").slice(0, 2)}
    {code && <img src={`/graphics/airlines/${String(code).toUpperCase()}.png`} alt="" onError={(e) => {
		e.currentTarget.style.display = "none";
	}} style={{
		position: "absolute",
		inset: 0,
		width: "100%",
		height: "100%",
		objectFit: "cover",
		borderRadius: 8
	}} />}
  </div>;
}
function Detail({r,query,onBack,onEdit,liked,onLike,onShare,goHotels,onTakeTrip,inTrip,takeLabel}){
 const [book,showBook]=useState(false);
 const links=(r.bookingLinks?.length?r.bookingLinks:(r.segments||[]).filter(s=>s.deepLink).map(s=>({...s,url:s.deepLink}))).filter(l=>/^https:\/\/(?:www\.)?aviasales\.(?:ru|com)\//i.test(l.url));
 const places=stopsOf(r);
 const hotel=places.some(x=>x.nights);

 return <main className="fl fl-detail">
  <header className="fl-heading">{!telegramBack()&&<button onClick={onBack} aria-label="Назад"><Icon d={I.chevL} color="currentColor"/></button>}<div><h1>{query.origin} → {query.destName}</h1><small>{query.datesLabel}</small></div><button onClick={onEdit}>Изменить</button></header>
  <article className="fl-card">
    {r.strategy&&<FlightScene {...{r,query}}/>}
    <div className="fl-content">
     <div className="fl-between"><div className="fl-price"><b>{rub(r.total)}</b><small>{moneyLabel(query)}</small></div><button aria-label="Поделиться" onClick={()=>onShare(r)}><Icon d={I.share} color="currentColor"/></button><FlightHeart {...{r,onLike,liked}}/></div>
     <PriceGap r={r}/>
     {r.strategy&&r.roundTrip&&r.endDate&&<small>Возвращение домой · {flightLabel(r.endDate)}</small>}
     {r.strategy==="nested"&&<small>Два билета туда-обратно</small>}
     {r.selfTransfer&&<p className="fl-warn">Самостоятельные пересадки · {links.length} {plural(links.length,"покупка","покупки","покупок")}. При задержке рейса следующий билет можно потерять.</p>}
     <small>{query.priceNotice||"Цены из прошлых поисков. Наличие уточняйте у продавца."}</small>
    </div>
  </article>
  {[false,...(r.roundTrip?[true]:[])].map(back=>{
   const legs=legsOf(r,back);
   const stop=r[back?"return":"outbound"]?.stopover||(!r.roundTrip&&r.stopover);
   const dur=legs.some(opaqueLeg)?null:back?r.durationRet:r.durationOut||(!r.roundTrip&&r.durationMin);
   return <section className="fl-card fl-content" key={String(back)}>
    <div className="fl-between"><h2>{back?"Обратно":"Туда"}</h2><span>{dur>0?hm(dur)+" в пути":""}</span></div>
    {legs.map((s,i)=>{
      const prev=legs[i-1],wait=s.connectMin||(i===1?stop?.waitMin:null),hub=(i===1&&stop?.hubCode)||s.fromCode;
      const first=s.fromName&&s.fromName!==s.fromCode?s.fromName:flightHubName(s.fromCode);
      const last=s.toName&&s.toName!==s.toCode?s.toName:flightHubName(s.toCode);
      const local=stop&&i===1?stop:null;
      return <React.Fragment key={i}>
       {!!prev&&(!local||stopKind(local)==="transit")&&<div className="fl-connect">
        Пересадка · {wait?hm(wait):"время уточняется"}
        {local?.unknown?<small className="fl-warn">Уточните аэропорты пересадки</small>:prev.toCode!==s.fromCode?<small className="fl-warn">Смена аэропорта · {prev.toCode} → {s.fromCode}</small>:null}
        {!!local?.night&&<small>Ожидание ночью</small>}
       </div>}
       {!!prev&&stopKind(local)==="stay"&&<aside className="fl-halt">
        <FlightArt code={hub}/><small>Долгая остановка</small>
        <h2>{local.city}</h2><strong>{hm(wait)}{stopNights(local)?" · "+nightCount(local.nights):""}</strong>
        <small className="fl-warn">{local.change?"Смена аэропорта · "+prev.toCode+" → "+s.fromCode:local.unknown?"Уточните аэропорты пересадки":"Проверьте время для выхода в город"}</small>
        <small>Проверьте условия въезда и ночлег до покупки.</small>
       </aside>}
       {!!prev&&cityVisit(local)&&<aside className="fl-halt">
        <FlightArt code={hub}/><small>Стоповер · {local.country}</small>
        <h2>{local.city}</h2><strong>До {hm(local.daylight)} на город</strong>
        <small>Между рейсами {hm(wait)}{stopNights(local)?" · "+nightCount(local.nights):""}</small>
        {local&&<details><summary>Время в городе и прогулка</summary>
          <p>{local.daylight>0?"Около "+hm(local.daylight)+" на город с 08:00 до 21:00. Вычли по 3 ч с каждой стороны на аэропорт и дорогу.":"Лучше остаться в аэропорту."}</p>
          {cities[hub]?.[2]&&<p>Идеи для прогулки · {cities[hub][2]}</p>}
          <p>Перед выходом проверьте условия въезда по своему паспорту, багаж и время обратной дороги.</p>
          {!!local.nights&&<button className="fl-via" onClick={()=>goHotels(null)}>Подобрать жильё →</button>}
        </details>}
       </aside>}
       <div className="fl-leg">
        <b>{depOf(s)} · {i===0?(back?query.destName:query.origin):local?.city||first}</b>
        <small>{flightLabel(s.departISO)} · {s.fromCode}{s.ticket?" · Билет "+s.ticket:""}</small>
        <div>{[s.flightNumber||s.airline||"Перелёт",!opaqueLeg(s)&&s.durationMin?hm(s.durationMin):""].filter(Boolean).join(" · ")}</div>
        {(s.transfers>0||s.timingUnverified)&&<p className="fl-warn">{s.transfers>0?s.transfers+" "+plural(s.transfers,"пересадка","пересадки","пересадок"):"Пересадки не уточнены"} · время ожидания и прилёта неизвестно</p>}
        <b>{arrOf(s)} · {i===legs.length-1?(back?query.origin:query.destName):stop?.city||last}</b>
        <small>{s.arriveLocalDate?flightLabel(s.arriveLocalDate)+" · ":"Время уточняется · "}{s.toCode}</small>
       </div>
      </React.Fragment>
    })}
   </section>
  })}
  <button className="fl-via" onClick={()=>goHotels(null)}>{hotel?"Жильё и скидки на отели":"Подобрать отель"} →</button>
  <div className="fl-dock">
   <button className="fl-primary" onClick={()=>showBook(true)}>К билетам · {rub(r.total)}</button>
   <button onClick={()=>onTakeTrip(r)}>{inTrip?"Открыть поездку":takeLabel||"＋ В поездку"}</button>
  </div>
  {book&&<Overlay journey onClose={()=>showBook(false)}><SheetHead title="Покупка билетов" art="tickets" onClose={()=>showBook(false)}/>
   <div className="fl fl-buy"><p>{links.length>1?"Сначала проверьте наличие и цены всех билетов. Затем оплатите каждый отдельно.":"Проверьте актуальную цену и условия тарифа у продавца."}</p>
   <small>Ссылка может открыть новый поиск. Сверьте даты, рейсы, аэропорты и пассажиров{query.children?.length?", добавьте детей":""}.</small>
   {links.map((l,i)=>{
    const s=r.segments?.[l.indices?.[0]??i];const amount=l.total||s?.priceLive||(links.length===1?r.total:0);
    const round=l.returnISO||r.agent&&r.roundTrip;
    const label=[l.from||s?.fromCode,round?"⇄":"→",l.to||s?.toCode].join(" ");
    return <a className="fl-card fl-content" key={i} href={l.url} target="_blank" rel="noopener noreferrer"><b>{i+1}. {label}</b>
    <small>{flightLabel(l.departISO||s?.departISO)}{round?" — "+flightLabel(l.returnISO||r.segments.at(-1)?.departISO):""}{round?" · туда и обратно":""}</small>
    <div className="fl-link">{amount?rub(amount):"Уточнить цену"}<span>К продавцу ↗</span></div></a>
   })}{!links.length&&<p>Ссылка недоступна. Обновите поиск.</p>}
   <b>За билеты · {rub(r.total)}</b></div>
  </Overlay>}
 </main>
}

const profileSections={
 defaults:"Город и страна",currency:"Валюта бюджета",passport:"Загранпаспорт",contacts:"Контакты и работа",
 notifications:"Уведомления",saved:"Сохранённые билеты",privacy:"Данные и хранение"
};
function ProfilePanel({section,profile,notifyPrefs,onNotifyChange,onProfileSave,onClose,setToast,saved,onOpenSaved}) {
 const [values,update]=useState(()=>({...profile,dob:profile.dob||profile.birthDate||"",pexp:profile.pexp||profile.passportExpiry||"",nation:profile.nation||profile.citizenship||""}));
 const [prefs,setPrefs]=useState(notifyPrefs);
 const [busy,lock]=useState(false),[error,fail]=useState(""),[airport,showAirport]=useState(false);
 const set=(k,v)=>{fail("");update(p=>({...p,[k]:v}));};
 const field=(key,label,type="text",placeholder="")=><label>{label}<input type={type} placeholder={placeholder} value={values[key]||""} onChange={e=>set(key,e.target.value)} maxLength={180}/></label>;
 const submit=async e=>{
  e.preventDefault();
  if(busy)return;
  fail("");
  if(section==="passport"){
   if(values.dob>localDay())return fail("Проверьте дату рождения.");
   if(values.pexp&&values.dob&&values.pexp<=values.dob)return fail("Срок паспорта должен заканчиваться после даты рождения.");
   if([values.surname,values.given].some(x=>x&&/[^a-z .'-]/i.test(x)))return fail("Укажите имя и фамилию латиницей, как в паспорте.");
  }
  lock(true);
  try{
   if(section==="notifications"){
    const r=await onNotifyChange(prefs);
    if(!r.ok)return fail(r.error);
   }else{
    const keys=section==="defaults"?["homeAirport","homeCity","homeCountry"]:section==="currency"?["defaultCurrency"]:section==="passport"?["surname","given","dob","sex","nation","passport","pexp","birthPlace"]:["email","phone","homeAddr","occupation","employer"];
    const next={...profile};
    for(const k of keys)next[k]=String(values[k]||"").trim();
    if(section==="passport"){
     delete next.passportExpiry;delete next.birthDate;delete next.citizenship;
    }
    if(section==="currency")next.defaultCurrency=next.defaultCurrency||"EUR";
    const r=await onProfileSave(next);
    if(!r.ok)return fail("Не удалось сохранить на устройстве. Проверьте доступ к хранилищу.");
   }
   onClose();setToast("Настройки сохранены");
  }finally{lock(false);}
 };
 const origin=defaultAirport(values,AIRPORTS);
 return <Overlay journey onClose={onClose}>
  <SheetHead title={profileSections[section]} onClose={onClose}/>
  <form className="account-edit" onSubmit={submit}>
   {section==="defaults"&&<>
    <p>Для поиска билетов и новых поездок. Созданные поездки останутся без изменений.</p>
    <button type="button" className="account-picker" onClick={()=>showAirport(true)}>Откуда отправляетесь<span>{origin?origin.city+" · "+origin.code:values.homeAirport||"Выбрать"} ›</span></button>
    {(origin||values.homeAirport)&&<button type="button" className="account-link" onClick={()=>update(p=>({...p,homeAirport:"",homeCity:""}))}>Сбросить город отправления</button>}
    {field("homeCountry","Страна проживания")}
   </>}
   {section==="currency"&&<>
    <label>Валюта бюджета<select value={values.defaultCurrency||"EUR"} onChange={e=>set("defaultCurrency",e.target.value)}>{[...new Set([...COST_CURRENCIES,values.defaultCurrency].filter(Boolean))].map(c=><option key={c}>{c}</option>)}</select></label>
   </>}
   {section==="passport"&&<>
    <p>Для автозаполнения анкет. Можно указать только дату окончания, чтобы сверять её с поездками.</p>
    {field("pexp","Действует до","date")}
    {field("passport","Номер паспорта")}
    {field("nation","Гражданство по паспорту")}
    {field("surname","Фамилия латиницей","text","IVANOV")}
    {field("given","Имя латиницей","text","IVAN")}
    {field("dob","Дата рождения","date")}
    <label>Пол<select value={values.sex||""} onChange={e=>set("sex",e.target.value)}><option value="">Не указан</option><option value="M">Мужской</option><option value="F">Женский</option></select></label>
    {field("birthPlace","Место рождения")}
   </>}
   {section==="contacts"&&<>
    <p>Эти данные можно будет проверить и изменить в каждой новой анкете.</p>
    {field("email","Электронная почта","email")}
    {field("phone","Телефон","tel")}
    {field("homeAddr","Адрес проживания")}
    {field("occupation","Должность")}
    {field("employer","Место работы")}
   </>}
   {section==="notifications"&&<>
    <p>{tgInitData()?"Какие сообщения получать от бота в Telegram":"Для настройки уведомлений откройте приложение в Telegram."}</p>
    {[["deadlines","Сроки подготовки"],["group","Вопросы группы"],["changes","Дайджест изменений"]].map(([key,label])=><div className="account-switch" key={key}>{label}<MiniSwitch label={label} on={prefs[key]!==false} onChange={()=>setPrefs(p=>({...p,[key]:p[key]===false}))}/></div>)}
   </>}
   {section==="saved"&&<>
    <p>Цены на момент поиска. Перед покупкой проверьте стоимость у продавца.</p>
    {saved.map(x=><button key={x.id} className="account-picker" type="button" onClick={()=>onOpenSaved(x)}><span>{x.name}<small>{x.dates}</small></span>{rub(x.price)} ›</button>)}
   </>}
   {section==="privacy"&&<>
    <p>Профиль и черновики анкет хранятся в этом браузере. После очистки данных приложения они могут исчезнуть.</p>
    <p>При создании заполненных файлов ответы передаются серверу TripWiseAI. Отправка в Telegram доставляет файлы в личный чат с ботом.</p>
    <p>Вопросы помощнику и текст, выбранный для редактирования, передаются для обработки. Не указывайте паспортные данные в вопросах.</p>
    <p>В общей поездке участникам доступны отметки готовности. Поля анкеты в общий план не копируются.</p>
   </>}
   {error&&<p role="alert">{error}</p>}
   {!["privacy","saved"].includes(section)&&<button type="submit" className="jr-primary" disabled={busy}>{busy?"Сохраняем…":"Сохранить"}</button>}
  </form>
  {airport&&<AirportPicker journey title="Город отправления" onClose={()=>showAirport(false)} onPick={a=>{
   update(p=>({...p,homeCity:a.city,homeAirport:a.code}));showAirport(false);
  }}/>}
 </Overlay>;
}
function Profile({ name, onTraveler, onEditName, onOpenDocs, setToast, notifyPrefs={}, onNotifyChange, profile={}, onProfileSave, trips=[], saved=[], onOpenSaved }) {
 const [section,show]=useState(""),[photoFailed,hidePhoto]=useState(false);
 const user=typeof window!=="undefined"&&window.Telegram?.WebApp?.initDataUnsafe?.user;
 const photo=user?.photo_url;
 const mine=store.get("mydocs",[])||[];
 const pending=mine.filter(d=>d.status!=="ready").sort((a,b)=>b.updatedAt-a.updatedAt), drafts=pending.length;
 const cit=store.get("cit",{}),vis=store.get("vis",{});
 const review=!store.get("visasReviewed",false)&&legacySelections(cit,vis);
 const enabled=["deadlines","changes","group"].filter(k=>notifyPrefs[k]!==false).length;
 const airport=defaultAirport(profile,AIRPORTS);
 const pass=passportStatus(profile.pexp||profile.passportExpiry,localDay(),trips);
 const initials=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();
 const flights=saved.filter(x=>x?.route);
 const row=(title,text,art,click,warning=false)=><button type="button" className="account-row" onClick={click}>
   <img src={art} alt=""/><span>{title}<small className={warning?"attention":""}>{text}</small></span><Icon d={I.chevR} size={17} color="#a5d3ef"/>
 </button>;
 return <main className="account">
  <header>
   <div className="account-avatar">{!photoFailed&&/^https:\/\//i.test(photo||"")?<img alt="" src={photo} referrerPolicy="no-referrer" onError={()=>hidePhoto(true)}/>:initials}</div>
   <div><h1>{name}</h1><button type="button" className="account-link" onClick={onEditName}>Изменить имя</button></div>
  </header>
  <h2>Настройки поездок</h2>
  <section className="account-values">
   {row("Город отправления",airport?.city||profile.homeCity||"Выбрать город",journeyArt("bag"),()=>show("defaults"))}
   {row("Валюта бюджета",profile.defaultCurrency||"EUR",journeyArt("budget"),()=>show("currency"))}
  </section>
  <h2>Документы и данные</h2>
  <section>
   {row("Загранпаспорт",pass.text,atlasArt("tab-3"),()=>show("passport"),pass.warning)}
   {row("Гражданства и визы",review?"Проверьте сохранённый список":picked(cit).length||picked(vis).length?"Гражданства · "+picked(cit).length+"   Визы · "+picked(vis).length:"Указать гражданства и визы",atlasArt("wallet"),onTraveler,review)}
   {row("Контакты и работа",[profile.email,profile.phone,profile.homeAddr,profile.occupation,profile.employer].filter(Boolean).length+" из 5 полей для анкет",journeyArt("friends"),()=>show("contacts"))}
   {row("Мои анкеты",drafts?drafts+" "+plural(drafts,"черновик","черновика","черновиков")+" · продолжить":mine.length?"Подготовлено · "+mine.length:"Подбор документов и шаблоны",journeyArt("prep"),()=>onOpenDocs(pending[0]?.id))}
  </section>
  <h2>В приложении</h2>
  <section>
   {flights.length>0&&row("Сохранённые билеты","Маршрутов · "+flights.length,journeyArt("tickets"),()=>show("saved"))}
   {row("Уведомления",enabled?"Включено "+enabled+" из 3":"Отключены",journeyArt("bell"),()=>show("notifications"))}
   {row("Данные и хранение","Что остаётся на устройстве",journeyArt("bag"),()=>show("privacy"))}
  </section>
  <footer>TripWiseAI · {APP_VERSION}</footer>
  {section&&<ProfilePanel {...{section,profile,notifyPrefs,onNotifyChange,onProfileSave,setToast,onOpenSaved,saved:flights}} onClose={()=>show("")}/>}
 </main>;
}
function NameEdit({ name, onSave, onClose }) {
	const [v, setV] = useState(name);
	return <Overlay journey onClose={onClose}><SheetHead title="Изменить имя" onClose={onClose} />
    <input autoFocus aria-label="Имя" maxLength={45} value={v} onChange={(e) => setV(e.target.value)} style={{
		width: "100%",
		background: T.card,
		border: `1px solid ${T.line2}`,
		borderRadius: 14,
		padding: "14px 16px",
		color: T.text,
		fontSize: 16,
		fontFamily: "Manrope,sans-serif",
		outline: "none",
		marginBottom: 16
	}} />
    <Btn onClick={() => onSave(v.trim() || name)}>Сохранить</Btn>
  </Overlay>;
}
function Traveler({onBack}){
 const [cit,setCit]=useState(()=>store.get("cit",{})||{}),[vis,setVis]=useState(()=>store.get("vis",{})||{});
 const [review]=useState(()=>!store.get("visasReviewed",false)&&legacySelections(cit,vis));
 const [visa,toggle]=useState(false),[q,search]=useState(""),[error,fail]=useState("");
 const selected=visa?vis:cit, change=visa?setVis:setCit;
 const regions=typeof Intl.DisplayNames==="function"?new Intl.DisplayNames(["ru"],{type:"region"}):null;
 const countries=regions?"AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ").map(code=>({US:"США",AE:"ОАЭ",GB:"Великобритания"}[code]||regions.of(code))):AIRPORTS.map(a=>a.country);
 const list=[...new Set([...picked(selected),...(visa?["Шенгенская зона"]:[]),"Россия","Казахстан","Молдова",...countries.filter(Boolean).sort((a,b)=>a.localeCompare(b,"ru"))])];
 function save(){
  if(!store.set("cit",cit)||!store.set("vis",vis)||!store.set("visasReviewed",true))return fail("Не все изменения сохранены. Проверьте доступ к хранилищу.");
  onBack();
 }
 return <Overlay journey onClose={onBack}>
  <SheetHead title="Гражданства и визы" onClose={onBack}/>
  <div className="account-edit">
   {review&&<p role="alert">Проверьте оба списка. В старой версии часть стран была выбрана автоматически.</p>}
   <div className="account-tabs">{["Гражданства","Визы"].map((x,i)=><button type="button" key={x} aria-pressed={visa===!!i} onClick={()=>{toggle(!!i);search("")}}>{x} · {picked(i?vis:cit).length}</button>)}</div>
   <input type="search" placeholder="Поиск по стране" aria-label="Поиск по стране" value={q} onChange={e=>search(e.target.value)}/>
   <div className="account-list" key={String(visa)+q}>
    {list.filter(x=>x.toLowerCase().includes(q.trim().toLowerCase())).map(x=><button key={x} type="button" aria-pressed={!!selected[x]} onClick={()=>change(p=>({...p,[x]:!p[x]}))}>{x}<span>{selected[x]?"✓":"＋"}</span></button>)}
    {q&&!list.some(x=>x.toLowerCase().includes(q.trim().toLowerCase()))&&<p>Страна не найдена</p>}
   </div>
   {error&&<p role="alert">{error}</p>}
   <button className="jr-primary" onClick={save}>Сохранить</button>
  </div>
 </Overlay>
}
const DOC_PASS = {
	id: "pass6",
	name: "Загранпаспорт 6+ мес после возвращения",
	E: 9999,
	P: 0
};
const DOC_INS = {
	id: "ins",
	name: "Страховка путешественника",
	E: 9999,
	P: 1
};
const DOC_MATRIX = {
	"Индонезия": [
		DOC_PASS,
		{
			id: "evisa_id",
			name: "eVisa (e-VOA)",
			E: 90,
			P: 5
		},
		DOC_INS,
		{
			id: "ecd",
			name: "Таможенная декларация e-CD",
			E: 3,
			P: 0
		}
	],
	"Таиланд": [
		DOC_PASS,
		{
			id: "tdac",
			name: "Digital Arrival Card (TDAC)",
			E: 3,
			P: 0
		},
		DOC_INS
	],
	"Мальдивы": [
		DOC_PASS,
		{
			id: "imuga",
			name: "Декларация Imuga",
			E: 3,
			P: 0
		},
		DOC_INS
	],
	"Япония": [
		DOC_PASS,
		{
			id: "jvisa",
			name: "Виза Японии (консульская)",
			E: 90,
			P: 10
		},
		DOC_INS,
		{
			id: "vjw",
			name: "Visit Japan Web",
			E: 14,
			P: 0
		}
	],
	"Танзания": [
		DOC_PASS,
		{
			id: "tz_visa",
			name: "eVisa Танзании",
			E: 90,
			P: 10
		},
		DOC_INS
	],
	"Вьетнам": [
		DOC_PASS,
		{
			id: "vn_evisa",
			name: "eVisa Вьетнама",
			E: 90,
			P: 5
		},
		DOC_INS
	],
	"Шри-Ланка": [
		DOC_PASS,
		{
			id: "eta",
			name: "ETA Шри-Ланки",
			E: 90,
			P: 3
		},
		DOC_INS
	],
	"Маврикий": [
		DOC_PASS,
		DOC_INS,
		{
			id: "mu_form",
			name: "Форма въезда All-in-One",
			E: 7,
			P: 0
		}
	],
	"Сейшелы": [
		DOC_PASS,
		{
			id: "sc_ta",
			name: "Travel Authorization",
			E: 10,
			P: 1
		},
		DOC_INS
	],
	"Филиппины": [
		DOC_PASS,
		{
			id: "ph_etd",
			name: "eTravel декларация",
			E: 3,
			P: 0
		},
		DOC_INS
	],
	"Турция": [DOC_PASS, DOC_INS],
	"ОАЭ": [DOC_PASS, DOC_INS],
	"Египет": [
		DOC_PASS,
		{
			id: "eg_voa",
			name: "Виза по прилёте (марка)",
			E: 9999,
			P: 0
		},
		DOC_INS
	],
	"Индия": [
		DOC_PASS,
		{
			id: "in_evisa",
			name: "eVisa Индии",
			E: 120,
			P: 4
		},
		DOC_INS
	],
	"Китай": [DOC_PASS, DOC_INS],
	"Куба": [DOC_PASS, DOC_INS]
};
const DOC_BASE = [DOC_PASS, DOC_INS];
const CITIZEN_DOCS = { RU: DOC_MATRIX };
const CITIZENSHIPS = [{
	cc: "RU",
	name: "Россия",
	flag: "🇷🇺"
}];
function docsForCitizen(cc, country) {
	const matrix = CITIZEN_DOCS[cc] || CITIZEN_DOCS.RU || {};
	return matrix[country] || DOC_BASE;
}
const KID_DOCS = [{
	id: "kid_birth",
	name: "Свидетельство о рождении ребёнка",
	E: 9999,
	P: 0
}, {
	id: "kid_consent",
	name: "Проверить необходимость согласия на выезд ребёнка",
	E: 9999,
	P: 3
}];
const CHECKED = "2026-07-28";
const CHECK_STALE_DAYS = 30;
const checkAgeDays = (date) => {
	const t = Date.parse(String(date || ""));
	return Number.isFinite(t) ? Math.floor((Date.now() - t) / 864e5) : null;
};
const checkIsStale = (date) => {
	const age = checkAgeDays(date);
	return age != null && age > CHECK_STALE_DAYS;
};
const visaRulesRemote = () => store.get("visa_rules", {}) || {};
const visaInfoFor = (country) => visaRulesRemote()[country] || VISA_INFO[country] || null;
const visaCountries = () => [...new Set([...Object.keys(VISA_INFO), ...Object.keys(visaRulesRemote())])];
const SCHENGEN_RULES = {
	fee: "€90 (дети 6–12 лет €45) + сервисный сбор визового центра",
	rule: "Правило 90/180: не более 90 дней в течение любых 180 дней.",
	single: "С 7 ноября 2025 года мультивизы россиянам не выдают — только однократные, чаще под даты поездки.",
	first: "Подавать нужно в страну основного пребывания (правило первой страны). Если ночей поровну — в страну въезда.",
	when: "Подача не раньше чем за 6 месяцев и не позже чем за 15 дней до поездки. Оптимально — за 6–8 недель.",
	docs: [
		"Загранпаспорт (действителен ещё 3 мес. после возвращения, 2 чистые страницы)",
		"Анкета и фото 3,5×4,5 см",
		"Страховка покрытием от €30 000 на весь срок",
		"Брони жилья и билетов на весь маршрут",
		"Справка с работы",
		"Выписка со счёта с движением за 3 месяца",
		"Биометрия (сдаётся раз в 59 месяцев)"
	],
	money: "Ориентир — €60–130 на день поездки. Важна не только сумма, но и история движения средств: резкое пополнение перед подачей — частая причина отказа."
};
const SCH = (name, note, days, extra) => ({
	status: "Виза обязательна",
	visaType: "Шенген",
	days: 90,
	checked: CHECKED,
	schengen: true,
	summary: note,
	processing: days,
	...extra || {}
});
const VISA_INFO = {
	"Венгрия": SCH("Венгрия", "Принимает документы, один из самых быстрых сроков рассмотрения. Часто выдаёт визу строго под даты поездки.", "7–14 дней", {
		center: "VFS Global, Москва, Каширское шоссе 3к2",
		src: [{
			label: "Консульство Венгрии",
			url: "https://moszkva.mfa.gov.hu"
		}]
	}),
	"Греция": SCH("Греция", "Принимает документы, сроки умеренные. Одно из более доступных направлений для подачи.", "10–21 день", {
		center: "VFS Global",
		src: [{
			label: "Визовый центр Греции",
			url: "https://www.vfsglobal.com/greece/russia"
		}]
	}),
	"Франция": SCH("Франция", "Принимает документы, выдаёт одни из самых длинных виз. Слотов на подачу мало — записывайтесь заранее.", "15–45 дней", {
		center: "VFS Global",
		src: [{
			label: "Визовый центр Франции",
			url: "https://france-visas.gouv.fr"
		}]
	}),
	"Испания": SCH("Испания", "Принимает документы, визу чаще дают под даты поездки.", "15–30 дней (до 45 в сезон)", {
		center: "BLS International",
		src: [{
			label: "Визовый центр Испании",
			url: "https://blsspain-russia.com"
		}]
	}),
	"Италия": SCH("Италия", "Принимает документы, но сроки самые длинные — закладывайте время с запасом.", "20–60 дней", {
		center: "Almaviva / визовые центры Италии",
		src: [{
			label: "Визовый центр Италии",
			url: "https://italy-vms.ru"
		}]
	}),
	"Австрия": SCH("Австрия", "Принимает документы, сроки умеренные.", "15–30 дней", {
		center: "VFS Global",
		src: [{
			label: "Визовый центр Австрии",
			url: "https://www.vfsglobal.com/Austria/Russia"
		}]
	}),
	"Хорватия": SCH("Хорватия", "Принимает документы. Страна в Шенгене с 2023 года.", "15–25 дней", {
		center: "VFS Global",
		src: [{
			label: "Визовый центр Хорватии",
			url: "https://www.vfsglobal.com/croatia/russia"
		}]
	}),
	"Португалия": SCH("Португалия", "Принимает документы.", "20–35 дней", {
		center: "BLS International",
		src: [{
			label: "Визовый центр Португалии",
			url: "https://portugalapp.blsinternational.com"
		}]
	}),
	"Швейцария": SCH("Швейцария", "Принимает документы. Требует страховку, оформленную в европейской компании.", "20–40 дней", {
		center: "TLScontact",
		src: [{
			label: "Визовый центр Швейцарии",
			url: "https://www.tlscontact.com"
		}]
	}),
	"Германия": SCH("Германия", "Принимает документы, но сроки длинные и доля отказов выше средней. Страховка должна быть выдана компанией из ЕС.", "25–45 дней", {
		center: "Визовые центры Германии",
		warn: "Консульство перегружено — возможны задержки и с приёмом, и с выдачей паспортов.",
		src: [{
			label: "Посольство Германии",
			url: "https://russland.diplo.de"
		}]
	}),
	"Швеция": SCH("Швеция", "Принимает документы через посольство и VFS Global, но отказы случаются часто.", "15–45 дней", {
		center: "VFS Global",
		src: [{
			label: "Посольство Швеции",
			url: "https://www.swedenabroad.se"
		}]
	}),
	"Словения": SCH("Словения", "Принимает документы.", "15–30 дней", {
		center: "VFS Global",
		src: [{
			label: "Визовый центр Словении",
			url: "https://www.vfsglobal.com"
		}]
	}),
	"Словакия": SCH("Словакия", "Принимает документы.", "15–30 дней", {
		center: "VFS Global",
		src: [{
			label: "Посольство Словакии",
			url: "https://www.mzv.sk/moskva"
		}]
	}),
	"Дания": SCH("Дания", "Выдача виз в России приостановлена с мая 2022 года. Подать можно только через визовые центры Дании в других странах.", "—", {
		warn: "В России документы не принимают. Подача — например, в Казахстане, Армении, Турции или ЕС.",
		src: [{
			label: "Посольство Дании",
			url: "https://rusland.um.dk"
		}]
	}),
	"Исландия": SCH("Исландия", "Собственного визового центра в РФ нет. Виза шенгенская — если Исландия основная страна поездки, подавать нужно через представляющее её консульство или в другой стране.", "—", {
		warn: "Уточняйте актуальное представительство: обычно интересы Исландии представляет консульство Дании или другой страны Шенгена.",
		src: [{
			label: "МИД Исландии",
			url: "https://www.government.is/ministries/ministry-for-foreign-affairs"
		}]
	}),
	"Фарерские острова": {
		status: "Особая виза",
		visaType: "Датская национальная",
		days: 90,
		checked: CHECKED,
		summary: "Фареры — автономия Дании, но НЕ входят в Шенген. Шенгенская виза здесь не действует: нужна отдельная датская виза с пометкой о действии на Фарерских островах.",
		warn: "Дания не принимает визовые заявления в России — оформление только через датские визовые центры за рубежом. Планируйте заранее.",
		must: [
			"Отдельная датская виза с указанием Фарерских островов",
			"Загранпаспорт",
			"Брони жилья и билетов",
			"Страховка"
		],
		src: [{
			label: "Визовая информация Дании",
			url: "https://um.dk/en/travel-and-residence"
		}]
	},
	"Кипр": {
		status: "Виза обязательна",
		visaType: "Национальная кипрская",
		days: 90,
		checked: CHECKED,
		summary: "Кипр в ЕС, но не в Шенгене — нужна отдельная кипрская виза. Шенгенская виза (двукратная или многократная) также даёт право въезда.",
		must: [
			"Загранпаспорт 3 мес. после возвращения",
			"Анкета и фото",
			"Бронь жилья и билеты",
			"Страховка",
			"Финансовое подтверждение"
		],
		tip: "Если у вас есть действующая двукратная или многократная шенгенская виза — отдельную кипрскую оформлять не нужно.",
		src: [{
			label: "МИД Кипра",
			url: "https://www.mfa.gov.cy"
		}]
	},
	"Европа (Шенген)": {
		status: "Виза обязательна",
		visaType: "Шенген",
		days: 90,
		checked: CHECKED,
		summary: "Общие правила шенгенской визы. Конкретные сроки и требования зависят от страны подачи — выберите её в списке.",
		must: SCHENGEN_RULES.docs,
		money: SCHENGEN_RULES.money,
		warn: SCHENGEN_RULES.single + " " + SCHENGEN_RULES.first,
		src: [{
			label: "Правила виз ЕС",
			url: "https://home-affairs.ec.europa.eu"
		}]
	},
	"Великобритания": {
		status: "Виза обязательна",
		visaType: "Standard Visitor",
		days: 180,
		checked: CHECKED,
		summary: "Британская виза посетителя до 6 месяцев. Анкета подаётся онлайн, затем нужна сдача биометрии.",
		warn: "Визовый центр Великобритании в России не работает — биометрию сдают за рубежом (популярны Стамбул, Ереван, Астана). Планируйте поездку на подачу.",
		must: [
			"Загранпаспорт",
			"Онлайн-анкета на gov.uk",
			"Биометрия за рубежом",
			"Выписка со счёта за 6 месяцев",
			"Справка с работы",
			"Брони жилья и билетов",
			"Консульский сбор (оплата зарубежной картой)"
		],
		src: [{
			label: "Официальный портал виз UK",
			url: "https://www.gov.uk/standard-visitor"
		}]
	},
	"США": {
		status: "Виза обязательна",
		visaType: "B1/B2",
		days: 180,
		checked: CHECKED,
		summary: "Туристическая виза B1/B2. Анкета DS-160 онлайн, затем обязательное собеседование в консульстве.",
		warn: "Посольство США в России визы не выдаёт. Подавать можно в любом консульстве США за рубежом, где есть слоты — чаще выбирают Астану, Варшаву, Белград. Ни шенгенская, ни британская виза права въезда в США не дают.",
		must: [
			"Загранпаспорт",
			"Анкета DS-160",
			"Фото 5×5 см",
			"Оплата консульского сбора",
			"Запись на собеседование за рубежом",
			"Подтверждение связей с Россией: работа, семья, имущество"
		],
		src: [{
			label: "Портал виз США",
			url: "https://travel.state.gov"
		}]
	},
	"Канада": {
		status: "Виза обязательна",
		visaType: "Visitor Visa (TRV)",
		days: 180,
		checked: CHECKED,
		summary: "Заявление подаётся полностью онлайн через личный кабинет IRCC. Сбор 100 CAD + биометрия 85 CAD.",
		warn: "С 28 января 2026 года визовые центры в России не принимают паспорта. Биометрию сдать в РФ можно, но паспорт для вклейки визы нужно отправлять в визовый центр за рубежом — Казахстан, Армения, Турция, Сербия.",
		must: [
			"Загранпаспорт",
			"Онлайн-анкета IMM5257 через IRCC",
			"Биометрия",
			"Выписка со счёта",
			"Справка с работы",
			"Маршрут и брони"
		],
		money: "Официального минимума нет, ориентир — от 300 CAD на день поездки.",
		processing: "от 2 недель до 2–3 месяцев",
		src: [{
			label: "IRCC — иммиграция Канады",
			url: "https://www.canada.ca/en/immigration-refugees-citizenship.html"
		}]
	},
	"Таиланд": {
		status: "Безвизово",
		days: 60,
		checked: CHECKED,
		summary: "Безвизовый въезд до 60 дней, продление ещё на 30 дней в иммиграционной службе (~1900 бат).",
		warn: "Кабинет министров одобрил сокращение безвиза до 30 дней. На момент проверки дата вступления в силу не опубликована — уточните перед вылетом.",
		must: [
			"Загранпаспорт (авиакомпании обычно требуют 6 мес.)",
			"TDAC — электронная карта прибытия, обязательна с 01.05.2025",
			"Обратный билет"
		],
		money: "На границе могут запросить подтверждение средств (ориентир — от $700 на человека).",
		src: [{
			label: "Иммиграционное бюро Таиланда (TDAC)",
			url: "https://tdac.immigration.go.th"
		}]
	},
	"Индонезия": {
		status: "Виза по прибытии",
		days: 30,
		checked: CHECKED,
		summary: "Виза по прибытии (VOA) или заранее онлайн (e-VOA) на 30 дней, продлевается один раз ещё на 30.",
		must: [
			"Загранпаспорт 6 мес.",
			"VOA $35 / 500 000 IDR",
			"Декларация All Indonesia (за 3 дня до прилёта)",
			"Туристический сбор Love Bali 150 000 IDR — для Бали"
		],
		src: [{
			label: "Иммиграция Индонезии (e-VOA)",
			url: "https://evisa.imigrasi.go.id"
		}, {
			label: "All Indonesia",
			url: "https://allindonesia.imigrasi.go.id"
		}]
	},
	"Вьетнам": {
		status: "Безвизово",
		days: 45,
		checked: CHECKED,
		summary: "Безвизовый въезд до 45 дней. Дольше — электронная виза на 90 дней ($25 однократная, $50 многократная, ~3 рабочих дня).",
		must: ["Загранпаспорт 6 мес.", "Обратный билет"],
		tip: "e-Visa подавайте минимум за 2 недели: в Тет и на 30 апреля сроки растягиваются. Подать можно только находясь вне Вьетнама.",
		src: [{
			label: "Официальный портал e-Visa",
			url: "https://evisa.gov.vn"
		}]
	},
	"Китай": {
		status: "Безвизово",
		days: 30,
		checked: CHECKED,
		summary: "Безвизовый въезд до 30 дней для туризма, бизнеса, визитов к родственникам и транзита. Режим продлён до 31 декабря 2027 года.",
		must: [
			"Обычный загранпаспорт (рекомендуется 6 мес.)",
			"Электронная въездная карта (можно заполнить заранее)",
			"Регистрация по месту пребывания в течение суток — отель делает сам"
		],
		tip: "Гонконг (до 14 дней) и Макао (до 30 дней) — отдельные безвизовые режимы.",
		src: [{
			label: "Посольство КНР в РФ",
			url: "http://ru.china-embassy.gov.cn"
		}]
	},
	"Япония": {
		status: "Виза обязательна",
		visaType: "Краткосрочная туристическая",
		days: 90,
		checked: CHECKED,
		summary: "Виза нужна всегда, безвизового въезда нет. Консульский сбор для россиян не взимается — платится только сервисный сбор визового центра (~970 ₽).",
		must: [
			"Загранпаспорт",
			"Анкета на английском или японском",
			"Фото 35×45 мм",
			"Программа пребывания по дням",
			"Бронь отеля и билетов",
			"Справка с работы",
			"Выписка со счёта"
		],
		tip: "С 12 февраля 2026 года документы принимают визовые центры VFS в Москве (Олимпийский пр-т, 16с5) и Санкт-Петербурге (Стремянная, 21/5), посольство напрямую больше не принимает. Электронной визы для россиян нет.",
		processing: "от 10 рабочих дней",
		src: [{
			label: "Посольство Японии в РФ",
			url: "https://www.ru.emb-japan.go.jp"
		}]
	},
	"Южная Корея": {
		status: "Безвизово (нужно K-ETA)",
		days: 60,
		checked: CHECKED,
		summary: "Безвизовый въезд до 60 дней подряд и не более 90 дней за 180. Нужно электронное разрешение K-ETA.",
		must: [
			"Загранпаспорт",
			"K-ETA — оформить минимум за 72 часа до вылета",
			"Сбор ~10 000 вон",
			"Фото и скан паспорта"
		],
		tip: "K-ETA действует 3 года и допускает многократный въезд. При отказе можно подать снова — до трёх попыток за полгода.",
		src: [{
			label: "Официальный портал K-ETA",
			url: "https://www.k-eta.go.kr"
		}]
	},
	"Северная Корея": {
		status: "Виза обязательна",
		visaType: "Туристическая, только в составе группы",
		days: 30,
		checked: CHECKED,
		summary: "Самостоятельный туризм невозможен. Поездка оформляется только через аккредитованного туроператора, который получает разрешение и визу.",
		warn: "Направление с особым режимом: маршрут согласован заранее, передвижение только с гидами, есть жёсткие ограничения на технику, съёмку и связь. Требования меняются — сверяйтесь с туроператором.",
		must: [
			"Оформление через аккредитованного туроператора",
			"Загранпаспорт",
			"Анкета через оператора",
			"Согласованная программа поездки"
		],
		src: [{
			label: "Посольство КНДР в РФ",
			url: "http://www.rf.mfa.gov.kp"
		}]
	},
	"Шри-Ланка": {
		status: "Разрешение ETA",
		days: 30,
		checked: "2026-09-08",
		summary: "Оформите туристическое разрешение ETA до поездки. Для граждан России предусмотрено бесплатное ETA на 30 дней; бесплатность не отменяет оформление разрешения.",
		must: [
			"Проверить срок действия загранпаспорта",
			"Оформить ETA на официальном сайте",
			"Обратный билет"
		],
		warn: "Оформляйте только на eta.gov.lk — платные сайты-двойники не имеют отношения к правительству.",
		src: [{
			label: "Официальный сайт ETA",
			url: "https://eta.gov.lk"
		}]
	},
	"Мальдивы": {
		status: "Безвизово",
		days: 30,
		checked: CHECKED,
		summary: "Бесплатная виза по прибытии на 30 дней.",
		must: [
			"Загранпаспорт 6 мес.",
			"IMUGA Traveller Declaration — в течение 96 часов до вылета",
			"Подтверждение брони отеля",
			"Обратный билет"
		],
		src: [{
			label: "IMUGA (декларация)",
			url: "https://imuga.immigration.gov.mv"
		}]
	},
	"Индия": {
		status: "Электронная виза",
		days: 30,
		checked: CHECKED,
		summary: "Нужна e-Visa, оформляется онлайн заранее, обычно 3–5 рабочих дней.",
		must: [
			"Загранпаспорт 6 мес. и 2 чистые страницы",
			"Фото и скан паспорта",
			"Обратный билет",
			"Визовый сбор — оплата картой"
		],
		warn: "Оформляйте только на indianvisaonline.gov.in — посреднические сайты берут наценку.",
		src: [{
			label: "Официальный портал e-Visa Индии",
			url: "https://indianvisaonline.gov.in"
		}]
	},
	"ОАЭ": {
		status: "Безвизово",
		days: 90,
		checked: CHECKED,
		summary: "Безвизовый штамп на 90 дней в течение 180-дневного периода.",
		must: ["Загранпаспорт 6 мес.", "Обратный билет и бронь жилья (могут спросить)"],
		tip: "Единую визу стран Залива (GCC Unified Visa) на 6 стран запускают поэтапно — пилот ожидается в конце 2026 года.",
		src: [{
			label: "ICP — миграционная служба ОАЭ",
			url: "https://icp.gov.ae"
		}]
	},
	"Катар": {
		status: "Безвизово",
		days: 90,
		checked: CHECKED,
		summary: "Безвизовый въезд до 90 дней.",
		must: ["Загранпаспорт 6 мес.", "Обратный билет и подтверждение проживания"],
		src: [{
			label: "МВД Катара",
			url: "https://portal.moi.gov.qa"
		}]
	},
	"Саудовская Аравия": {
		status: "Безвизово",
		days: 90,
		checked: CHECKED,
		summary: "Безвизовый въезд до 90 дней.",
		must: [
			"Загранпаспорт 6 мес.",
			"Медицинская страховка",
			"Подтверждение проживания"
		],
		tip: "Для паломничества (хадж и умра) действует отдельный порядок оформления.",
		src: [{
			label: "Visit Saudi",
			url: "https://www.visitsaudi.com"
		}]
	},
	"Оман": {
		status: "Безвизово",
		days: 30,
		checked: CHECKED,
		summary: "Безвизовый въезд до 30 дней. При необходимости оформляется e-Visa на сайте полиции Омана.",
		must: [
			"Загранпаспорт 6 мес.",
			"Обратный билет",
			"Бронь жилья"
		],
		src: [{
			label: "Royal Oman Police — визы",
			url: "https://evisa.rop.gov.om"
		}]
	},
	"Бахрейн": {
		status: "Безвизово",
		days: 14,
		checked: CHECKED,
		summary: "Безвизовый въезд до 14 дней. По оформленной заранее многократной визе — до 30 дней.",
		must: [
			"Загранпаспорт 6 мес.",
			"Обратный билет",
			"Бронь жилья"
		],
		src: [{
			label: "eVisa Бахрейна",
			url: "https://www.evisa.gov.bh"
		}]
	},
	"Кувейт": {
		status: "Электронная виза",
		days: 90,
		checked: CHECKED,
		summary: "Нужна виза. Для россиян доступна электронная виза, оформляется онлайн заранее.",
		must: [
			"Загранпаспорт 6 мес.",
			"e-Visa",
			"Обратный билет",
			"Бронь жилья"
		],
		warn: "Условия въезда меняются — сверьтесь с официальным порталом перед покупкой билетов.",
		src: [{
			label: "eVisa Кувейта",
			url: "https://evisa.moi.gov.kw"
		}]
	},
	"Турция": {
		status: "Безвизово",
		days: 90,
		checked: CHECKED,
		summary: "Безвизовый въезд до 90 дней в течение 180 дней (для туристических поездок — до 60 дней подряд).",
		must: ["Загранпаспорт, действительный минимум 120 дней с даты въезда", "Обратный билет и бронь жилья (могут спросить)"],
		src: [{
			label: "МИД Турции",
			url: "https://www.mfa.gov.tr"
		}]
	},
	"Египет": {
		status: "Виза по прибытии",
		days: 30,
		checked: CHECKED,
		summary: "Виза по прибытии или e-Visa заранее. С 01.03.2026 сбор в аэропортах Каира, Хургады и Средиземноморья — $30.",
		must: [
			"Загранпаспорт 6 мес.",
			"Визовый сбор наличными долларами (без сдачи)",
			"Миграционная карта"
		],
		tip: "Только Шарм-эль-Шейх и Синай до 15 дней — бесплатный «синайский штамп». При выезде за пределы Синая (например, экскурсия в Каир) нужна полная виза.",
		src: [{
			label: "Портал e-Visa Египта",
			url: "https://visa2egypt.gov.eg"
		}]
	},
	"Танзания (Занзибар)": {
		status: "Виза обязательна",
		visaType: "Туристическая",
		days: 90,
		checked: CHECKED,
		summary: "Виза оформляется онлайн (e-Visa) заранее или по прибытии в аэропортах Занзибара, Дар-эс-Салама и Килиманджаро. Стоимость — около $50.",
		must: [
			"Загранпаспорт 6 мес. и 2 чистые страницы",
			"e-Visa или виза по прибытии ($50)",
			"Обратный билет",
			"Медицинская страховка обязательна для Занзибара — только от местной государственной компании"
		],
		warn: "С 01.10.2024 для Занзибара обязательна страховка местного государственного страховщика — оформляется отдельно, российский полис не подходит.",
		tip: "Отдельной «занзибарской» визы нет: танзанийская виза действует и на материке, и на острове.",
		src: [{
			label: "Иммиграция Танзании (e-Visa)",
			url: "https://visa.immigration.go.tz"
		}]
	},
	"ЮАР": {
		status: "Безвизово",
		days: 90,
		checked: CHECKED,
		summary: "Безвизовый въезд для туристических поездок до 90 дней.",
		must: [
			"Загранпаспорт (действителен 30 дней после выезда, 2 чистые страницы)",
			"Обратный билет",
			"Подтверждение проживания и средств"
		],
		tip: "При поездке с детьми могут запросить свидетельство о рождении с переводом и согласие второго родителя.",
		src: [{
			label: "МВД ЮАР",
			url: "https://www.dha.gov.za"
		}]
	},
	"Австралия": {
		status: "Виза обязательна",
		visaType: "Visitor visa (subclass 600)",
		days: 90,
		checked: CHECKED,
		summary: "Нужна виза посетителя, подаётся онлайн через ImmiAccount. Безвизового въезда и ETA для россиян нет.",
		warn: "Посольство в России визы не оформляет — заявление подаётся онлайн, документы рассматривает зарубежный офис. Сроки плавающие, закладывайте несколько месяцев.",
		must: [
			"Загранпаспорт",
			"Онлайн-заявление через ImmiAccount",
			"Выписка со счёта",
			"Справка с работы",
			"Маршрут, брони и обратный билет",
			"Медстраховка",
			"Возможен запрос биометрии и медосмотра"
		],
		src: [{
			label: "Департамент внутренних дел Австралии",
			url: "https://immi.homeaffairs.gov.au"
		}]
	},
	"Грузия": {
		status: "Безвизово",
		days: 365,
		checked: CHECKED,
		summary: "Безвизовый въезд до 1 года.",
		must: ["Загранпаспорт", "Обратный билет и бронь жилья (могут спросить)"],
		src: [{
			label: "МВД Грузии",
			url: "https://info.police.ge"
		}]
	},
	"Армения": {
		status: "Безвизово",
		days: 180,
		checked: CHECKED,
		summary: "Безвизовый въезд до 180 дней в году. Можно въехать по внутреннему паспорту РФ.",
		must: ["Загранпаспорт или паспорт РФ"],
		src: [{
			label: "МИД Армении",
			url: "https://www.mfa.am"
		}]
	},
	"Казахстан": {
		status: "Безвизово",
		days: 90,
		checked: CHECKED,
		summary: "Безвизовый въезд до 90 дней. Можно въехать по внутреннему паспорту РФ.",
		must: ["Загранпаспорт или паспорт РФ", "Регистрация при пребывании свыше 30 дней"],
		src: [{
			label: "МИД Казахстана",
			url: "https://www.gov.kz/memleket/entities/mfa"
		}]
	},
	"Куба": {
		status: "Безвизово",
		days: 90,
		checked: CHECKED,
		summary: "Безвизовый въезд до 90 дней.",
		must: [
			"Загранпаспорт",
			"Медицинская страховка — обязательна",
			"Электронная форма D'Viajeros (за 72 часа до вылета)"
		],
		src: [{
			label: "D'Viajeros",
			url: "https://dviajeros.mitrans.gob.cu"
		}]
	}
};
const TRIP_TYPE = "short_private_trip";
const TRIP_TYPE_LABEL = "Туризм и частная поездка";
const ENTRY_MODE_LABEL = {
	none: "Виза не требуется",
	eta: "Электронное разрешение",
	evisa: "Электронная виза",
	voa: "Виза по прибытии",
	consular_visa: "Консульская виза",
	declaration: "Въездная декларация"
};
const ITEM_DESC = {
	passport_valid: {
		what: "Загранпаспорт с достаточным сроком действия",
		why: "Большинство стран не впустят, если паспорт истекает раньше чем через 6 месяцев после возвращения. Авиакомпания может не пустить на рейс.",
		cost: "бесплатно (проверка)",
		days: "замена — до 1 месяца"
	},
	return_ticket: {
		what: "Билет обратно или в третью страну",
		why: "На границе и при посадке могут попросить доказать, что вы не остаётесь. Без него бывает отказ во въезде.",
		cost: "стоимость билета",
		days: "сразу"
	},
	stay_proof: {
		what: "Бронь отеля или адрес проживания",
		why: "Пограничник спрашивает, где вы будете жить. Нужен адрес — он же вписывается в анкеты и декларации.",
		cost: "по тарифу отеля",
		days: "сразу"
	},
	photo: {
		what: "Фотография по требованиям консульства",
		why: "Вклеивается в анкету. Селфи и фото с телефона не принимают — нужен нужный размер, фон и свежесть съёмки.",
		cost: "300–800 ₽",
		days: "в день обращения"
	},
	work_ref: {
		what: "Справка с места работы",
		why: "Показывает консульству, что у вас есть работа и вы вернётесь. Без неё резко растёт риск отказа.",
		cost: "бесплатно",
		days: "1–3 рабочих дня"
	},
	bank_ref: {
		what: "Выписка с банковского счёта",
		why: "Подтверждает, что вам хватит денег на поездку. Смотрят и сумму, и историю движения средств.",
		cost: "бесплатно",
		days: "от 1 дня"
	},
	ins: {
		what: "Медицинская страховка",
		why: "Обязательна для визы, покрытие от €30 000. Без неё документы не примут.",
		cost: "от 1 500 ₽",
		days: "сразу онлайн"
	},
	jp_form: {
		what: "Официальная визовая анкета Японии",
		why: "Основной документ заявления. Заполняется латиницей, ошибки в датах и именах — причина возврата.",
		cost: "консульский сбор не взимается",
		days: "рассмотрение от 10 рабочих дней"
	},
	jp_schedule: {
		what: "Программа пребывания по дням",
		why: "Япония требует расписанный маршрут: даты, города, где ночуете. Без него анкету не примут.",
		cost: "бесплатно",
		days: "заполняется сразу"
	},
	tdac: {
		what: "Электронная карта прибытия Таиланда",
		why: "Обязательна с мая 2025. Без QR-кода не пройти паспортный контроль.",
		cost: "бесплатно",
		days: "открывается за 3 дня до прилёта"
	},
	evisa_id: {
		what: "Виза Индонезии по прибытии",
		why: "Без неё не пустят в страну. Дешевле и быстрее оформить заранее онлайн, чем стоять в очереди в аэропорту.",
		cost: "$35 / 500 000 IDR",
		days: "онлайн — за минуты"
	},
	ecd: {
		what: "Таможенная декларация All Indonesia",
		why: "Обязательна для всех прибывающих. Даёт QR-код для таможни.",
		cost: "бесплатно",
		days: "за 3 дня до прилёта"
	},
	eta: {
		what: "Разрешение на въезд ETA",
		why: "Туристическое разрешение оформляется до поездки на официальном сайте.",
		cost: "бесплатно для россиян",
		days: "обычно до 1 дня"
	},
	imuga: {
		what: "Декларация IMUGA",
		why: "Обязательна для въезда на Мальдивы. Заполняется в течение 96 часов до вылета.",
		cost: "бесплатно",
		days: "за 96 часов до вылета"
	},
	schengen: {
		what: "Анкета на шенгенскую визу",
		why: "Основное заявление. Подаётся в визовый центр вместе с полным пакетом.",
		cost: "€90 + сервисный сбор",
		days: "7–60 дней в зависимости от страны"
	},
	keta: {
		what: "Разрешение K-ETA",
		why: "Без него не посадят на рейс в Корею. Действует 3 года.",
		cost: "~10 000 вон",
		days: "оформить за 72 часа до вылета"
	},
	ds160: {
		what: "Анкета DS-160",
		why: "Заполняется онлайн до записи на собеседование. Без неё не назначат интервью.",
		cost: "консульский сбор оплачивается отдельно",
		days: "заполняется за 1–2 часа"
	},
	uk_form: {
		what: "Онлайн-заявление на gov.uk",
		why: "Основная заявка. После неё нужно сдать биометрию за рубежом.",
		cost: "по тарифу gov.uk",
		days: "рассмотрение от 3 недель"
	},
	imm5257: {
		what: "Анкета IMM5257 в личном кабинете IRCC",
		why: "Подаётся полностью онлайн. После одобрения паспорт отправляется в визовый центр за границей.",
		cost: "100 CAD + 85 CAD биометрия",
		days: "от 2 недель до 3 месяцев"
	},
	au_600: {
		what: "Заявление subclass 600",
		why: "Подаётся онлайн через ImmiAccount. Могут запросить медосмотр и биометрию.",
		cost: "по тарифу ImmiAccount",
		days: "несколько месяцев"
	},
	cy_form: {
		what: "Кипрская визовая анкета",
		why: "Нужна, если нет действующей двукратной шенгенской визы.",
		cost: "уточняется в консульстве",
		days: "обычно до 2 недель"
	},
	in_evisa: {
		what: "Электронная виза Индии",
		why: "Без неё не пустят. Оформляется только на официальном портале.",
		cost: "визовый сбор на сайте",
		days: "3–5 рабочих дней"
	},
	tz_evisa: {
		what: "Виза Танзании",
		why: "Нужна для въезда, действует и на Занзибаре.",
		cost: "$50",
		days: "онлайн до 10 дней или по прилёте"
	},
	tz_ins: {
		what: "Страховка местного страховщика Занзибара",
		why: "Обязательна с октября 2024. Российский полис не подходит — нужен именно местный.",
		cost: "около $44",
		days: "оформляется онлайн"
	},
	eg_visa: {
		what: "Виза Египта",
		why: "Нужна для въезда, кроме Шарм-эль-Шейха до 15 дней.",
		cost: "$30 наличными",
		days: "по прилёте или онлайн"
	},
	cn_card: {
		what: "Электронная въездная карта Китая",
		why: "Ускоряет прохождение границы, можно заполнить заранее.",
		cost: "бесплатно",
		days: "заранее или на границе"
	},
	cu_dviajeros: {
		what: "Форма D'Viajeros",
		why: "Обязательная миграционная форма Кубы, даёт QR-код.",
		cost: "бесплатно",
		days: "за 72 часа до вылета"
	},
	cu_ins: {
		what: "Медицинская страховка",
		why: "На Кубе обязательна, её проверяют при въезде.",
		cost: "от 1 500 ₽",
		days: "сразу онлайн"
	},
	kw_evisa: {
		what: "Электронная виза Кувейта",
		why: "Нужна для въезда, оформляется заранее онлайн.",
		cost: "визовый сбор на сайте",
		days: "несколько дней"
	},
	dk_faroe: {
		what: "Датская виза с пометкой о Фарерах",
		why: "Шенгенская виза на Фарерах не действует — нужна отдельная. Дания не принимает документы в России.",
		cost: "€90",
		days: "зависит от страны подачи"
	},
	kp_tour: {
		what: "Оформление через туроператора",
		why: "Самостоятельная подача невозможна — визу получает аккредитованный оператор.",
		cost: "в составе тура",
		days: "уточняется у оператора"
	}
};
const BASE_ITEMS = [
	{
		id: "passport_valid",
		name: "Проверить срок действия паспорта",
		kind: "check"
	},
	{
		id: "return_ticket",
		name: "Обратный билет",
		kind: "check"
	},
	{
		id: "stay_proof",
		name: "Подтверждение проживания",
		kind: "check"
	}
];
const CI = (entryMode, supportLevel, items, extra) => ({
	tripType: TRIP_TYPE,
	entryMode,
	supportLevel,
	purposes: ["tourism"],
	defaultPurpose: "tourism",
	items: items || [],
	...extra || {}
});
const COUNTRY_CFG = {
	"Таиланд": CI("declaration", "guided_form", [{
		id: "tdac",
		name: "Карта прибытия TDAC",
		kind: "form"
	}, ...BASE_ITEMS], { note: "TDAC открывается за 3 дня до прилёта — раньше заполнить нельзя." }),
	"Индонезия": CI("voa", "guided_form", [
		{
			id: "evisa_id",
			name: "Виза по прибытии (e-VOA)",
			kind: "form"
		},
		{
			id: "ecd",
			name: "Декларация All Indonesia",
			kind: "external"
		},
		...BASE_ITEMS
	], { note: "Для Бали дополнительно оплачивается сбор Love Bali." }),
	"Шри-Ланка": CI("eta", "guided_form", [{
		id: "eta",
		name: "Разрешение ETA",
		kind: "form"
	}, ...BASE_ITEMS]),
	"Мальдивы": CI("declaration", "guided_form", [{
		id: "imuga",
		name: "Декларация IMUGA",
		kind: "form"
	}, ...BASE_ITEMS]),
	"Япония": CI("consular_visa", "guided_form", [
		{
			id: "jp_form",
			name: "Визовая анкета",
			kind: "form"
		},
		{
			id: "jp_schedule",
			name: "Программа пребывания по дням",
			kind: "form"
		},
		{
			id: "work_ref",
			name: "Справка с работы",
			kind: "request"
		},
		{
			id: "bank_ref",
			name: "Выписка со счёта",
			kind: "request"
		},
		{
			id: "photo",
			name: "Фото 45×45 мм",
			kind: "check"
		},
		...BASE_ITEMS
	], {
		purposes: ["tourism", "private_visit"],
		note: "Документы принимают визовые центры VFS в Москве и Санкт-Петербурге. Консульский сбор не взимается."
	}),
	"Европа (Шенген)": CI("consular_visa", "personalized_checklist", [
		{
			id: "schengen",
			name: "Шенгенская анкета",
			kind: "external"
		},
		{
			id: "work_ref",
			name: "Справка с работы",
			kind: "request"
		},
		{
			id: "bank_ref",
			name: "Выписка со счёта за 3 месяца",
			kind: "request"
		},
		{
			id: "ins",
			name: "Страховка от €30 000",
			kind: "external"
		},
		{
			id: "photo",
			name: "Фото 35×45 мм",
			kind: "check"
		},
		...BASE_ITEMS
	], { purposes: ["tourism", "private_visit"] }),
	"Великобритания": CI("consular_visa", "personalized_checklist", [
		{
			id: "uk_form",
			name: "Онлайн-анкета на gov.uk",
			kind: "external"
		},
		{
			id: "work_ref",
			name: "Справка с работы",
			kind: "request"
		},
		{
			id: "bank_ref",
			name: "Выписка за 6 месяцев",
			kind: "request"
		},
		...BASE_ITEMS
	], { purposes: ["tourism", "private_visit"] }),
	"США": CI("consular_visa", "personalized_checklist", [
		{
			id: "ds160",
			name: "Анкета DS-160",
			kind: "external"
		},
		{
			id: "work_ref",
			name: "Справка с работы",
			kind: "request"
		},
		{
			id: "bank_ref",
			name: "Выписка со счёта",
			kind: "request"
		},
		{
			id: "photo",
			name: "Фото 5×5 см",
			kind: "check"
		},
		...BASE_ITEMS
	], { purposes: ["tourism", "private_visit"] }),
	"Канада": CI("consular_visa", "personalized_checklist", [
		{
			id: "imm5257",
			name: "Анкета IMM5257 (IRCC)",
			kind: "external"
		},
		{
			id: "work_ref",
			name: "Справка с работы",
			kind: "request"
		},
		{
			id: "bank_ref",
			name: "Выписка со счёта",
			kind: "request"
		},
		...BASE_ITEMS
	], { purposes: ["tourism", "private_visit"] }),
	"Австралия": CI("consular_visa", "personalized_checklist", [
		{
			id: "au_600",
			name: "Заявление subclass 600 (ImmiAccount)",
			kind: "external"
		},
		{
			id: "work_ref",
			name: "Справка с работы",
			kind: "request"
		},
		{
			id: "bank_ref",
			name: "Выписка со счёта",
			kind: "request"
		},
		...BASE_ITEMS
	], { purposes: ["tourism", "private_visit"] }),
	"Кипр": CI("consular_visa", "personalized_checklist", [
		{
			id: "cy_form",
			name: "Кипрская визовая анкета",
			kind: "external"
		},
		{
			id: "work_ref",
			name: "Справка с работы",
			kind: "request"
		},
		{
			id: "bank_ref",
			name: "Выписка со счёта",
			kind: "request"
		},
		...BASE_ITEMS
	], { purposes: ["tourism", "private_visit"] }),
	"Фарерские острова": CI("consular_visa", "information_only", [{
		id: "dk_faroe",
		name: "Датская виза с пометкой о Фарерах",
		kind: "external"
	}, ...BASE_ITEMS]),
	"Северная Корея": CI("consular_visa", "information_only", [{
		id: "kp_tour",
		name: "Оформление через туроператора",
		kind: "external"
	}, ...BASE_ITEMS]),
	"Танзания (Занзибар)": CI("evisa", "personalized_checklist", [
		{
			id: "tz_evisa",
			name: "e-Visa Танзании ($50)",
			kind: "external"
		},
		{
			id: "tz_ins",
			name: "Страховка местного страховщика (Занзибар)",
			kind: "external"
		},
		...BASE_ITEMS
	]),
	"Индия": CI("evisa", "personalized_checklist", [
		{
			id: "in_evisa",
			name: "e-Visa Индии",
			kind: "external"
		},
		{
			id: "photo",
			name: "Фото и скан паспорта",
			kind: "check"
		},
		...BASE_ITEMS
	]),
	"Кувейт": CI("evisa", "personalized_checklist", [{
		id: "kw_evisa",
		name: "e-Visa Кувейта",
		kind: "external"
	}, ...BASE_ITEMS]),
	"Египет": CI("voa", "personalized_checklist", [{
		id: "eg_visa",
		name: "Виза по прибытии или e-Visa",
		kind: "external"
	}, ...BASE_ITEMS], { note: "Для Шарм-эль-Шейха до 15 дней — бесплатный синайский штамп." }),
	"Южная Корея": CI("eta", "personalized_checklist", [{
		id: "keta",
		name: "Разрешение K-ETA",
		kind: "external"
	}, ...BASE_ITEMS]),
	"Куба": CI("none", "personalized_checklist", [
		{
			id: "cu_dviajeros",
			name: "Форма D'Viajeros",
			kind: "external"
		},
		{
			id: "cu_ins",
			name: "Медицинская страховка (обязательна)",
			kind: "external"
		},
		...BASE_ITEMS
	]),
	"Китай": CI("none", "personalized_checklist", [{
		id: "cn_card",
		name: "Электронная въездная карта",
		kind: "external"
	}, ...BASE_ITEMS])
};
const SCHENGEN_LIST = [
	"Венгрия",
	"Греция",
	"Франция",
	"Испания",
	"Италия",
	"Австрия",
	"Хорватия",
	"Португалия",
	"Швейцария",
	"Германия",
	"Швеция",
	"Словения",
	"Словакия",
	"Дания",
	"Исландия"
];
for (const c of SCHENGEN_LIST) COUNTRY_CFG[c] = {
	...COUNTRY_CFG["Европа (Шенген)"],
	schengenCountry: true
};
for (const c of [
	"Таиланд",
	"Вьетнам",
	"ОАЭ",
	"Катар",
	"Саудовская Аравия",
	"Оман",
	"Бахрейн",
	"Турция",
	"ЮАР",
	"Грузия",
	"Армения",
	"Казахстан"
]) {
	if (!COUNTRY_CFG[c]) COUNTRY_CFG[c] = CI("none", "personalized_checklist", [...BASE_ITEMS]);
}
function countryCfg(country) {
	const fallback = COUNTRY_CFG[country] || CI("none", "information_only", [...BASE_ITEMS]);
	const remote = visaRulesRemote()[country];
	const cfg = remote && remote.countryCfg && typeof remote.countryCfg === "object" ? remote.countryCfg : remote && typeof remote === "object" && (remote.entryMode || remote.supportLevel || Array.isArray(remote.items)) ? remote : null;
	if (!cfg) return fallback;
	return {
		...fallback,
		...cfg,
		items: Array.isArray(cfg.items) ? cfg.items : fallback.items,
		purposes: Array.isArray(cfg.purposes) ? cfg.purposes : fallback.purposes
	};
}
const SUPPORT_LABEL = {
	information_only: {
		txt: "Справка и требования",
		col: "#8a90b8"
	},
	personalized_checklist: {
		txt: "Персональный комплект",
		col: "#48dcdc"
	},
	guided_form: {
		txt: "Пошаговое заполнение",
		col: "#39d98a"
	},
	full_preparation: {
		txt: "Полная подготовка",
		col: "#39d98a"
	}
};
const PURPOSE_LABEL = {
	tourism: "Отпуск",
	private_visit: "Посещение друзей или родственников",
	none: "Не требуется указывать"
};
const REQUEST_DOCS = {
	work_ref: {
		id: "work_ref",
		name: "Справка с места работы",
		kind: "request",
		country: "Европа (Шенген)",
		checked: CHECKED,
		who: "Бухгалтерия или отдел кадров вашего работодателя",
		how: "Напишите заявление или запрос в свободной форме — обычно готовят 1–3 рабочих дня. Просите на фирменном бланке с подписью руководителя и печатью (если организация её использует).",
		deadline: "Справка должна быть свежей: большинство консульств принимают документ не старше 1 месяца на дату подачи.",
		must: [
			"Фирменный бланк с реквизитами, адресом и телефоном организации",
			"Должность и дата приёма на работу",
			"Размер оклада (за последние 6 месяцев или средний в месяц)",
			"Фраза о сохранении рабочего места и зарплаты на время отпуска",
			"Даты отпуска — должны совпадать с датами поездки",
			"Подпись руководителя и главного бухгалтера, печать при наличии",
			"Исходящий номер и дата выдачи"
		],
		template: `Справка выдана [ФИО полностью], [дата рождения], в том, что он(а) работает в [полное название организации] с [дата приёма] по настоящее время в должности [должность].

Средняя заработная плата за последние 6 месяцев составляет [сумма] рублей в месяц.

На период с [дата начала] по [дата окончания] [ФИО] предоставляется ежегодный оплачиваемый отпуск с сохранением рабочего места и заработной платы.

Справка выдана для предоставления в консульство [страна].

Руководитель организации ______________ / [ФИО] /
Главный бухгалтер ______________ / [ФИО] /
Дата выдачи: [дата]   Исходящий №: [номер]`,
		tips: [
			"ИП прикладывают свидетельство о регистрации и налоговую декларацию вместо справки.",
			"Самозанятые — справку о постановке на учёт и справку о доходах из приложения «Мой налог».",
			"Студенты и пенсионеры — справку из учебного заведения или пенсионное удостоверение плюс спонсорское письмо."
		]
	},
	bank_ref: {
		id: "bank_ref",
		name: "Выписка с банковского счёта",
		kind: "request",
		country: "Европа (Шенген)",
		checked: CHECKED,
		who: "Ваш банк — отделение или онлайн-банк",
		how: "В большинстве банков выписку можно заказать в приложении с электронной подписью банка. Для консульств чаще нужна именно официальная выписка с печатью или с квалифицированной подписью, а не скриншот.",
		deadline: "Выписка должна быть выдана не ранее чем за 1 месяц до подачи.",
		must: [
			"Движение средств за последние 3 месяца",
			"Остаток на счёте на дату выдачи",
			"ФИО владельца счёта",
			"Реквизиты банка, печать или электронная подпись"
		],
		tips: [
			"Ориентир по сумме — от €60–130 на каждый день поездки, но лучше показать запас в 1,5–2 раза больше минимума.",
			"Резкое пополнение счёта прямо перед подачей выглядит подозрительно: важна история движения средств.",
			"Карты российских банков за рубежом не работают — некоторые консульства просят показать и наличные или карту иностранного банка."
		]
	},
	sponsor: {
		id: "sponsor",
		name: "Спонсорское письмо",
		kind: "request",
		country: "Европа (Шенген)",
		checked: CHECKED,
		who: "Спонсор — близкий родственник (супруг, родитель, взрослый ребёнок)",
		how: "Пишется в свободной форме от руки или на компьютере, подпись спонсора обязательна. Нотариальное заверение обычно не требуется, но некоторые консульства просят.",
		deadline: "Прикладывается вместе с документами спонсора — его справкой с работы и выпиской со счёта.",
		must: [
			"ФИО и паспортные данные спонсора",
			"ФИО и паспортные данные того, кого спонсируют",
			"Степень родства",
			"Обязательство оплатить поездку",
			"Страна и даты поездки",
			"Подпись и дата",
			"Копия паспорта спонсора и документ о родстве (свидетельство о рождении или браке)"
		],
		template: `Я, [ФИО спонсора полностью], паспорт [серия номер], выдан [кем и когда], проживающий(ая) по адресу [адрес],

настоящим подтверждаю, что беру на себя все расходы, связанные с поездкой моего(ей) [степень родства: сына / дочери / супруги] [ФИО полностью], [дата рождения], паспорт [серия номер],

в [страна поездки] в период с [дата начала] по [дата окончания].

Обязуюсь оплатить проезд, проживание, питание и медицинское обслуживание в течение всего срока поездки.

Дата: [дата]        Подпись: ______________ / [ФИО] /`,
		tips: ["Спонсорское письмо обязательно для детей, студентов, пенсионеров и неработающих.", "К письму всегда прикладывают финансовые документы самого спонсора."]
	}
};
const DOC_INFO = {
	pass6: {
		type: "info",
		desc: "Проверьте срок действия загранпаспорта: для большинства стран — минимум 6 месяцев после даты возвращения.",
		req: ["Загранпаспорт"],
		links: []
	},
	ins: {
		type: "online",
		desc: "Медицинская страховка на весь срок поездки. Оформляется онлайн за несколько минут.",
		req: ["Паспортные данные", "Даты поездки"],
		links: [{
			label: "Оформить страховку",
			url: ""
		}]
	},
	evisa_id: {
		type: "online",
		desc: "Электронная виза Индонезии (e-VOA). Заполняется онлайн, понадобится оплата картой.",
		req: [
			"Скан загранпаспорта",
			"Фото",
			"Обратный билет"
		],
		links: [{
			label: "Официальный сайт eVisa",
			url: "https://evisa.imigrasi.go.id"
		}]
	},
	ecd: {
		type: "online",
		desc: "Электронная таможенная декларация Индонезии. Доступна не раньше чем за 3 дня до прилёта.",
		req: ["Данные рейса", "Загранпаспорт"],
		links: [{
			label: "Сайт All Indonesia",
			url: "https://allindonesia.imigrasi.go.id"
		}]
	},
	tdac: {
		type: "online",
		desc: "Электронная карта прибытия Таиланда. Открывается за 3 дня до прилёта — раньше заполнить нельзя.",
		req: [
			"Загранпаспорт",
			"Номер рейса",
			"Адрес проживания"
		],
		links: [{
			label: "Официальный сайт TDAC",
			url: "https://tdac.immigration.go.th"
		}]
	},
	imuga: {
		type: "online",
		desc: "Декларация прибытия на Мальдивах. Заполняется онлайн в течение 96 часов до вылета.",
		req: [
			"Загранпаспорт",
			"Данные рейса",
			"Отель"
		],
		links: [{
			label: "Сайт Imuga",
			url: "https://imuga.immigration.gov.mv"
		}]
	},
	jvisa: {
		type: "paper",
		desc: "Консульская виза Японии. Подаётся через визовый центр или консульство, потребуется пакет документов.",
		req: [
			"Загранпаспорт",
			"Анкета",
			"Фото 45×45",
			"Брони билетов и жилья",
			"Справка с работы",
			"Выписка из банка"
		],
		links: [{
			label: "Консульство Японии",
			url: "https://www.ru.emb-japan.go.jp"
		}]
	},
	vjw: {
		type: "online",
		desc: "Visit Japan Web — регистрация для ускоренного прохождения контроля по прилёте.",
		req: ["Загранпаспорт", "Данные рейса"],
		links: [{
			label: "Visit Japan Web",
			url: "https://www.vjw.digital.go.jp"
		}]
	},
	tz_visa: {
		type: "online",
		desc: "Электронная виза Танзании (включая Занзибар).",
		req: [
			"Скан загранпаспорта",
			"Фото",
			"Обратный билет"
		],
		links: [{
			label: "Сайт eVisa Танзании",
			url: "https://visa.immigration.go.tz"
		}]
	},
	vn_evisa: {
		type: "online",
		desc: "Электронная виза Вьетнама.",
		req: ["Скан загранпаспорта", "Фото"],
		links: [{
			label: "Сайт eVisa Вьетнама",
			url: "https://evisa.gov.vn"
		}]
	},
	eta: {
		type: "online",
		desc: "Электронное разрешение на въезд в Шри-Ланку (ETA).",
		req: ["Загранпаспорт", "Данные рейса"],
		links: [{
			label: "Сайт ETA",
			url: "https://eta.gov.lk"
		}]
	},
	mu_form: {
		type: "online",
		desc: "Единая форма въезда на Маврикий (All-in-One). Заполняется онлайн перед вылетом.",
		req: [
			"Загранпаспорт",
			"Данные рейса",
			"Отель"
		],
		links: []
	},
	sc_ta: {
		type: "online",
		desc: "Travel Authorization для въезда на Сейшелы. Оформляется онлайн, есть небольшой сбор.",
		req: [
			"Загранпаспорт",
			"Данные рейса",
			"Отель"
		],
		links: [{
			label: "Сайт Travel Authorization",
			url: "https://seychelles.govtas.com"
		}]
	},
	ph_etd: {
		type: "online",
		desc: "Электронная декларация eTravel для въезда на Филиппины. Бесплатно, за 72 часа до вылета.",
		req: ["Загранпаспорт", "Данные рейса"],
		links: [{
			label: "Сайт eTravel",
			url: "https://etravel.gov.ph"
		}]
	},
	schengen: {
		type: "paper",
		desc: "Анкета на шенгенскую визу. Подаётся в визовый центр вместе с полным пакетом документов — начинайте заранее.",
		req: [
			"Загранпаспорт",
			"Фото 35×45",
			"Страховка от 30 000 €",
			"Брони жилья и билетов",
			"Финансовые гарантии",
			"Справка с работы"
		],
		links: [{
			label: "Правила виз ЕС",
			url: "https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en"
		}]
	},
	kid_birth: {
		type: "info",
		desc: "Оригинал или нотариальная копия свидетельства о рождении — могут спросить на границе.",
		req: ["Свидетельство о рождении"],
		links: []
	},
	kid_consent: {
		type: "paper",
		desc: "Для выезда из РФ с одним родителем согласие второго обычно не требуется. Для визы, въезда в другую страну или поездки без родителей требования проверяются отдельно.",
		req: [
			"Паспортные данные родителей",
			"Данные ребёнка",
			"Нотариус"
		],
		links: []
	},
	eg_voa: {
		type: "info",
		desc: "Виза Египта оформляется по прилёте (марка в аэропорту) за ~25 $. Для Шарм-эль-Шейха до 15 дней действует синайский штамп без визы.",
		req: ["Загранпаспорт", "Наличные $"],
		links: []
	},
	in_evisa: {
		type: "online",
		desc: "Электронная виза Индии. Подаётся онлайн минимум за 4 дня до вылета.",
		req: [
			"Скан загранпаспорта",
			"Фото",
			"Обратный билет"
		],
		links: [{
			label: "Официальный сайт eVisa Индии",
			url: "https://indianvisaonline.gov.in"
		}]
	}
};
const DOC_TYPE_LABEL = {
	online: "онлайн-форма",
	paper: "бумажный документ",
	info: "проверка"
};
const DOC_KW = {
	tdac: "тайская таиланд digital arrival card дак бангкок пхукет самуи",
	evisa_id: "индонезийская индонезия бали evoa evisa виза",
	ecd: "индонезия бали таможенная декларация",
	imuga: "мальдивы мальдивская декларация мале",
	jvisa: "японская япония виза токио",
	vjw: "япония visit japan web токио",
	tz_visa: "танзания занзибар танзанийская виза",
	vn_evisa: "вьетнам вьетнамская виза фукуок",
	eta: "шри-ланка ланкийская коломбо разрешение",
	mu_form: "маврикий форма въезда",
	sc_ta: "сейшелы разрешение",
	ph_etd: "филиппины декларация манила",
	schengen: "шенген шенгенская европа виза анкета франция италия испания",
	work_ref: "справка работа работодатель бухгалтерия зарплата отпуск шенген",
	bank_ref: "выписка банк счёт финансы деньги шенген",
	sponsor: "спонсор спонсорское письмо ребёнок студент пенсионер",
	in_evisa: "индия индийская виза гоа дели",
	eg_voa: "египет египетская виза хургада шарм синай",
	ins: "страховка полис медицинская",
	pass6: "загранпаспорт паспорт срок действия",
	kid_birth: "свидетельство рождение ребёнок дети",
	kid_consent: "согласие выезд ребёнок дети нотариус"
};
const ALL_DOCS = (() => {
	const m = new Map();
	for (const [country, arr] of Object.entries(DOC_MATRIX)) for (const dd of arr) if (!m.has(dd.id)) m.set(dd.id, {
		...dd,
		country,
		kw: DOC_KW[dd.id] || ""
	});
	m.set("schengen", {
		id: "schengen",
		name: "Шенгенская анкета",
		E: 180,
		P: 15,
		country: "Европа (Шенген)",
		kw: DOC_KW.schengen
	});
	for (const r of Object.values(REQUEST_DOCS)) m.set(r.id, {
		id: r.id,
		name: r.name,
		E: 45,
		P: 3,
		country: r.country,
		kw: DOC_KW[r.id] || ""
	});
	for (const k of KID_DOCS) if (!m.has(k.id)) m.set(k.id, {
		...k,
		country: "любая страна",
		kw: DOC_KW[k.id] || ""
	});
	return [...m.values()];
})();
const TR_MAP = {
	"а": "a",
	"б": "b",
	"в": "v",
	"г": "g",
	"д": "d",
	"е": "e",
	"ё": "e",
	"ж": "zh",
	"з": "z",
	"и": "i",
	"й": "i",
	"к": "k",
	"л": "l",
	"м": "m",
	"н": "n",
	"о": "o",
	"п": "p",
	"р": "r",
	"с": "s",
	"т": "t",
	"у": "u",
	"ф": "f",
	"х": "kh",
	"ц": "ts",
	"ч": "ch",
	"ш": "sh",
	"щ": "shch",
	"ъ": "ie",
	"ы": "y",
	"ь": "",
	"э": "e",
	"ю": "iu",
	"я": "ia"
};
const copyText = async (v) => {
	try {
		await navigator.clipboard.writeText(v);
		return true;
	} catch (e) {
		try {
			const ta = document.createElement("textarea");
			ta.value = v;
			document.body.appendChild(ta);
			ta.select();
			document.execCommand("copy");
			ta.remove();
			return true;
		} catch (_) {
			return false;
		}
	}
};
const FW = {
	surname: {
		k: "surname",
		label: "Фамилия (кириллицей, как в паспорте)",
		en: "Surname / Family name",
		type: "name"
	},
	given: {
		k: "given",
		label: "Имя",
		en: "Given name(s)",
		type: "name"
	},
	passport: {
		k: "passport",
		label: "Номер загранпаспорта",
		en: "Passport number",
		type: "up",
		hint: "без пробелов"
	},
	dob: {
		k: "dob",
		label: "Дата рождения",
		en: "Date of birth",
		type: "date"
	},
	arr: {
		k: "arr",
		label: "Дата прилёта",
		en: "Arrival date",
		type: "date"
	},
	flight: {
		k: "flight",
		label: "Номер рейса",
		en: "Flight number",
		type: "up",
		hint: "например SU274"
	},
	email: {
		k: "email",
		label: "Email",
		en: "Email",
		type: "text"
	},
	phone: {
		k: "phone",
		label: "Телефон с кодом страны",
		en: "Phone number",
		type: "text",
		hint: "+7…"
	}
};
const DOC_FIELDS = {
	tdac: [
		FW.surname,
		FW.given,
		FW.passport,
		FW.dob,
		FW.flight,
		FW.arr,
		{
			k: "addr",
			label: "Адрес проживания в Таиланде (отель)",
			en: "Address in Thailand",
			type: "text"
		},
		FW.phone,
		FW.email
	],
	evisa_id: [
		FW.surname,
		FW.given,
		FW.passport,
		FW.dob,
		{
			k: "pexp",
			label: "Срок действия паспорта",
			en: "Passport expiry date",
			type: "date"
		},
		FW.arr,
		{
			k: "addr",
			label: "Адрес в Индонезии (отель)",
			en: "Address in Indonesia",
			type: "text"
		},
		FW.email
	],
	eta: [
		FW.surname,
		FW.given,
		FW.passport,
		FW.dob,
		FW.arr,
		{
			k: "addr",
			label: "Адрес на Шри-Ланке (отель)",
			en: "Address in Sri Lanka",
			type: "text"
		},
		FW.email
	],
	imuga: [
		FW.surname,
		FW.given,
		FW.passport,
		FW.arr,
		FW.flight,
		{
			k: "addr",
			label: "Отель на Мальдивах",
			en: "Accommodation",
			type: "text"
		},
		FW.email
	]
};
const FLD = {
	surname: {
		k: "surname",
		label: "Фамилия (латиницей, как в загранпаспорте)",
		en: "Surname / Family name",
		type: "lat",
		src: "profile.surname",
		req: true
	},
	given: {
		k: "given",
		label: "Имя (латиницей)",
		en: "Given name(s)",
		type: "lat",
		src: "profile.given",
		req: true
	},
	dob: {
		k: "dob",
		label: "Дата рождения",
		en: "Date of birth",
		type: "date",
		src: "profile.dob",
		req: true
	},
	sex: {
		k: "sex",
		label: "Пол",
		en: "Sex",
		type: "radio",
		opts: [["M", "Мужской"], ["F", "Женский"]],
		src: "profile.sex",
		req: true
	},
	nation: {
		k: "nation",
		label: "Гражданство",
		en: "Nationality",
		type: "text",
		src: "profile.nation",
		req: true
	},
	passport: {
		k: "passport",
		label: "Номер загранпаспорта",
		en: "Passport number",
		type: "up",
		hint: "без пробелов",
		src: "profile.passport",
		req: true
	},
	pexp: {
		k: "pexp",
		label: "Паспорт действителен до",
		en: "Passport expiry date",
		type: "date",
		src: "profile.pexp",
		req: true
	},
	email: {
		k: "email",
		label: "Email",
		en: "Email",
		type: "email",
		src: "profile.email",
		req: true
	},
	phone: {
		k: "phone",
		label: "Телефон с кодом страны",
		en: "Phone number",
		type: "phone",
		hint: "+7…",
		src: "profile.phone",
		req: true
	},
	arr: {
		k: "arr",
		label: "Дата прилёта",
		en: "Arrival date",
		type: "date",
		src: "trip.df",
		req: true
	},
	dep: {
		k: "dep",
		label: "Дата вылета обратно",
		en: "Departure date",
		type: "date",
		src: "trip.dt"
	},
	flight: {
		k: "flight",
		label: "Номер рейса прибытия",
		en: "Flight number",
		type: "up",
		hint: "например SU274",
		req: true
	},
	accType: {
		k: "accType",
		label: "Где будете жить?",
		en: "Type of accommodation",
		type: "radio",
		opts: [["hotel", "Отель"], ["private", "У знакомых / аренда"]],
		req: true
	},
	hotelName: {
		k: "hotelName",
		label: "Название отеля",
		en: "Hotel name",
		type: "text",
		req: true,
		when: {
			f: "accType",
			eq: "hotel"
		}
	},
	hotelAddr: {
		k: "hotelAddr",
		label: "Адрес отеля",
		en: "Address",
		type: "text",
		req: true,
		when: {
			f: "accType",
			eq: "hotel"
		}
	},
	hostName: {
		k: "hostName",
		label: "Имя принимающей стороны",
		en: "Host name",
		type: "text",
		req: true,
		when: {
			f: "accType",
			eq: "private"
		}
	},
	hostAddr: {
		k: "hostAddr",
		label: "Адрес проживания",
		en: "Address",
		type: "text",
		req: true,
		when: {
			f: "accType",
			eq: "private"
		}
	},
	hostPhone: {
		k: "hostPhone",
		label: "Телефон принимающей стороны",
		en: "Host phone",
		type: "phone",
		when: {
			f: "accType",
			eq: "private"
		}
	},
	purpose: {
		k: "purpose",
		label: "Цель поездки",
		en: "Purpose of visit",
		type: "radio",
		opts: [["tourism", "Туризм"], ["private_visit", "К друзьям или родственникам"]],
		req: true
	},
	birthPlace: {
		k: "birthPlace",
		label: "Место рождения (город, страна)",
		en: "Place of birth",
		type: "text",
		src: "profile.birthPlace",
		req: true
	},
	homeAddr: {
		k: "homeAddr",
		label: "Адрес проживания",
		en: "Current residential address",
		type: "text",
		src: "profile.homeAddr",
		req: true
	},
	occupation: {
		k: "occupation",
		label: "Профессия / должность",
		en: "Occupation",
		type: "text",
		src: "profile.occupation",
		req: true
	},
	employer: {
		k: "employer",
		label: "Место работы",
		en: "Employer name",
		type: "text",
		src: "profile.employer",
		req: true
	},
	employerAddr: {
		k: "employerAddr",
		label: "Адрес и телефон работодателя",
		en: "Employer address and phone",
		type: "text",
		req: true
	},
	income: {
		k: "income",
		label: "Примерный доход в месяц",
		en: "Monthly income",
		type: "text",
		hint: "в рублях",
		req: true
	},
	payer: {
		k: "payer",
		label: "Кто оплачивает поездку",
		en: "Who covers the expenses",
		type: "radio",
		opts: [
			["self", "Я сам"],
			["sponsor", "Спонсор"],
			["host", "Принимающая сторона"]
		],
		req: true
	},
	cities: {
		k: "cities",
		label: "Города посещения",
		en: "Cities to visit",
		type: "text",
		hint: "через запятую",
		req: true
	},
	itinerary: {
		k: "itinerary",
		label: "Маршрут по дням",
		en: "Daily schedule",
		type: "textarea",
		hint: "дата — город — что планируете",
		req: true
	},
	prevVisa: {
		k: "prevVisa",
		label: "Были ли раньше в этой стране?",
		en: "Previous visits",
		type: "radio",
		opts: [["no", "Нет"], ["yes", "Да"]],
		req: true
	},
	prevVisaWhen: {
		k: "prevVisaWhen",
		label: "Когда были в последний раз",
		en: "Date of last visit",
		type: "text",
		when: {
			f: "prevVisa",
			eq: "yes"
		}
	},
	prevRefusal: {
		k: "prevRefusal",
		label: "Были ли отказы во въезде?",
		en: "Previous refusals",
		type: "radio",
		opts: [["no", "Нет"], ["yes", "Да"]],
		req: true
	},
	hostRel: {
		k: "hostRel",
		label: "Кем приходится принимающая сторона",
		en: "Relationship to host",
		type: "text",
		req: true,
		when: {
			f: "purpose",
			eq: "private_visit"
		}
	},
	hostFull: {
		k: "hostFull",
		label: "ФИО принимающей стороны",
		en: "Host full name",
		type: "text",
		req: true,
		when: {
			f: "purpose",
			eq: "private_visit"
		}
	},
	hostAddrJ: {
		k: "hostAddrJ",
		label: "Адрес принимающей стороны",
		en: "Host address",
		type: "text",
		req: true,
		when: {
			f: "purpose",
			eq: "private_visit"
		}
	},
	hostPhoneJ: {
		k: "hostPhoneJ",
		label: "Телефон принимающей стороны",
		en: "Host phone",
		type: "phone",
		req: true,
		when: {
			f: "purpose",
			eq: "private_visit"
		}
	}
};
const F = (k, over) => ({
	...FLD[k],
	...over || {}
});
const DOC_CONFIGS = {
	jp_form: {
		title: "Виза в Японию — туристическая",
		country: "Япония",
		resultType: "filled_official_document",
		officialUrl: "https://www.ru.emb-japan.go.jp",
		version: "2026-02",
		steps: [
			{
				id: "purpose",
				title: "Цель и параметры поездки",
				groups: [{
					title: "Поездка",
					fields: [
						F("purpose"),
						F("arr"),
						F("dep")
					]
				}, {
					title: "Куда",
					fields: [F("cities")]
				}]
			},
			{
				id: "personal",
				title: "Личные данные",
				groups: [{
					title: "Как в загранпаспорте",
					fields: [
						F("surname"),
						F("given"),
						F("dob"),
						F("sex")
					]
				}, {
					title: "Рождение и адрес",
					fields: [F("birthPlace"), F("homeAddr")]
				}]
			},
			{
				id: "passport",
				title: "Паспорт",
				groups: [{
					title: "Документ",
					fields: [
						F("passport"),
						F("pexp"),
						F("nation")
					]
				}]
			},
			{
				id: "flight",
				title: "Перелёт",
				groups: [{
					title: "Рейс",
					fields: [F("flight")]
				}]
			},
			{
				id: "stay",
				title: "Проживание",
				groups: [{
					title: "Где остановитесь",
					fields: [
						F("accType"),
						F("hotelName"),
						F("hotelAddr"),
						F("hostName"),
						F("hostAddr")
					]
				}]
			},
			{
				id: "work",
				title: "Работа и финансирование",
				groups: [{
					title: "Занятость",
					fields: [
						F("occupation"),
						F("employer"),
						F("employerAddr")
					]
				}, {
					title: "Финансы",
					fields: [F("income"), F("payer")]
				}]
			},
			{
				id: "host",
				title: "Принимающая сторона",
				groups: [{
					title: "Кто принимает",
					fields: [
						F("hostFull"),
						F("hostRel"),
						F("hostAddrJ"),
						F("hostPhoneJ")
					]
				}]
			},
			{
				id: "extra",
				title: "Дополнительные вопросы",
				groups: [{
					title: "История поездок",
					fields: [
						F("prevVisa"),
						F("prevVisaWhen"),
						F("prevRefusal")
					]
				}, {
					title: "Программа",
					fields: [F("itinerary")]
				}]
			},
			{
				id: "contacts",
				title: "Контакты",
				groups: [{
					title: "Связь",
					fields: [F("email"), F("phone")]
				}]
			}
		]
	},
	jp_schedule: {
		title: "Программа пребывания в Японии",
		country: "Япония",
		resultType: "filled_official_document",
		officialUrl: "https://www.ru.emb-japan.go.jp",
		version: "2026-02",
		steps: [
			{
				id: "dates",
				title: "Даты и города",
				groups: [{
					title: "Поездка",
					fields: [
						F("arr"),
						F("dep"),
						F("cities")
					]
				}]
			},
			{
				id: "plan",
				title: "Маршрут по дням",
				groups: [{
					title: "Что планируете",
					fields: [F("itinerary")]
				}]
			},
			{
				id: "stay",
				title: "Проживание",
				groups: [{
					title: "Где живёте",
					fields: [F("hotelName", {
						req: true,
						when: null
					}), F("hotelAddr", {
						req: true,
						when: null
					})]
				}]
			}
		]
	},
	tdac: {
		title: "Thailand Digital Arrival Card",
		country: "Таиланд",
		resultType: "online_form_guide",
		officialUrl: "https://tdac.immigration.go.th",
		version: "2026-01",
		steps: [
			{
				id: "personal",
				title: "Личные данные",
				groups: [{
					title: "Как в загранпаспорте",
					fields: [
						F("surname"),
						F("given"),
						F("dob"),
						F("sex")
					]
				}]
			},
			{
				id: "passport",
				title: "Паспорт",
				groups: [{
					title: "Документ",
					fields: [F("passport"), F("nation")]
				}]
			},
			{
				id: "trip",
				title: "Информация о поездке",
				groups: [{
					title: "Прибытие",
					fields: [F("arr"), F("flight")]
				}, {
					title: "Цель",
					fields: [F("purpose")]
				}]
			},
			{
				id: "stay",
				title: "Проживание",
				groups: [{
					title: "Где остановитесь",
					fields: [
						F("accType"),
						F("hotelName"),
						F("hotelAddr"),
						F("hostName"),
						F("hostAddr"),
						F("hostPhone")
					]
				}]
			},
			{
				id: "contacts",
				title: "Контакты",
				groups: [{
					title: "Связь",
					fields: [F("email"), F("phone")]
				}]
			}
		]
	},
	evisa_id: {
		title: "e-Visa Индонезии (B1)",
		country: "Индонезия",
		resultType: "online_form_guide",
		officialUrl: "https://evisa.imigrasi.go.id",
		version: "2026-01",
		steps: [
			{
				id: "personal",
				title: "Личные данные",
				groups: [{
					title: "Как в загранпаспорте",
					fields: [
						F("surname"),
						F("given"),
						F("dob"),
						F("sex")
					]
				}]
			},
			{
				id: "passport",
				title: "Паспорт",
				groups: [{
					title: "Документ",
					fields: [
						F("passport"),
						F("pexp"),
						F("nation")
					]
				}]
			},
			{
				id: "trip",
				title: "Поездка",
				groups: [{
					title: "Даты",
					fields: [F("arr"), F("dep")]
				}, {
					title: "Цель",
					fields: [F("purpose")]
				}]
			},
			{
				id: "stay",
				title: "Проживание",
				groups: [{
					title: "Адрес в Индонезии",
					fields: [
						F("accType"),
						F("hotelName"),
						F("hotelAddr"),
						F("hostName"),
						F("hostAddr")
					]
				}]
			},
			{
				id: "contacts",
				title: "Контакты",
				groups: [{
					title: "Связь",
					fields: [F("email"), F("phone")]
				}]
			}
		]
	},
	eta: {
		title: "ETA Шри-Ланки",
		country: "Шри-Ланка",
		resultType: "online_form_guide",
		officialUrl: "https://www.eta.gov.lk",
		version: "2026-01",
		steps: [
			{
				id: "personal",
				title: "Личные данные",
				groups: [{
					title: "Как в загранпаспорте",
					fields: [
						F("surname"),
						F("given"),
						F("dob"),
						F("sex")
					]
				}]
			},
			{
				id: "passport",
				title: "Паспорт",
				groups: [{
					title: "Документ",
					fields: [
						F("passport"),
						F("pexp"),
						F("nation")
					]
				}]
			},
			{
				id: "trip",
				title: "Поездка",
				groups: [{
					title: "Прибытие",
					fields: [F("arr"), F("dep")]
				}, {
					title: "Цель",
					fields: [F("purpose")]
				}]
			},
			{
				id: "stay",
				title: "Проживание",
				groups: [{
					title: "Адрес на Шри-Ланке",
					fields: [
						F("accType"),
						F("hotelName"),
						F("hotelAddr"),
						F("hostName"),
						F("hostAddr")
					]
				}]
			},
			{
				id: "contacts",
				title: "Контакты",
				groups: [{
					title: "Связь",
					fields: [F("email"), F("phone")]
				}]
			}
		]
	},
	imuga: {
		title: "IMUGA Traveller Declaration",
		country: "Мальдивы",
		resultType: "online_form_guide",
		officialUrl: "https://imuga.immigration.gov.mv",
		version: "2026-01",
		steps: [
			{
				id: "personal",
				title: "Личные данные",
				groups: [{
					title: "Как в загранпаспорте",
					fields: [
						F("surname"),
						F("given"),
						F("dob"),
						F("sex")
					]
				}]
			},
			{
				id: "passport",
				title: "Паспорт",
				groups: [{
					title: "Документ",
					fields: [F("passport"), F("nation")]
				}]
			},
			{
				id: "trip",
				title: "Поездка",
				groups: [{
					title: "Прибытие",
					fields: [F("arr"), F("flight")]
				}]
			},
			{
				id: "stay",
				title: "Проживание",
				groups: [{
					title: "Отель на Мальдивах",
					fields: [
						F("accType"),
						F("hotelName"),
						F("hotelAddr"),
						F("hostName"),
						F("hostAddr")
					]
				}]
			},
			{
				id: "contacts",
				title: "Контакты",
				groups: [{
					title: "Связь",
					fields: [F("email"), F("phone")]
				}]
			}
		]
	}
};
const EXTRA_DOC_SOURCES = {
	"jp_form": [
		"Япония: визовая анкета",
		"Япония",
		"https://www.mofa.go.jp/files/000124525.pdf",
		"official_pdf_source"
	],
	"jp_schedule": [
		"Программа пребывания в Японии",
		"Япония",
		"https://www.mofa.go.jp/files/000262548.pdf",
		"itinerary"
	],
	"schengen": [
		"Шенгенская анкета",
		"Шенген",
		"https://home-affairs.ec.europa.eu/document/download/5fe79baa-2d46-4b65-84ec-ea2e9b5ab1d6_en?filename=Visa+Application+Form.pdf",
		"official_pdf_source"
	],
	"tdac": [
		"Thailand Digital Arrival Card",
		"Таиланд",
		"https://tdac.immigration.go.th/manual/en/index.html",
		"online"
	],
	"evisa_id": [
		"e-Visa Индонезии",
		"Индонезия",
		"https://evisa.imigrasi.go.id/",
		"online"
	],
	"ecd": [
		"All Indonesia: декларация прибытия",
		"Индонезия",
		"https://allindonesia.imigrasi.go.id/",
		"online"
	],
	"eta": [
		"ETA Шри-Ланки",
		"Шри-Ланка",
		"https://eta.gov.lk/",
		"online"
	],
	"imuga": [
		"IMUGA Traveller Declaration",
		"Мальдивы",
		"https://imuga.immigration.gov.mv/traveller",
		"online"
	],
	"vjw": [
		"Visit Japan Web",
		"Япония",
		"https://www.vjw.digital.go.jp/",
		"online"
	],
	"tz_visa": [
		"Tanzania eVisa",
		"Танзания",
		"https://visa.immigration.go.tz/",
		"online"
	],
	"vn_evisa": [
		"Vietnam eVisa",
		"Вьетнам",
		"https://evisa.gov.vn/",
		"online"
	],
	"mu_form": [
		"Mauritius All-in-One",
		"Маврикий",
		"https://safemauritius.govmu.org/",
		"online"
	],
	"sc_ta": [
		"Seychelles Travel Authorisation",
		"Сейшелы",
		"https://seychelles.govtas.com/en",
		"online"
	],
	"ph_etd": [
		"Philippines eTravel",
		"Филиппины",
		"https://etravel.gov.ph/",
		"online"
	],
	"in_evisa": [
		"Indian eVisa",
		"Индия",
		"https://indianvisaonline.gov.in/evisa/tvoa.html",
		"online"
	]
};
const extraField = (k, label, en, type = "text") => ({
	k,
	label,
	en,
	type,
	req: false
});
const arrivalExtras = [
	extraField("residenceCountry", "Страна проживания", "Country of residence"),
	extraField("departureCountry", "Страна отправления", "Country of embarkation"),
	extraField("entryPort", "Пункт въезда", "Port of entry"),
	extraField("returnFlight", "Обратный рейс", "Return flight"),
	extraField("visitedCountries", "Посещённые страны за последние 14 дней", "Countries visited in the last 14 days", "textarea"),
	extraField("occupationExtra", "Род занятий", "Occupation")
];
for (const [id, [title, country, officialUrl, kind]] of Object.entries(EXTRA_DOC_SOURCES)) {
	if (DOC_CONFIGS[id]) {
		DOC_CONFIGS[id].officialUrl = officialUrl;
		DOC_CONFIGS[id].resultType = "prepared_data";
	} else DOC_CONFIGS[id] = {
		title,
		country,
		officialUrl,
		resultType: "prepared_data",
		version: "2026-09-08",
		steps: [
			{
				id: "personal",
				title: "Личные данные",
				groups: [{
					title: "Как в загранпаспорте",
					fields: [
						F("surname"),
						F("given"),
						F("dob"),
						F("sex"),
						F("nation")
					]
				}]
			},
			{
				id: "passport",
				title: "Паспорт",
				groups: [{
					title: "Документ",
					fields: [F("passport"), F("pexp")]
				}]
			},
			{
				id: "trip",
				title: "Поездка",
				groups: [{
					title: "Даты и цель",
					fields: [
						F("arr"),
						F("dep"),
						F("purpose"),
						F("flight", { req: false })
					]
				}]
			},
			{
				id: "stay",
				title: "Проживание и контакты",
				groups: [{
					title: "Адрес и связь",
					fields: [
						F("accType"),
						F("hotelName"),
						F("hotelAddr"),
						F("hostName"),
						F("hostAddr"),
						F("email"),
						F("phone")
					]
				}]
			}
		]
	};
	if (kind === "online") DOC_CONFIGS[id].steps.push({
		id: "arrivalExtra",
		title: "Дополнительно для онлайн-формы",
		groups: [{
			title: "Заполните известные сведения",
			fields: arrivalExtras
		}]
	});
}
function docConfig(docId, docName, country) {
	if (docId === "jvisa") return DOC_CONFIGS.jp_form;
	if (docId === "tz_evisa") return DOC_CONFIGS.tz_visa;
	if (DOC_CONFIGS[docId]) return DOC_CONFIGS[docId];
	// Legacy fields are not a server export schema; keep the existing instructions/coming-soon screen.
	return null;
}
const fieldVisible = (f, ans) => !f.when || String(ans[f.when.f] || "") === String(f.when.eq);
function visibleFields(cfg, ans) {
	const out = [];
	for (const st of cfg.steps) for (const g of st.groups) for (const f of g.fields) if (fieldVisible(f, ans)) out.push({
		...f,
		stepId: st.id
	});
	return out;
}
function autofillFrom(cfg, trips) {
	const prof = store.get("profile", {});
	const trip = (trips || []).slice().sort((a, b) => (a.df || "") < (b.df || "") ? -1 : 1)[0] || {};
	const out = { purpose: "tourism" };
	for (const st of cfg.steps) for (const g of st.groups) for (const f of g.fields) {
		if (!f.src) continue;
		const [scope, key] = f.src.split(".");
		const v = scope === "profile" ? prof[key] : scope === "trip" ? trip[key] : null;
		if (v) out[f.k] = String(v);
	}
	return out;
}
function validateField(f, v) {
	const s = String(v == null ? "" : v).trim();
	if (!s) return f.req ? "не заполнено" : null;
	if (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s)) return "похоже на некорректный email";
	if (f.type === "phone" && !/^\+?[\d\s()-]{7,20}$/.test(s)) return "телефон в формате +7…";
	if (f.type === "date" && (!/^\d{4}-\d{2}-\d{2}$/.test(s) || !Number.isFinite(Date.parse(s)) || new Date(s).toISOString().slice(0, 10) !== s)) return "проверьте дату";
	if (f.type === "lat" && /[^a-z\s.'-]/i.test(s)) return "нужна латиница, как в загранпаспорте";
	if (f.k === "passport" && s.replace(/\s/g, "").length < 6) return "проверьте номер паспорта";
	return null;
}
function validateDocumentField(f, ans) {
	const err = validateField(f, ans[f.k]);
	if (err) return err;
	if (f.k === "dep" && ans.arr && ans.dep && ans.dep < ans.arr) return "выезд раньше въезда";
	if (f.k === "dob" && ans.dob > localDay()) return "дата рождения в будущем";
	if (f.k === "pexp" && ans.arr && ans.pexp && ans.pexp < ans.arr) return "паспорт истекает до поездки";
	return null;
}
function DocWizard({ doc, onClose, setToast, savedId, onSaved, fullScreen = false, tripContext = null }) {
	const Wrap = fullScreen ? FullScreenOverlay : Overlay;
	const cfg = docConfig(doc.id, doc.name, doc.country);
	const persistRequest = (status) => {
		try {
			const list = store.get("mydocs", []);
			const rid = savedId || doc.id + "-" + Date.now().toString(36);
			const rec = {
				id: rid,
				docKey: doc.recordKey || doc.id, schemaId:doc.id,
				name: doc.name,
				country: doc.country || "",
				tripId: tripContext?.id || saved?.tripId || null,
				ans: {},
				status,
				kind: "request",
				updatedAt: Date.now()
			};
			const i = list.findIndex((d) => d.id === rid);
			if (i >= 0) list[i] = rec;
			else list.unshift(rec);
			if(!store.set("mydocs",list)){setToast("Не удалось сохранить документ на устройстве");return false;}
			onSaved && onSaved(rec);
			return true;
		} catch (e) {
			console.warn("[TripWiseAI] request doc save failed", e);
		}
	};
	const saved = savedId ? store.get("mydocs", []).find((d) => d.id === savedId) : null;
	const [docId] = useState(savedId || doc.id + "-" + Date.now().toString(36));
	const [ans, setAns] = useState(() => {
		if (saved && saved.ans) return saved.ans;
		return cfg ? autofillFrom(cfg, tripContext ? [tripContext] : []) : {};
	});
	const [stepIdx, setStepIdx] = useState(Math.max(0,Math.min(saved?.stepIdx||0,(cfg?.steps.length||1)-1)));
	const [mode, setMode] = useState(saved && saved.status === "ready" && cfg && !visibleFields(cfg,ans).some(f=>validateDocumentField(f,ans)) ? "result" : "form");
	const wizardAnchor=useRef(null);
	useEffect(()=>{const panel=wizardAnchor.current?.closest(".tw-window,[role=dialog]");if(panel)panel.scrollTop=0;},[stepIdx,mode]);
	const [editing, setEditing] = useState({});
	const [touched, setTouched] = useState({});
	const [focusF, setFocusF] = useState(null);
	const [aiQ, setAiQ] = useState("");
	const [aiBusy, setAiBusy] = useState(false);
	const [suggestion,setSuggestion]=useState(null);
	const [aiOpen, setAiOpen] = useState(false);
	const [aiMessages, setAiMessages] = useState([]);
	const [exportBusy, setExportBusy] = useState(false), [exportResult, setExportResult] = useState(null), exportAttempt = useRef(null);
	const exportDocument = async (delivery = "telegram", format) => {
		if (exportBusy) return;
		setExportBusy(true);
		setExportResult(null);
		const answers=Object.fromEntries(visibleFields(cfg,ans).filter(f=>ans[f.k]!=null).map(f=>[f.k,String(ans[f.k])]));
		const signature = JSON.stringify([doc.id,answers,delivery]);
		if (!exportAttempt.current || exportAttempt.current.signature !== signature) exportAttempt.current = {
			signature,
			id: "doc-" + (crypto.randomUUID?.() || Date.now().toString(36))
		};
		try {
			const result = await sharedApi("export-document", {
				docId: doc.id,
				answers,
				formats: format ? [format] : ["pdf", "docx"],
				delivery,
				requestId: exportAttempt.current.id
			}, 1e5);
			// Do not retain a second, base64-encoded copy of the passport form in React state.
			const { files = [], ...receipt } = result;
			if (delivery === "telegram" && result.ok && !["pdf","docx"].every(format=>files.some(f=>f.format===format && f.sent===true))) {
				throw Error("incomplete receipt");
			}
			if (receipt.error==="timeout") receipt.error=delivery==="telegram"?"Доставка не подтверждена. Проверьте чат, прежде чем повторять отправку.":"Скачивание заняло слишком долго. Повторите попытку.";
			trackGoal("document_export_result",{delivery,format:format||"both",ok:!!result.ok});
			setExportResult({ ...receipt, files: files.map(({ format, name, sent, status }) => ({ format, name, sent, status })) });
			if (delivery === "download" && result.ok) {
				if (!files.length || files.some(f => !f.base64 || !f.name)) throw Error("missing download");
				for (const file of result.files || []) {
					const raw = atob(file.base64), bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0)), url = URL.createObjectURL(new Blob([bytes], { type: file.mime }));
					const a = document.createElement("a");
					a.href = url;
					a.download = file.name;
					a.click();
					setTimeout(() => URL.revokeObjectURL(url), 6e4);
				}
			}
			setToast(result.ok ? delivery === "telegram" ? "PDF и Word отправлены в чат с ботом" : "Файл подготовлен к скачиванию" : result.needStart ? "Откройте чат с ботом и нажмите Старт" : "Не всё отправлено. Проверьте результат ниже.");
		} catch {
			setExportResult({
				ok: false,
				error: delivery === "download" ? "Не удалось скачать файл. Повторите скачивание." : "Соединение прервалось. Проверьте чат перед повторной отправкой."
			});
		} finally {
			setExportBusy(false);
		}
	};
	const rq = REQUEST_DOCS[doc.id];
	if (rq) {
		const copyTpl = async () => {
			await copyText(rq.template || "") ? setToast("Шаблон скопирован") : setToast("Не удалось скопировать");
		};
		return <Wrap journey variant="tw-wizard" onClose={onClose}><SheetHead title={rq.name} onClose={onClose} /><DownloadTemplates id={doc.id}/>
      <div style={{
			maxHeight: "64vh",
			overflowY: "auto",
			overflowX: "hidden",
			overscrollBehavior: "contain",
			paddingRight: 2
		}}>
        <div style={{
			background: T.violet + "14",
			border: `1px solid ${T.violet}44`,
			borderRadius: 14,
			padding: 12,
			marginBottom: 12
		}}>
          <div style={{
			fontSize: 12,
			color: T.violet,
			fontWeight: 800,
			marginBottom: 4
		}}>У КОГО ЗАПРОСИТЬ</div>
          <div style={{
			fontSize: 13.5,
			color: T.text,
			fontWeight: 600,
			marginBottom: 8
		}}>{rq.who}</div>
          <div style={{
			fontSize: 12.5,
			color: T.sub,
			lineHeight: 1.5
		}}>{rq.how}</div>
        </div>
        {rq.deadline && <div style={{
			display: "flex",
			gap: 8,
			alignItems: "flex-start",
			background: T.card2,
			border: `1px solid ${T.line}`,
			borderRadius: 12,
			padding: "10px 12px",
			marginBottom: 12
		}}>
          <span style={{ fontSize: 14 }}>⏳</span><span style={{
			fontSize: 12.5,
			color: T.sub,
			lineHeight: 1.45
		}}>{rq.deadline}</span>
        </div>}
        <div style={{
			fontSize: 13,
			fontWeight: 800,
			color: T.text,
			fontFamily: "Sora,sans-serif",
			marginBottom: 8
		}}>Что должно быть в документе</div>
        <div style={{
			display: "flex",
			flexDirection: "column",
			gap: 7,
			marginBottom: 14
		}}>
          {(rq.must || []).map((m, i) => <div key={i} style={{
			display: "flex",
			gap: 8,
			alignItems: "flex-start"
		}}>
            <span style={{
			width: 5,
			height: 5,
			borderRadius: 999,
			background: T.violet,
			marginTop: 6,
			flexShrink: 0
		}} />
            <span style={{
			fontSize: 12.5,
			color: T.sub,
			lineHeight: 1.45
		}}>{m}</span>
          </div>)}
        </div>
        {rq.template && <>
          <div style={{
			display: "flex",
			alignItems: "center",
			marginBottom: 8
		}}>
            <div style={{
			fontSize: 13,
			fontWeight: 800,
			color: T.text,
			fontFamily: "Sora,sans-serif",
			flex: 1
		}}>Образец текста</div>
            <span onClick={copyTpl} className="press" style={{
			fontSize: 12,
			fontWeight: 700,
			color: T.violet,
			border: `1px solid ${T.violet}55`,
			background: T.violet + "14",
			borderRadius: 999,
			padding: "5px 11px",
			cursor: "pointer"
		}}>Копировать</span>
          </div>
          <div style={{
			background: T.card,
			border: `1px solid ${T.line}`,
			borderRadius: 12,
			padding: 12,
			fontSize: 12,
			color: T.sub,
			lineHeight: 1.6,
			whiteSpace: "pre-wrap",
			marginBottom: 14
		}}>{rq.template}</div>
        </>}
        {(rq.tips || []).length > 0 && <>
          <div style={{
			fontSize: 13,
			fontWeight: 800,
			color: T.text,
			fontFamily: "Sora,sans-serif",
			marginBottom: 8
		}}>Важно</div>
          {(rq.tips || []).map((t, i) => <div key={i} style={{
			display: "flex",
			gap: 8,
			alignItems: "flex-start",
			marginBottom: 7
		}}>
            <span style={{ fontSize: 12 }}>💡</span><span style={{
			fontSize: 12.5,
			color: T.subd,
			lineHeight: 1.45
		}}>{t}</span>
          </div>)}
        </>}
        <div style={{
			fontSize: 12,
			color: checkIsStale(rq.checked) ? T.gold : T.subd,
			marginTop: 12
		}}>{checkIsStale(rq.checked) ? "Проверка устарела: " : "Требования проверены "}{rq.checked}. Перед подачей сверьтесь с сайтом консульства — правила меняются.</div>
      </div>
      <div onClick={() => {
			if(!persistRequest("ready"))return;
			onClose();
			setToast("Отмечено как готовое");
		}} className="press" style={{
			marginTop: 12,
			textAlign: "center",
			background: GRAD.cta,
			borderRadius: 14,
			padding: 13,
			color: "#fff",
			fontSize: 13.5,
			fontWeight: 800,
			cursor: "pointer"
		}}>Документ получен</div>
    </Wrap>;
	}
	if (!cfg) return <Wrap journey variant="tw-wizard" onClose={onClose}><SheetHead title={doc.name} onClose={onClose} />
    <div style={{
		fontSize: 13,
		color: T.subd,
		lineHeight: 1.5,
		padding: "4px 0 12px"
	}}>Мастер для этого документа появится позже. Пока воспользуйтесь официальным сайтом.</div>
  </Wrap>;
	const steps = cfg.steps.filter((st) => st.groups.some((g) => g.fields.some((f) => fieldVisible(f, ans))));
	const step = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))] || cfg.steps[0];
	const allVisible = visibleFields(cfg, ans);
	const reqAll = allVisible.filter((f) => f.req);
	const filledReq = reqAll.filter((f) => !validateDocumentField(f, ans));
	const pct = reqAll.length ? Math.round(filledReq.length / reqAll.length * 100) : 0;
	const problems = allVisible.map((f) => ({
		f,
		err: validateDocumentField(f, ans)
	})).filter((x) => x.err);
	const persist = (nextAns, status, si) => {
		try {
			const list = store.get("mydocs", []);
			const rec = {
				id: docId,
				docKey: doc.recordKey || doc.id, schemaId:doc.id,
				name: doc.name,
				country: doc.country || cfg.country || "",
				tripId: tripContext?.id || saved?.tripId || null,
				ans: nextAns,
				status,
				stepIdx: si == null ? stepIdx : si,
				updatedAt: Date.now()
			};
			const i = list.findIndex((d) => d.id === docId);
			if (i >= 0) list[i] = rec;
			else list.unshift(rec);
			if(!store.set("mydocs",list)){setToast("Не удалось сохранить документ на устройстве");return false;}
			onSaved && onSaved(rec);
			return true;
		} catch (e) {
			console.warn("[TripWiseAI] doc save failed", e);
		}
	};
	const setVal = (k, v) => {
		const next = {
			...ans,
			[k]: v
		};
		setExportResult(null);
		setAns(next);
		persist(next, mode === "result" ? "ready" : "draft");
	};
	const goStep = (i) => {
		const n = Math.max(0, Math.min(steps.length - 1, i));
		setStepIdx(n);
		persist(ans, "draft", n);
	};
	const backStep=()=>mode==="review"||mode==="result"?setMode("form"):stepIdx>0?goStep(stepIdx-1):onClose();
 const WizardHead=({title})=><div ref={wizardAnchor} className="tw-wizard-title">
   {!telegramBack()&&<button type="button" aria-label="Назад" onClick={backStep}>‹</button>}
   <img alt="" src={planArt("docs")}/><strong>{title}</strong>
 </div>;
 const askAi = async (q, field = focusF) => {
		const question = String(q || aiQ || "").trim();
		if (!question || aiBusy) return;
		setAiOpen(true);
		setAiBusy(true);
		setAiQ("");
		setAiMessages((m) => [...m, {
			role: "user",
			text: question
		}]);
		try {
			const ctx = field ? `Раздел: ${step.title}. Поле: ${field.en || field.label}${field.hint ? ` (формат: ${field.hint})` : ""}.` : `Раздел: ${step.title}.`;
			const d = await sharedApi("ai-help", {
				doc: cfg.title,
				country: cfg.country,
				question: `${ctx} ${question}`
			}, 35e3);
			setAiMessages((m) => [...m, {
				role: "assistant",
				text: d?.answer || aiErrorText(d?.error, "Не удалось получить ответ.", d)
			}]);
		} catch (e) {
			setAiMessages((m) => [...m, {
				role: "assistant",
				text: aiErrorText(e?.message)
			}]);
		} finally {
			setAiBusy(false);
		}
	};
	const editableAiField=focusF && ["itinerary","cities","occupationExtra","occupation"].includes(focusF.k) && !!ans[focusF.k];
	const reviseField=async()=>{
		if(aiBusy||!editableAiField)return;
		const key=focusF.k, original=ans[key];setAiBusy(true);setSuggestion(null);
		try{const r=await sharedApi("ai-help",{doc:cfg.title,country:cfg.country,question:"Для поля "+focusF.en+" отредактируй только стиль на английском. Верни только новое значение, не добавляй факты, места, даты или реквизиты. Исходный текст: "+String(original).slice(0,1600)},35000);
			if(r.ok!==false && typeof r.answer==="string" && r.answer.trim() && r.answer.length<=2000)setSuggestion({key,original,value:r.answer.trim()});else setToast("Не удалось получить вариант. Ответ в анкете не изменён.");
		}finally{setAiBusy(false);}
	};
	const inputSt = {
		width: "100%",
		maxWidth: "100%",
		background: T.card,
		border: `1px solid ${T.line2}`,
		borderRadius: 12,
		padding: "12px 13px",
		color: T.text,
		fontSize: 15,
		fontFamily: "Manrope,sans-serif",
		outline: "none",
		boxSizing: "border-box",
		colorScheme: "dark"
	};
	const Field = ({ f }) => {
		const v = ans[f.k] || "";
		const err = touched[f.k] ? validateDocumentField(f, ans) : null;
		const autofilled = !!f.src && !!v && !editing[f.k] && !touched[f.k];
		if (autofilled) return <div style={{
			display: "flex",
			alignItems: "center",
			gap: 10,
			background: T.card2,
			border: `1px solid ${T.line}`,
			borderRadius: 12,
			padding: "10px 12px",
			marginBottom: 9
		}}>
      <div style={{
			flex: 1,
			minWidth: 0
		}}><div style={{
			fontSize: 12,
			color: T.subd
		}}>{f.label}</div><div style={{
			fontSize: 14,
			color: T.text,
			fontWeight: 600,
			whiteSpace: "nowrap",
			overflow: "hidden",
			textOverflow: "ellipsis"
		}}>{v}</div></div>
      <span onClick={() => setEditing({
			...editing,
			[f.k]: true
		})} className="press" style={{
			flexShrink: 0,
			fontSize: 12,
			color: "#8ddfff",
			fontWeight: 700,
			cursor: "pointer"
		}}>Изменить</span>
    </div>;
		return <div style={{ marginBottom: 11 }}>
      <div style={{
			display: "flex",
			alignItems: "center",
			gap: 6,
			marginBottom: 5
		}}>
        <span style={{
			fontSize: 12,
			color: T.sub,
			fontWeight: 600,
			flex: 1,
			minWidth: 0,
			wordBreak: "break-word"
		}}>{f.label}{f.req ? <span style={{ color: "#ff6db0" }}> *</span> : null}{f.hint ? <span style={{
			color: T.subd,
			fontWeight: 400
		}}> · {f.hint}</span> : null}</span>
        <button type="button" aria-label={"Подсказка · "+f.label} onClick={() => {
			setFocusF(f);
			setAiOpen(true);
			askAi(`Что указать в этом поле?`, f);
		}} className="press" style={{
			flexShrink: 0,
			width: 20,
			height: 20,
			borderRadius: 999,
			border: `1px solid ${"#8ddfff"}55`,
			background: "#8ddfff" + "14",
			display: "grid",
			placeItems: "center",
			color: "#8ddfff",
			fontSize: 12,
			fontWeight: 800,
			cursor: "pointer"
		}}>?</button>
      </div>
      {f.type === "radio" ? <div style={{
			display: "flex",
			gap: 7,
			flexWrap: "wrap"
		}}>{(f.opts || []).map(([ov, ol]) => <div key={ov} onClick={() => {
			setVal(f.k, ov);
			setTouched({
				...touched,
				[f.k]: true
			});
		}} className="press" style={{
			background: v === ov ? "#8ddfff" + "22" : T.card,
			border: `1px solid ${v === ov ? "#8ddfff" : T.line}`,
			borderRadius: 999,
			padding: "9px 14px",
			fontSize: 13,
			fontWeight: 700,
			color: v === ov ? "#8ddfff" : T.text,
			cursor: "pointer"
		}}>{ol}</div>)}</div> : f.type === "textarea" ? <textarea aria-label={f.label} aria-invalid={!!err} value={v} onFocus={() => setFocusF(f)} rows={4} onChange={(e) => {
			setVal(f.k, e.target.value);
			setTouched({
				...touched,
				[f.k]: true
			});
		}} placeholder={f.en || ""} style={{
			...inputSt,
			borderColor: err ? "#ff6db088" : T.line2,
			resize: "vertical",
			minHeight: 84,
			lineHeight: 1.45
		}} /> : <input aria-label={f.label} aria-invalid={!!err} type={f.type === "date" ? "date" : f.type === "email" ? "email" : "text"} value={v} onFocus={() => setFocusF(f)} onChange={(e) => {
			const nv = f.type === "up" ? e.target.value.toUpperCase() : e.target.value;
			setVal(f.k, nv);
			setTouched({
				...touched,
				[f.k]: true
			});
		}} placeholder={f.en || ""} style={{
			...inputSt,
			borderColor: err ? "#ff6db088" : T.line2
		}} />}
      {err && <div style={{
			fontSize: 12,
			color: "#ff6db0",
			marginTop: 4
		}}>{err}</div>}
    </div>;
	};
	const val = (f) => {
		const raw = String(ans[f.k] || "").trim();
		if (!raw) return "";
		if (f.type === "date") {
			const p = raw.split("-");
			return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : raw;
		}
		if (f.type === "up") return raw.toUpperCase();
		return raw;
	};
	const copyAll = async () => {
		const s = allVisible.filter((f) => ans[f.k]).map((f) => `${f.en || f.label}: ${val(f)}`).join("\n");
		await copyText(s) ? setToast("Все поля скопированы") : setToast("Не удалось скопировать");
	};
	const AiBar = ({ fixed = false } = {}) => <>
    <div onClick={() => setAiOpen(true)} className="press" style={{
		display: "flex",
		alignItems: "center",
		gap: 9,
		background: "rgba(11,20,39,.97)",
		backdropFilter: "blur(18px)",
		border: `1px solid ${"#8ddfff"}55`,
		boxShadow: "0 10px 34px rgba(0,0,0,.34)",
		borderRadius: 15,
		padding: "11px 12px",
		marginTop: fixed ? 0 : 12,
		cursor: "text",
		...fixed ? {
			position: "fixed",
			left: "50%",
			transform: "translateX(-50%)",
			bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
			width: "calc(100% - 28px)",
			maxWidth: 392,
			zIndex: 96
		} : {}
	}}><div style={{
		width: 27,
		height: 27,
		borderRadius: 9,
		background: GRAD.cta,
		display: "grid",
		placeItems: "center",
		fontSize: 13
	}}>✦</div><span style={{
		fontSize: 13,
		color: T.subd,
		flex: 1
	}}>{focusF ? `Спросить про «${focusF.label}»` : `Ask TripWise…`}</span><Icon d={I.arrow} size={15} color={"#8ddfff"} /></div>
    {aiOpen && <Overlay zIndex={112} onClose={() => setAiOpen(false)}><SheetHead title="Ask TripWise" onClose={() => setAiOpen(false)} /><div style={{
		fontSize: 12,
		color: T.subd,
		lineHeight: 1.45,
		marginBottom: 9
	}}>В обычном вопросе данные анкеты не передаются. Для правки можно отправить ИИ текст только выбранного поля.</div>{editableAiField && <button type="button" disabled={aiBusy} onClick={reviseField}>Отправить текст поля «{focusF.label}» ИИ для правки</button>}{suggestion && suggestion.key===focusF?.k && suggestion.original===ans[suggestion.key] && <div><p style={{whiteSpace:"pre-wrap"}}>{suggestion.value}</p><button type="button" onClick={()=>{setVal(suggestion.key,suggestion.value);setSuggestion(null);setAiOpen(false);}}>Применить правку</button><button type="button" onClick={()=>setSuggestion(null)}>Оставить мой вариант</button></div>}<div style={{
		maxHeight: "44vh",
		overflowY: "auto",
		display: "flex",
		flexDirection: "column",
		gap: 8,
		marginBottom: 10
	}}>{aiMessages.length ? aiMessages.map((m, i) => <div key={i} style={{
		alignSelf: m.role === "user" ? "flex-end" : "flex-start",
		maxWidth: "88%",
		background: m.role === "user" ? "#8ddfff" + "35" : T.card,
		border: `1px solid ${m.role === "user" ? "#8ddfff" + "55" : T.line}`,
		borderRadius: 13,
		padding: "9px 11px",
		fontSize: 12.2,
		color: T.text,
		lineHeight: 1.45,
		whiteSpace: "pre-wrap"
	}}>{m.text}</div>) : <div style={{
		fontSize: 12,
		color: T.subd,
		padding: "8px 0"
	}}>Спросите, что указать в поле, как трактовать вопрос анкеты или какой формат нужен.</div>}{aiBusy && <div style={{
		fontSize: 12,
		color: T.subd
	}}>TripWise думает…</div>}</div><div style={{
		display: "flex",
		gap: 7
	}}><input autoFocus value={aiQ} onChange={(e) => setAiQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && askAi()} placeholder={focusF ? `Спроси про «${focusF.label.slice(0, 24)}»` : `Спроси про документ…`} style={{
		flex: 1,
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 11px",
		color: T.text,
		outline: "none"
	}} /><div onClick={() => askAi()} className="press" style={{
		width: 42,
		borderRadius: 12,
		background: aiBusy ? T.card : GRAD.cta,
		border: aiBusy ? `1px solid ${T.line}` : "none",
		display: "grid",
		placeItems: "center",
		cursor: aiBusy ? "default" : "pointer"
	}}><Icon d={I.arrow} size={16} color={aiBusy ? T.subd : "#fff"} /></div></div></Overlay>}
  </>;
	if (mode === "result") {
		const ready = allVisible.filter((f) => ans[f.k]);
		return <Wrap journey variant="tw-wizard" onClose={backStep}><WizardHead title="Данные подготовлены" />
      <section className="tw-export">
       <strong>{cfg.title}</strong>
      <p style={{fontSize:13,color:T.sub,lineHeight:1.45}}>{["jp_form","jvisa"].includes(doc.id) ? "Проверьте обе страницы PDF и допишите оставшиеся поля. В Word собраны ответы для сверки." : doc.id==="tdac" ? "Инструкция со снимком первого экрана TDAC и вашими ответами. Перенесите их на официальный сайт." : "PDF и Word с вашими ответами для проверки. Это не подача заявления."}</p>
      <button className="tw-cream" disabled={exportBusy} onClick={() => exportDocument()} style={{
			width: "100%",
			background: GRAD.cta,
			color: "#fff",
			marginTop: 12
		}}>{exportBusy ? "Готовим файлы…" : "Отправить PDF и Word в Telegram"}</button>
      <div style={{
			display: "flex",
			gap: 8,
			marginTop: 8
		}}><button disabled={exportBusy} onClick={() => exportDocument("download", "pdf")} style={{ flex: 1 }}>Скачать PDF</button><button disabled={exportBusy} onClick={() => exportDocument("download", "docx")} style={{ flex: 1 }}>Скачать Word</button></div>
      </section>
      <div className="tw-answers"><strong>Ваши ответы · {ready.length}</strong><button onClick={copyAll}>Копировать всё</button></div>
      {steps.map(st=>{
        const values=ready.filter(f=>f.stepId===st.id);
        if(!values.length)return null;
        return <details className="tw-answer-group" key={st.id} open={st===steps[0]}>
         <summary>{st.title} · {values.length}</summary>
         {values.map(f=><button key={f.k} onClick={async()=>setToast(await copyText(val(f))?"Скопировано":"Не удалось скопировать")} aria-label={"Копировать "+f.label}>
          <span><small>{f.label||f.en}</small>{val(f)}</span>
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16H4q-2 0-2-2V5q0-3 3-3h9q2 0 2 2v1"/></svg>
         </button>)}
        </details>
      })}
      <button className="tw-edit-answers" onClick={()=>{setMode("form");persist(ans,"draft")}}>Изменить ответы</button>
      {exportResult?.missing?.length > 0 && <p role="status" style={{color:T.gold,fontSize:13}}>Файл — черновик. Не заполнены обязательные поля ({exportResult.missing.length}): {exportResult.missing.slice(0,3).join(", ")}{exportResult.missing.length > 3 ? " и другие" : ""}.</p>}
      {exportResult && !exportResult.ok && <div role="status" style={{
			color: T.gold,
			fontSize: 13,
			marginTop: 10,
			lineHeight: 1.5
		}}>{exportResult.needStart ? "Бот пока не может написать вам. Откройте чат, нажмите Старт и повторите отправку." : exportResult.error || "Часть файлов не отправлена."}{exportResult.files?.map((f) => <div key={f.format}>{f.format.toUpperCase()}: {f.sent ? "отправлен" : f.status === "uncertain" ? "проверьте чат перед повтором" : "не отправлен"}</div>)}{exportResult.botUrl && <a href={exportResult.botUrl} target="_blank" rel="noreferrer" style={{
			display: "block",
			color: "#8ddfff",
			paddingTop: 8
		}}>Открыть чат с ботом →</a>}</div>}
      {cfg.officialUrl && <div onClick={() => {
			try {
				window.open(cfg.officialUrl, "_blank");
			} catch (e) {}
		}} className="press" style={{
			textAlign: "center",
			fontSize: 12.5,
			color: "#8ddfff",
			fontWeight: 700,
			cursor: "pointer",
			padding: "12px 0 2px"
		}}>Открыть официальный сайт →</div>}
    </Wrap>;
	}
	if (mode === "review") {
		return <Wrap journey variant="tw-wizard" onClose={backStep}><WizardHead title="Проверка документа" />
      <div style={{
			maxHeight: "none",
			overflowY: "auto",
			overflowX: "hidden",
			overscrollBehavior: "contain"
		}}>
        {steps.map((st) => {
			const sf = allVisible.filter((f) => f.stepId === st.id);
			const bad = sf.map((f) => ({
				f,
				err: validateDocumentField(f, ans)
			})).filter((x) => x.err);
			return <div key={st.id} style={{ marginBottom: 10 }}>
            <div style={{
				display: "flex",
				alignItems: "center",
				gap: 8,
				fontSize: 13.5,
				fontWeight: 700,
				color: bad.length ? "#e0a53a" : T.green
			}}>
              <span>{bad.length ? "!" : "✓"}</span><span style={{ color: T.text }}>{st.title}</span>
            </div>
            {bad.map(({ f, err }) => <div key={f.k} onClick={() => {
				setTouched({
					...touched,
					[f.k]: true
				});
				setMode("form");
				goStep(steps.findIndex((s) => s.id === st.id));
			}} className="press" style={{
				marginLeft: 20,
				marginTop: 5,
				fontSize: 12,
				color: T.subd,
				cursor: "pointer"
			}}>• {f.label} — <span style={{ color: "#ff6db0" }}>{err}</span></div>)}
          </div>;
		})}
      </div>
      <div style={{
			display: "flex",
			gap: 8,
			marginTop: 12
		}}>
        <div onClick={() => {
			if (problems.length) {
				setTouched(Object.fromEntries(problems.map(({f})=>[f.k,true])));
				setMode("form");
				goStep(steps.findIndex(st=>st.id===problems[0].f.stepId));
				return setToast(problems[0].f.label+" — "+problems[0].err);
			}
			setMode("result");
			trackGoal("document_answers_ready");
			persist(ans, "ready");
		}} className="press" style={{
			flex: 1.3,
			textAlign: "center",
			background: "#fff1d9",
			border: problems.length ? `1px solid ${T.line}` : "none",
			borderRadius: 14,
			padding: 13,
			color: "#002342",
			fontSize: 13,
			fontWeight: 800,
			cursor: "pointer"
		}}>{problems.length?"Исправить ошибки":"Сформировать"}</div>
      </div>
    </Wrap>;
	}
	const last = stepIdx >= steps.length - 1;
	return <Wrap journey variant="tw-wizard" onClose={backStep}>
    <WizardHead title={cfg.title} />
    {stepIdx===0 && <>
      <DownloadTemplates id={doc.id}/>
      <p className="doc-guide">{tripContext?.title ? "Поездка «"+tripContext.title+"». " : ""}Черновик хранится на этом устройстве. Заполнение не отправляет анкету в ведомство.</p>
      {cfg.officialUrl && <a className="doc-official" href={cfg.officialUrl} target="_blank" rel="noopener noreferrer">Открыть официальный ресурс ↗</a>}
    </>}
    <div style={{ marginBottom: 12 }}>
      <div style={{
		display: "flex",
		alignItems: "baseline",
		gap: 8,
		marginBottom: 6
	}}>
        <span style={{
		fontSize: 12,
		color: "#8ddfff",
		fontWeight: 800
	}}>Шаг {stepIdx + 1} из {steps.length}</span>
        <span style={{
		fontSize: 14,
		fontWeight: 800,
		color: T.text,
		fontFamily: "Sora,sans-serif",
		flex: 1
	}}>{step.title}</span>
      </div>
      <div style={{
		height: 5,
		background: T.line,
		borderRadius: 999,
		overflow: "hidden"
	}}><div style={{
		width: pct + "%",
		height: "100%",
		background: "#7cead1",
		transition: "width .2s"
	}} /></div>
      <div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 5
	}}>Заполнено {filledReq.length} из {reqAll.length} обязательных полей</div>
    </div>
    <div style={{
		maxHeight: "none",
		overflowY: "auto",
		overflowX: "hidden",
		overscrollBehavior: "contain",
		paddingRight: 2,
		paddingBottom: fullScreen ? 86 : 2
	}}>
      {step.groups.map((g, gi) => {
		const vis = g.fields.filter((f) => fieldVisible(f, ans));
		if (!vis.length) return null;
		return <div key={gi} className="tw-field-group" style={{
			background: T.card2,
			border: `1px solid ${T.line}`,
			borderRadius: 14,
			padding: 12,
			marginBottom: 10
		}}>
          {g.title && <div style={{
			fontSize: 12,
			color: T.subd,
			fontWeight: 700,
			marginBottom: 9
		}}>{g.title}</div>}
          {vis.map((f) => <React.Fragment key={f.k}>{Field({ f })}</React.Fragment>)}
        </div>;
	})}
      <div style={{
		display: "flex",
		gap: 8,
		marginTop: 12,
		marginBottom: fullScreen ? 8 : 0
	}}>
        <div onClick={() => {
		if (last) {
			setTouched(Object.fromEntries(reqAll.map((f) => [f.k, true])));
			setMode("review");
		} else goStep(stepIdx + 1);
	}} className="press" style={{
		flex: 1.4,
		textAlign: "center",
		background: "#fff1d9",
		borderRadius: 14,
		padding: 14,
		color: "#002342",
		fontSize: 16,
		fontWeight: 800,
		cursor: "pointer"
	}}>{last ? "Проверить документ" : "Продолжить"}</div>
      </div>
      {!fullScreen && AiBar()}
    </div>
    {fullScreen && AiBar({ fixed: true })}
  </Wrap>;
}
const normCountry = (v) => String(v || "").trim().toLowerCase().replace(/ё/g, "е");
const isDomesticTrip = (t) => {
	if (!t) return false;
	if (t.domestic === true) return true;
	if (t.domestic === false) return false;
	const p = store.get("profile", {}) || {}, home = normCountry(p.homeCountry), dest = normCountry(t.destinationCountry || t.country);
	return !!home && !!dest && home === dest;
};
const airportByCode = new Map(AIRPORTS.map(a=>[a.code,a]));
function port(code){
 if(!code)return null;
 const known=airportByCode.get(code)||airportByCode.get(metro(code))||airportByCode.get(({BJS:"PEK",SHA:"PVG",TYO:"NRT"})[metro(code)]);
 if(known)return known;
 const pair=code==="IKA"?["Тегеран","Иран"]:cities[code];
 return pair?{city:pair[0],country:pair[1]}:null;
}
const airPlan=t=>flightPlan(t,sharedRouteSegments(t.route),port);
const shortDay=d=>d?fmtShort(parseDay(d)):"";
function ticketTotal(t){
 const list=budgetItems(t).filter(x=>["journey","manualFlights","route"].includes(x.kind)||x.raw?.routeExpense);
 const {totals}=ticketSum(list,x=>x);
 if(!totals.size)return "";
 const count=(t.flightJourneys||[]).length+(t.manualFlights||[]).length;
 return (list.some(x=>x.estimate)?"≈ ":count>list.length?"от ":"")+Array.from(totals,([c,v])=>money(v,c)).join(" + ");
}
function LegEditor({leg,save}){
 const [edit,set]=useState(false),[v,change]=useState({});
 const bind=(k,n)=>({value:v[k]||"",maxLength:n,onChange:e=>change({...v,[k]:e.target.value.toUpperCase()})});
 if(!edit)return <button type="button" className="leg-action" onClick={()=>{change({flightNumber:leg.flightNumber,date:dayOf(leg),fromCode:leg.fromCode,toCode:leg.toCode,visitKind:leg.visitKind||"",arriveLocalDate:ticketView(leg).arrival,departTime:leg.scheduleHint?"":leg.departTime||"",arriveTime:leg.scheduleHint?"":leg.arriveTime||""});set(true)}}>{leg.hint?"Сверить с билетом":"Изменить рейс и аэропорты"}</button>;
 const valid=(!v.arriveLocalDate||v.arriveLocalDate>=v.date)&&/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(compactNo(v.flightNumber))&&v.date&&/^[A-Z]{3}$/.test(v.fromCode)&&/^[A-Z]{3}$/.test(v.toCode)&&v.fromCode!==v.toCode;
 return <div className="leg-fields">
   <label>Рейс<input {...bind("flightNumber",10)}/></label>
   <label>Вылет<input type="date" {...bind("date",10)}/></label>
   <label>Вылет · местное<input type="time" {...bind("departTime",5)}/></label>
   <label>Прилёт · местное<input type="time" {...bind("arriveTime",5)}/></label>
   <label>Откуда<input placeholder="SVO" {...bind("fromCode",3)}/></label>
   <label>Куда<input placeholder="CAN" {...bind("toCode",3)}/></label>
   <label>Прилёт<input type="date" {...bind("arriveLocalDate",10)}/></label>
   <label>В городе<select value={v.visitKind} onChange={e=>change({...v,visitKind:e.target.value})}><option value="">Авто</option><option value="stop">Остановка</option><option value="transit">Пересадка</option></select></label>
   <button type="button" onClick={()=>set(false)}>Отмена</button>
   <button type="button" disabled={!valid} onClick={()=>{
    const same=compactNo(v.flightNumber)===compactNo(leg.flightNumber)&&v.date===dayOf(leg)&&v.fromCode===leg.fromCode&&v.toCode===leg.toCode&&v.arriveLocalDate===ticketView(leg).arrival;
    const updated={...(same?leg:{}),...v,flightNumber:prettyFlightNumber(v.flightNumber),compactFlightNumber:compactNo(v.flightNumber),source:"ticket",ticketVerified:true};
    delete updated.hint;delete updated.reverseHint;delete updated.scheduleHint;
    if(v.departTime!==leg.departTime||v.arriveTime!==leg.arriveTime){
      for(const field of ["departISO","arriveISO","departHM","arriveHM","durationMin"])updated[field]="";
    }
    save(updated);set(false)
   }}>Сохранить</button>
 </div>
}

const tripDocs = (t,baseOnly=false) => {
  const planned=baseOnly?[]:itinerary(t).filter(p=>typeof p?.country==="string"&&typeof p.city==="string");
  const air=baseOnly?[]:airPlan(t).points;
  const primary=air.find(p=>p.kind!=="transit"&&p.country===t.country);
  const points=[...planned,...air.filter(p=>!planned.some(x=>x.city===p.city&&x.country===p.country)).map(p=>p===primary?{...p,kind:"main"}:p)];

  if(points.length){
    const bare={...t,checks:{...t.checks,stopsV1:undefined}};
    const result=tripDocs(bare,true).map(d=>({...d,country:d.country||t.country,entry:primary?.from||points.find(x=>x.kind==="main")?.from||t.df}));
    for(const point of points){
      if(point.kind==="main")continue;
      const country=point.country.trim(), transit=point.kind==="transit";
      const rules=visaRulesRemote()[country]||DOC_MATRIX[country];
      const list=transit||!rules?[{id:"entry",name:transit?"Проверить условия транзита":"Проверить документы для въезда",required:true,E:9999,P:0}]:tripDocs({...bare,docsExtra:[],country,destinationCountry:country,domestic:!!t.originCountry&&t.originCountry===country},true);
      for(const d of list){
        if(point.code&&result.some(x=>(x.sourceId||x.id)===d.id&&(x.country===country&&x.entry===point.from||[DOC_PASS.id,DOC_INS.id].includes(d.id))))continue;
        result.push({...d,sourceId:d.id,pointId:point.id,country,entry:point.from||t.df,id:(point.id+"_"+d.id).slice(0,64),name:point.city+" · "+d.name});}
      if(point.code&&!transit&&rules)result.push({id:point.id+"_check",country,entry:point.from,name:point.city+" · Проверить въезд по паспорту",required:true,E:9999,P:0,info:{desc:"Сверьте правила въезда с гражданством, датой и целью поездки. При повторном въезде проверьте его отдельно."}});
    }
    return result;
  }
	const domestic = isDomesticTrip(t);
	const remote = visaRulesRemote()[t && t.country] || null;
	const remoteDocs = remote && Array.isArray(remote.documents) ? remote.documents.map((d, i) => ({
		id: String(d.id || `remote_${i}`),
		name: String(d.name || "Документ"),
		E: Number.isFinite(Number(d.E)) ? Number(d.E) : 9999,
		P: Number.isFinite(Number(d.P)) ? Number(d.P) : 0,
		country: t.country,
		required: d.required !== false,
		checkedAt: String(d.checkedAt || remote.checkedAt || remote.updatedAt || "").slice(0, 30),
		info: {
			type: String(d.type || ""),
			desc: String(d.desc || d.description || ""),
			req: Array.isArray(d.req) ? d.req.map((x) => String(x)).slice(0, 30) : [],
			links: Array.isArray(d.links) ? d.links.filter((x) => x && x.url).map((x) => ({
				label: String(x.label || "Официальный источник"),
				url: String(x.url)
			})).slice(0, 10) : []
		}
	})) : null;
	const base = domestic ? [] : remoteDocs || DOC_MATRIX[t.country] || DOC_BASE;
	const extra = (t.docsExtra || []).map(id=>ALL_DOCS.find(x=>x.id===id)||templateDocs.find(x=>x.id===id))
    .filter(x=>x&&!base.some(b=>schemaKey(b.id)===schemaKey(x.id))).map(d=>({...d,country:t.country}));
	return [...base, ...extra];
};
const docInfoFor = (doc) => {
	const base = DOC_INFO[doc && (doc.sourceId||doc.id)] || {}, ri = doc && doc.info && typeof doc.info === "object" ? doc.info : {};
	return {
		...base,
		...ri,
		req: Array.isArray(ri.req) && ri.req.length ? ri.req : base.req || [],
		links: Array.isArray(ri.links) && ri.links.length ? ri.links : base.links || []
	};
};
const daysTo = (iso) => iso ? Math.max(0, Math.ceil((new Date(iso) - Date.now()) / 864e5)) : null;
function docStatus(doc, df) {
	const d = parseDay(df) ? calendarGap(localDay(),df)??0 : null;
	if (d == null) return {
		key: "info",
		label: doc.P > 0 ? `оформляется ${doc.P} дн.` : ""
	};
	if (doc.E < 9999 && d > doc.E) {
		const open = parseDay(df);
        open.setDate(open.getDate()-doc.E);
		return {
			key: "early",
			label: `рано · с ${fmtShort(open)}`
		};
	}
	if (doc.P > 0 && d < doc.P) return {
		key: "late",
		label: "можно не успеть"
	};
	if (doc.P > 0 && d < doc.P + 3) return {
		key: "urgent",
		label: `срочно · ${doc.P} дн.`
	};
	return {
		key: "now",
		label: doc.P > 0 ? `можно сейчас · ${doc.P} дн.` : "можно сейчас"
	};
}
const ST_COLOR = {
	early: null,
	now: null,
	urgent: "#f59640",
	late: "#ff6db0",
	info: null
};
function tripProgress(t) {
	return calculateReadiness(t, tripDocs(t));
}
function nextAction(t) {
	const b = tripBlocks(t), checks = t.checks || {}, svcChecks = checks.services || {};
	const docs = b.docs ? tripDocs(t) : [], d = daysTo(t.df);
	const hasFlight = !!t.route || (t.flightJourneys || []).length > 0 || (t.manualFlights || []).length > 0;
	const un = docs.filter((x) => x.required !== false).map((x) => ({
		x,
		c: tripDocCompletion(t, x)
	})).filter((r) => !r.c.all);
	const stOf = (x) => docStatus(x,x.entry||t.df);
	const urgent = un.find((r) => ["urgent", "late"].includes(stOf(r.x).key));
	if (urgent) return {
		block: "docs",
		title: `Срочно: ${urgent.x.name}`,
		sub: `${urgent.c.done} из ${urgent.c.total} готовы${d != null ? ` · вылет через ${d} дн.` : ""}`,
		btn: "К документам",
		act: "docs",
		tone: "#f59640"
	};
	if (!t.df || !t.dt || t.dt<t.df) return {
		block: "overview",
		title: "Укажите даты поездки",
		sub: "Начало и окончание нужны для плана",
		btn: "К датам",
		act: "overview",
		tone: T.violet
	};
	if (b.tickets && !hasFlight) return {
		block: "tickets",
		title: "Добавьте билеты или способ добраться",
		sub: "Пока нет подтверждённого маршрута",
		btn: "К билетам",
		act: "tickets",
		tone: T.violet
	};
	if (b.tickets && hasFlight && !ticketSummary(t).all) return {
		block: "tickets",
		title: "Подтвердите покупку билетов",
		sub: "перелёт уже в плане",
		btn: "К билетам",
		act: "tickets",
		tone: T.violet
	};
	const now = un.filter((r) => stOf(r.x).key === "now").sort((a, b) => (b.x.P || 0) - (a.x.P || 0))[0];
	if (now) return {
		block: "docs",
		title: `Пора: ${now.x.name}`,
		sub: `${now.c.done} из ${now.c.total} готовы${now.x.P ? ` · оформление ${now.x.P} дн.` : ""}`,
		btn: "К документам",
		act: "docs",
		tone: T.violet
	};
	if (b.lodging && !t.lodgingOff) {
		if (!(t.stays || []).length && t.df !== t.dt) return {
			block: "lodging",
			title: "Укажите, где остановитесь",
			sub: "Жильё ещё не добавлено",
			btn: "К жилью",
			act: "hotels",
			tone: T.violet
		};
		const pendingStay = (t.stays || []).find((x) => !x.done);
		if (pendingStay) return {
			block: "lodging",
			title: `Жильё: ${pendingStay.name}`,
			sub: "ещё не подтверждено",
			btn: null,
			act: null,
			tone: T.violet
		};
		const gap = lodgingGap(t);
		if (gap) return {
			block: "lodging",
			title: gap.city ? "Проверьте жильё · "+gap.city : "Проверьте ночи без жилья",
			sub: `Нет подтверждённой брони: ${fmtShort(parseDay(gap.from))} — ${fmtShort(parseDay(gap.to))}`,
			btn: "К жилью",
			act: "hotels",
			tone: T.violet
		};

	}
	const {transport, activity, custom, service:sun} = pendingTasks(t);
	if (transport) return {
		block: "transport",
		title: `Транспорт: ${transport.name}`,
		sub: "ещё не подтверждено",
		btn: null,
		act: null,
		tone: T.cyan
	};
	
	if (activity) return {
		block: "activities",
		title: `Решите: ${activity.name}`,
		sub: "активность ещё не подтверждена",
		btn: null,
		act: null,
		tone: T.cyan
	};
	
	if (custom) return {
		block: "prep",
		title: custom.name,
		sub: "осталось сделать перед поездкой",
		btn: null,
		act: null,
		tone: T.cyan
	};
	
	if (sun) {
		const s = EXTRA_SERVICES.find((x) => x.id === sun);
		return {
			block: "services",
			title: `Оформите: ${s ? s.title : sun}`,
			sub: "добавлено в план поездки",
			btn: "К услугам",
			act: "services",
			tone: T.cyan
		};
	}
	const early = un.map((r) => ({
		x: r.x,
		c: r.c,
		s: stOf(r.x)
	})).find((e) => e.s.key === "early");
	if (early) return {
		block: "docs",
		title: "Пока всё по плану",
		sub: `${early.x.name} — ${early.s.label}`,
		btn: null,
		act: null,
		tone: T.green
	};
	if (tripProgress(t).pct < 100) return {
		block: "docs",
		title: "Проверьте оставшиеся обязательства",
		sub: "Подготовка ещё не завершена",
		btn: "К плану",
		act: "overview",
		tone: T.violet
	};
	return {
		block: null,
		title: "Всё готово ✈️",
		sub: "Отличной поездки!",
		btn: null,
		act: null,
		tone: T.green
	};
}
const tripCodes = (r) => {
	const segs = (r.roundTrip && r.outbound ? r.outbound.segments : r.segments) || [];
	const cs = [];
	for (const s of segs) {
		if (!cs.length) cs.push(s.fromCode);
		cs.push(s.toCode);
	}
	return cs.join(" → ");
};
const Check = ({ on, onClick }) => <div onClick={onClick} className="press" style={{
	width: 22,
	height: 22,
	borderRadius: 7,
	border: `1.5px solid ${on ? T.green : T.line}`,
	background: on ? T.green + "22" : "transparent",
	display: "grid",
	placeItems: "center",
	cursor: "pointer",
	flexShrink: 0
}}>{on && <Icon d={I.check} size={13} color={T.green} />}</div>;
const TimeBadge = ({ st }) => st.label ? <span style={{
	fontSize: 12,
	fontWeight: 700,
	color: ST_COLOR[st.key] || (st.key === "now" ? T.violet : T.subd),
	background: (ST_COLOR[st.key] || (st.key === "now" ? T.violet : T.subd)) + "1c",
	border: `1px solid ${ST_COLOR[st.key] || (st.key === "now" ? T.violet : T.subd)}44`,
	borderRadius: 999,
	padding: "2px 7px",
	whiteSpace: "nowrap"
}}>{st.label}</span> : null;

const isSlot=tr=>!tr.memberId && (!tr.name || /^Путешественник\s+\d+$/i.test(tr.name.trim()));
function Slot(){
  return <svg viewBox="0 0 24 24" className="jr-slot" role="img" aria-label="Свободное место" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="3.4"/><path d="M5 20v-1a7 5 0 0 1 14 0v1"/></svg>
}

const stopKinds={main:"Цель поездки",visit:"Остановка",stop:"Стоповер",transit:"Транзит без выхода"};
const mainStop=t=>({id:"main",kind:"main",city:t.dcName||t.country||"",country:t.country||"",from:"",to:""});
function searchStops(r,city,country){
  if(r.strategy&&city&&country){
    const out=r.outbound.stopover,back=r.return?.stopover;
    const stop=(x,id)=>({id,kind:"stop",city:x.city,country:x.country,from:x.from,to:x.to});
    return {stopsV1:[...(out?[stop(out,"via-out")]:[]),
      {...mainStop({dcName:city,country}),...(r.roundTrip?{from:r.outbound.segments.at(-1).arriveLocalDate,to:r.return.segments[0].departISO.slice(0,10)}:{})},
      ...(back?[stop(back,"via-back")]:[])]};
  }
  const stop=r.outbound?.stopover||r.stopover;
  if(!stop||stop.kind==="layover"||!city||!country)return {};
  const airport=AIRPORTS.find(a=>a.code===stop.hubCode||a.city===stop.city);
  if(!airport||airport.city===city)return {};
  return {stopsV1:[{id:"hub",kind:"stop",city:airport.city,country:airport.country,from:"",to:""},mainStop({dcName:city,country})]};
}
const routeText=t=>itinerary(t).map(x=>x.city).join(" → ");
function StopEditor({rows,change,from,to}){
  const err=stopError(rows,from,to);
  function move(i,d){
    const copy=rows.slice();
    copy.splice(i+d,0,...copy.splice(i,1));change(copy)
  }
  return <div className="tw-stops">
    {rows.map((x,i)=>{
      const patch=data=>change(rows.map(r=>r.id===x.id?{...r,...data}:r));
      return <section key={x.id}>
        <header><b>{i+1} · {stopKinds[x.kind]}</b>
          {i>0&&<button aria-label="Раньше" onClick={()=>move(i,-1)}>↑</button>}
          {i+1<rows.length&&<button aria-label="Позже" onClick={()=>move(i,1)}>↓</button>}
          {x.kind!=="main"&&<button aria-label="Убрать остановку" onClick={()=>change(rows.filter(r=>r.id!==x.id))}>×</button>}
        </header>
        <input aria-label="Город" placeholder="Город" maxLength={100} value={x.city} onChange={e=>{
          const city=e.target.value, match=AIRPORTS.find(a=>a.city.toLowerCase()===city.trim().toLowerCase());
          patch({city,...(match?{country:match.country}:{})})
        }}/>
        <input aria-label="Страна или территория" placeholder="Страна или территория" maxLength={100} value={x.country} onChange={e=>patch({country:e.target.value})}/>
        {x.kind!=="main"&&<div className="tw-kinds">{["stop","visit","transit"].map(k=><button key={k} aria-pressed={x.kind===k} onClick={()=>patch({kind:k})}>{stopKinds[k]}</button>)}</div>}
        <DateRangeField journey title={x.city||"Даты остановки"} placeholder="Даты остановки · по желанию" allowSameDay from={x.from} to={x.to} onChange={(a,b)=>patch({from:a,to:b})}/>
        {x.from&&<button onClick={()=>patch({from:"",to:""})}>Сбросить даты остановки</button>}
      </section>
    })}
    {rows.length<24&&<button onClick={()=>change([...rows,{id:"p"+Date.now(),kind:"visit",city:"",country:"",from:"",to:""}])}>＋ Добавить направление</button>}
    {err&&<p role="alert">{err}</p>}
  </div>
}
function RouteSettings({trip,close,save}){
  const [rows,change]=useState(()=>itinerary(trip).length?itinerary(trip):[mainStop(trip)]);
  const [df,setDf]=useState(trip.df||""),[dt,setDt]=useState(trip.dt||"");
  return <Overlay journey full zIndex={101} onClose={close}><SheetHead art="calendar" title="Маршрут и даты" onClose={close}/>
    <DateRangeField journey title="Вся поездка" from={df} to={dt} allowSameDay onChange={(a,b)=>{setDf(a);setDt(b)}}/>
    <StopEditor rows={rows} change={change} from={df} to={dt}/>
    <button className="jr-primary" disabled={!!stopError(rows,df,dt)} onClick={()=>{
      const main=rows.find(x=>x.kind==="main"),city=main.city.trim(),country=main.country.trim();
      save(x=>({...x,df,dt,title:x.title===x.dcName||x.title?.startsWith(x.dcName+" · ")?city:x.title,
        dcName:city,country,destinationCountry:country,dc:city===x.dcName&&country===x.country?x.dc:AIRPORTS.find(a=>a.city===city&&a.country===country)?.code||"",
        domestic:!!x.originCountry&&x.originCountry===country,checks:{...x.checks,stopsV1:rows}}));close()
    }}>Сохранить маршрут</button>
  </Overlay>
}
function TransportFields({form,setForm}){
 const field=(k,label,type,placeholder)=><label>{label}<input type={type} placeholder={placeholder} value={form[k]||""} min={k==="endDate"?form.startDate||undefined:undefined} onChange={e=>{
  const v=e.target.value;
  setForm(x=>({...x,[k]:v,...(k==="startDate"&&(!x.endDate||x.endDate===x.startDate||x.endDate<v)?{endDate:v}:{})}));
 }}/></label>;
 return <section className="tw-transfer">
  <div className="tw-modes">{["Такси","Поезд","Автобус","Паром","Машина","Трансфер"].map(m=>
   <button key={m} type="button" aria-pressed={form.name===m||form.name.startsWith(m+" · ")} onClick={()=>setForm(x=>({...x,name:m+(x.name&&!/^(Такси|Поезд|Автобус|Паром|Машина|Трансфер)$/.test(x.name)?" · "+x.name.replace(/^(Такси|Поезд|Автобус|Паром|Машина|Трансфер) · /,""):"")}))}>{m}</button>)}</div>
  {field("name","Название","text","Например, автобус № 100")}
  {field("location","Маршрут","text","Аэропорт → отель")}
  <div>{field("startDate","Дата отправления","date")}{field("startTime","Время","time")}</div>
  <details open={!!form.endTime||!!(form.endDate&&form.endDate!==form.startDate)||undefined}><summary>Прибытие · необязательно</summary>
   <div>{field("endDate","Дата прибытия","date")}{field("endTime","Время","time")}</div>
  </details>
 </section>
}
function QuickVote({polls,me,vote}){
 const [pending,setPending]=useState(""),[selected,select]=useState("");
 const rows=polls.filter(q=>q.status==="open");
 const current=rows.find(q=>q.id===selected)||rows.find(q=>!q.votes?.[me])||rows[0];
 if(!current)return null;
 const i=rows.indexOf(current), choices=current.options||[];
 return <section className="tw-votes" aria-live="polite">
  {rows.length>1&&<nav>
   <button aria-label="Предыдущий вопрос" disabled={!!pending||!i} onClick={()=>select(rows[i-1].id)}>‹</button>
   <span>Вопрос {i+1} из {rows.length}</span>
   <button aria-label="Следующий вопрос" disabled={!!pending||i===rows.length-1} onClick={()=>select(rows[i+1].id)}>›</button>
  </nav>}
  <strong>{current.title}</strong>
  {current.description&&<small>{current.description}</small>}
  <div data-pair={choices.length===2&&choices.every(o=>o.label.length<=14)}>
   {choices.map(o=><button key={o.id} aria-pressed={current.votes?.[me]===o.id} disabled={!!pending} onClick={async()=>{
    select(current.id);setPending(current.id);try{await vote(current,o.id)}finally{setPending("")}
   }}>{o.label}{current.votes?.[me]===o.id?" ✓":""}</button>)}
  </div>
  {pending?<small>Сохраняем голос…</small>:current.votes?.[me]&&<small>Вы ответили · можно изменить ответ</small>}
 </section>
}

function SharedPackingInput({add}){
 const [text,setText]=useState("");
 const save=()=>{if(text.trim()){add(text.trim());setText("")}};
 return <div><input maxLength={120} value={text} placeholder="Что взять на всех?" onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing)save()}}/><button disabled={!text.trim()} onClick={save}>Добавить</button></div>
}
function PersonalTasks({trip,tr,update}){
  const tasks=trip.travelerStates?.[tr.id]?.tasks||[];
  const [name,setName]=useState(""),[busy,setBusy]=useState(false);
  const lock=useRef(false);
  const save=async(items,item)=>{
    if(lock.current)return;
    lock.current=true;setBusy(true);
    try{if(await update(tr,items,item))setName("")}
    finally{lock.current=false;setBusy(false)}
  };
  return <div className="tw-tasks" tabIndex={-1} data-prep-id="tasks"><h3>Мои сборы</h3>
    {tasks.map(x=><button key={x.id} data-prep-id={"task:"+x.id} aria-pressed={x.done} disabled={busy} onClick={()=>{
      const next={...x,done:!x.done};save(tasks.map(y=>y.id===x.id?next:y),next)
    }}>{x.done?"✓":"○"} {x.name}</button>)}
    {tasks.length<50&&<div><input maxLength={120} value={name} placeholder="Что взять с собой?" onChange={e=>setName(e.target.value)}/><button aria-label="Добавить задачу" disabled={busy||!name.trim()} onClick={()=>{
      const x={id:"task"+Date.now(),name:name.trim(),done:false};save([...tasks,x],x)
    }}>Добавить</button></div>}
  </div>
}
function CheckList({items,open}){
 const [all,expand]=useState(false);
 const sorted=orderedChecks(items);
 return <section className="prep-checks">
  <small>Готово {items.filter(x=>x.done).length} из {items.length} · осталось {items.filter(x=>!x.done).length}</small>
  {sorted.slice(0,all||items[0]?.kind==="road"&&items.length<=7?undefined:4).map(x=>
   <button key={x.id} data-done={!!x.done} onClick={()=>open(x.kind,x)}>
    <i aria-label={x.done?"Выполнено":"Осталось"}>{x.done?"✓":""}</i>
    <span>{x.label}{x.warning&&<small style={{color:"#ffe1a3"}}>{x.warning}</small>}{!x.done&&x.status?.label&&x.status.key!=="now"&&<small>{x.status.label}</small>}</span>
    <Icon d={I.chevR} color="#b4e9fa" size={15}/>
   </button>)}
  {items.some(i=>i.hint)&&<small>* Сверьте аэропорты с билетами</small>}{items.length>(items[0]?.kind==="road"?7:4)&&<button onClick={()=>expand(!all)} aria-expanded={all}>{all?"Свернуть":"Все пункты · "+items.length}</button>}
 </section>
}
function PrepPanel({fare,moneyView,packing,decisions,road=[],roadSections=[],personal,common,act,run,choose,personalAction,expenses,debts,groups,people,showPerson}){
 const [selected,select]=useState("");
 const items=personal?.items||[];
 const categories=[
  ...(road.length?[["road","tickets","Дорога","Добавить","Билеты и транспорт"]]:[]),
  ["doc","docs","Документы","Проверить","Все документы"],
  ["task","prep","Сборы","Добавить","Мои задачи"],
  ["ask","friends","Решения","Нет вопросов","К группе"],
  ["money","budget","Расходы",expenses,"Открыть бюджет"]
 ].map(([key,art,label,empty,btn])=>{
  const list=key==="road"?road:key==="money"?debts:items.filter(i=>i.kind===key);
  return {key,art,label,btn,list,count:key==="money"?expenses:checkSummary(list,empty)};
 });
 const current=categories.find(c=>c.key===selected);
 const next=recommendedCheck(items);
 const later=orderedChecks(items).find(x=>!x.done&&x.status?.key==="early");
 const groupOnly=!personal||(!personal.total&&people.length<=1);
 const score=groupOnly?common:personal;
 const title=groupOnly&&common.pct===100?"Подготовка завершена":groupOnly?act.title:next?.label||(later?later.label:items.length?"Личные задачи выполнены":"Добавьте первую задачу");
 const hint=groupOnly&&common.pct===100?null:groupOnly?act.sub:next?.status?.label||(!next&&later?.status?.label);
 const button=groupOnly&&common.pct===100?"Открыть план":groupOnly?act.btn||"Открыть план":next?({doc:"Открыть документ",task:"К задаче",ask:"Ответить"})[next.kind]:later?"Посмотреть условия":items.length?"К общему плану":"Добавить задачу";
 const follow=()=>groupOnly&&common.pct===100?choose("plan"):groupOnly?run():next?personalAction(next.kind,next):later?personalAction("doc",later):items.length?choose("plan"):personalAction("task");
 return <>
  <section className="jr-focus tw-focus prep-main">
   <header><h2>{groupOnly?"Готовность поездки":"Моя подготовка"}</h2><b>{score.total?score.pct+"%":"Нет задач"}</b></header>
   {score.total>0&&<><JourneyProgress pct={score.pct}/><small>Выполнено {score.done} из {score.total} · осталось {score.total-score.done}</small></>}
   {personal&&<nav aria-label="Категории подготовки" className="jr-options" data-road={!!road.length}>{categories.map(c=>
    <button key={c.key} aria-expanded={c===current} aria-pressed={c===current} onClick={()=>select(c===current?"":c.key)}>
      <img alt="" src={planArt(c.art)}/>{c.label}<small>{c.key==="road"?(road.every(x=>x.empty)?"Добавить маршрут":fare?"Билеты · "+fare:c.count):c.count}</small>
    </button>)}</nav>}
   {current?.key==="money"?moneyView:current?.key==="task"?packing:current?.key==="ask"&&current.list.length?decisions:current?.key==="road"&&road.every(x=>x.empty)?<p>Как доберётесь до места отдыха?</p>:current?current.list.length?<CheckList key={selected} items={current.list} open={personalAction}/>:
    <p>{{doc:"В личном списке нет обязательных документов",ask:"Открытых вопросов пока нет",task:"Что взять с собой или сделать перед вылетом?",money:"У вас нет долгов"}[selected]}</p>:
    <section className="prep-next">
     <small>{!groupOnly&&!next&&later?"Скоро":groupOnly?"Следующий шаг":next?"Рекомендуем":"Личный план"}</small>
     <h2>{title}</h2>{hint&&<small>{hint}</small>}
    </section>}
   {current?.key==="doc"&&current.list.length>0&&<small className="tw-offline">Сохраните электронные документы на телефон, чтобы открыть их без интернета.</small>}
   {current?.key==="task"?null:current?.key==="road"?<div className="tw-road-actions">{roadSections.map(section=><button key={section} onClick={()=>personalAction("road",{section})}>
    {section==="tickets"?"Авиабилеты":"Транспорт"} ›
   </button>)}</div>:<button className={current?.key==="ask"?"tw-all-polls":"jr-main"} onClick={current?()=>personalAction(selected):next&&["ask","task"].includes(next.kind)?()=>select(next.kind):follow}>{current?.key==="ask"?"Все решения группы":current?.btn||button}<Icon d={I.arrow} size={16} color="#001831"/></button>}
  </section>
  <details className="prep-total">
   <summary><img src={journeyArt("friends")} alt=""/><b>{groupOnly?"Что входит в план":"Готовность поездки"}</b>{!groupOnly&&<strong>{common.pct}%</strong>}</summary>
   <small>Разделы влияют на итог по-разному. Личные сборы и голосования сюда не входят.</small>
   {groups.map(g=><button key={g.key} onClick={()=>choose(g.key)}>
    <span>{g.label}</span><small>{g.text}</small> ›
   </button>)}
   {people.length>1&&<><h3>Личная подготовка участников</h3>
   {people.map(({person,score})=><button key={person.id} onClick={()=>showPerson(person)}>
    <span>{person.name}</span><small>{score.total?score.done+" из "+score.total+" · "+score.pct+"%":"Нет задач"}</small> ›
   </button>)}</>}
  </details>
 </>
}

function Departure({trip,clock,onClick}){
  const flight=clock.timeline.find(x=>x.type==="flight"&&x.raw?.direction!=="return"&&x.date>=clock.today&&x.date<=trip.df);
  const day=flight?.date||trip.df, gap=calendarGap(clock.today,day);
  if(gap==null) return null;
  const short=gap<=6;
  return <button className="jr-depart" onClick={onClick}>
    <span><b>{flight?"Вылет":"Поездка"} {gap===0?"сегодня":gap===1?"завтра":"через "+gap+" "+plural(gap,"день","дня","дней")}</b>
    <small>{short?fmtShort(parseDay(day)):""}{flight?.time&&(short?" · ":"")+flight.time} ›</small></span>
    {short?<span className="jr-week">{Array.from({length:7},(_,i)=>{
      const d=parseDay(clock.today);d.setDate(d.getDate()+i);
      return <span key={i} data-start={i===gap} data-current={!i}>{["Вс","Пн","Вт","Ср","Чт","Пт","Сб"][d.getDay()]}<strong>{d.getDate()}</strong></span>
    })}</span>:<span className="jr-path">Сегодня · {fmtShort(parseDay(clock.today))} <i><img alt="" src={vehicleFor(trip)?vehicleIcon(vehicleFor(trip)):journeyArt("calendar")} style={{left:Math.min(96,Math.max(4,100-gap*100/30))+"%"}}/></i> {fmtShort(parseDay(day))}</span>}
  </button>
}
const tripPhoto=s=>typeof s==="string"&&s.length<=9500&&/^data:image\/(jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(s)?s:"";
function Thumb({item}){
  return tripPhoto(item?.photo)?<img alt="" className="jr-thumb" src={item.photo}/>:null
}
function DayPlan({clock,open,glyph,reminder,run}){
  const events=clock.todayEvents.filter(x=>!x.type.startsWith("trip-"));
  const elapsed=e=>{
    const iso=e.type==="flight"?e.raw?.departISO:e.type==="flight-arrival"?e.raw?.arriveISO:null;
    if(iso&&/(Z|[+-]\d\d:\d\d)$/.test(iso)) return Date.parse(iso)<Date.now();
    return !!e.time&&e.time<clock.nowHM;
  }
  const next=events.find(e=>e.time&&!elapsed(e))||events.find(e=>!e.time);
  const strip=useRef(null);
  useEffect(()=>{
    const el=strip.current, active=el?.querySelector("[aria-current]");
    if(active)el.scrollLeft=active.offsetLeft-8;
  },[next?.id]);
  return <section className="jr-focus jr-day"><h2>Моё путешествие</h2>
    <button onClick={()=>open(next)}><b>Сегодня · {fmtShort(parseDay(clock.today))}</b><span>Весь день ›</span></button>
    {events.length?<nav className="jr-strip" ref={strip}>{events.map(e=><button key={e.id} onClick={()=>open(e)} aria-current={e===next?"step":undefined} data-past={elapsed(e)}>
      {tripPhoto(e.raw?.photo)?<Thumb item={e.raw}/>:glyph(e.type)}
      <b>{e.time||"Без времени"}</b><span>{e.title}</span></button>)}</nav>:
      <button onClick={()=>open()}>На сегодня событий нет · Открыть план ›</button>}
    {reminder&&<button onClick={run}>Осталось · {reminder} ›</button>}
  </section>
}
async function thumbnail(file){
  const image=new Image(),url=URL.createObjectURL(file);
  try{
    image.src=url;await image.decode();
    const canvas=document.createElement("canvas");
    for(const edge of [300,240,180,128,96]){
      const k=Math.min(1,edge/Math.max(image.naturalWidth,image.naturalHeight));
      canvas.width=Math.max(1,Math.round(image.naturalWidth*k));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*k));
      canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
      let data=canvas.toDataURL("image/webp",.7);
      if(!data.startsWith("data:image/webp"))data=canvas.toDataURL("image/jpeg",.72);
      if(tripPhoto(data))return data;
    }
    throw Error();
  }finally{URL.revokeObjectURL(url)}
}
function TripImage({form,setForm,trip,busy,setBusy}){
  const [error,setError]=useState("");
  const alive=useRef(true);
  useEffect(()=>{alive.current=true;return ()=>{alive.current=false}},[]);
  const load=async ev=>{
    const file=ev.target.files?.[0];ev.target.value="";
    if(!file||busy)return;
    setError("");setBusy(true);
    try{
      const photo=await thumbnail(file);
      if(!alive.current)return;
      const bytes=JSON.stringify(trip),total=(bytes.match(/data:image\/(?:jpeg|webp);base64,[a-z0-9+/=]+/gi)||[]).join("").length;
      const extra=photo.length-tripPhoto(form.photo).length;
      if(extra>0&&(total+extra>85000||bytes.length+extra>160000)){
        setError("В поездке закончилось место для фото. Удалите одну из миниатюр.");return;
      }
      setForm(f=>({...f,photo}));
    }catch{if(alive.current)setError("Не получилось прочитать фото. Попробуйте JPEG или PNG.")}
    finally{setBusy(false)}
  };
  return <div className="jr-photo"><Thumb item={form}/>
    <label>{busy?"Обработка…":form.photo?"Заменить фото":"＋ Добавить фото"}<input type="file" disabled={busy} accept="image/*" onChange={load}/></label>
    {form.photo&&<button disabled={busy} onClick={()=>setForm(f=>({...f,photo:""}))}>Убрать</button>}
    <small>{error||"Миниатюру увидят участники поездки"}</small></div>
}
function SharePostcard({view,qr,url}){
  const [file,setFile]=useState(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    if(!navigator.share||!navigator.canShare)return;
    let active=true;
    const art=new Image(),code=new Image();
    art.src=view.img;code.src=qr;
    Promise.all([art.decode(),code.decode()]).then(()=>{
      if(!active)return;
      const canvas=document.createElement("canvas");
      canvas.width=1080;canvas.height=760;
      const ctx=canvas.getContext("2d"),bg=ctx.createLinearGradient(0,0,1080,760);
      bg.addColorStop(0,"#031b38");bg.addColorStop(1,"#076072");
      ctx.fillStyle=bg;ctx.fillRect(0,0,1080,760);
      const line=(text,y,size,color="#fff",max=920)=>{
        ctx.font="bold "+size+"px Manrope, sans-serif";ctx.fillStyle=color;
        ctx.fillText(text,60,y,max);
      };
      line("TripWiseAI   /   Приглашение",85,37,"#9aedff");
      line(view.title,190,68);line([view.detail,view.dates].filter(Boolean).join(" · "),260,35);
      const ratio=Math.min(470/art.width,360/art.height);
      ctx.drawImage(art,75,315,art.width*ratio,art.height*ratio);
      ctx.drawImage(code,645,335,360,360);
      canvas.toBlob(blob=>{
        if(!active||!blob)return;
        const image=new File([blob],"TripWiseAI.png",{type:"image/png"});
        if(navigator.canShare({files:[image]}))setFile(image);
      },"image/png");
    }).catch(()=>{});
    return ()=>{active=false};
  },[qr,view.img,view.title,view.dates,view.detail]);
  if(!file)return null;
  return <div className="jr-invite"><button onClick={async()=>{
    try{await navigator.share({files:[file],text:inviteMessage(view,url)})}
    catch(e){if(e.name!=="AbortError")setFailed(true)}
  }}>Поделиться открыткой</button>{failed&&<small>Здесь можно отправить только ссылку</small>}</div>
}
function InviteCard({trip,url,guest=false}){
  const v=journeyView(trip);
  const [qr,setQR]=useState("");
  useEffect(()=>{
    let active=true;
    if(url)import("qrcode").then(m=>m.default.toDataURL(url,{width:360,margin:4})).then(data=>{if(active)setQR(data)}).catch(()=>{});
    return ()=>{active=false}
  },[url]);
  if(guest)return <section className="tw-postcard" style={v.style}>
   <div aria-hidden="true"><img src={vehicleFor(trip)?vehicleIcon(vehicleFor(trip)):journeyArt("star")} alt=""/><img src={v.img} alt=""/><img src={journeyArt("bag")} alt=""/><img src={journeyArt("star")} alt=""/></div>
   <h2>{v.title}</h2>{v.detail&&<p>{v.detail}</p>}<strong>{v.dates}</strong>
  </section>;
  return <><div className="jr-cover" style={v.style}><div><span className="invite-brand"><img alt="" src={atlasArt("tw")}/>TripWiseAI</span><strong>{v.title}</strong><p>{v.detail}</p><small>{v.dates}</small></div><img alt="" src={v.img}/></div>
    {url&&qr&&<details className="invite-qr"><summary>QR-код и открытка</summary><img className="jr-qr" alt="QR-код приглашения" src={qr}/><SharePostcard key={qr} view={v} qr={qr} url={url}/></details>}</>
}


const journeyArt = name => "/graphics/trips/"+name+".webp";
const planArt = key => {
  if (key==="docs" || key==="lodging" || key==="stays") return atlasArt(key==="docs"?"wallet":"hotel");
  return journeyArt(({overview:"calendar",expense:"budget",group:"friends",services:"prep",custom:"prep"})[key] || key || "bag");
};
const journeyTones = {
  kuban:["#124267","#006d77"],bangkok:["#00345e","#006b76"],phuket:["#0a405f","#107f91"],bali:["#154664","#236e63"],
  hongkong:["#1b3264","#51498b"],tokyo:["#513551","#924e6a"],dubai:["#533c34","#8b5c2b"],
  istanbul:["#492f48","#904c39"],maldives:["#06435a","#007569"],paris:["#373467","#65538b"],
  petersburg:["#1f385c","#456385"],indonesia:["#303869","#5e467c"]
};
function journeyView(t){
  const place=homePlace({...t,dcName:t.dcName || t.destName || t.destination},AIRPORTS,MONTHS_S);
  const source=[t.dc,t.destCode,t.dcName,t.destination,t.country,t.title].join(" ");
  let key=coverKey(t);
  if(key==="journey") key=/гонконг|hong kong|hkg/i.test(source)?"hongkong":
    /индонез|indonesia/i.test(source)?"indonesia":/горы|альпы|лыжи|кавказ/i.test(source)?"mountain":
    /пляж|море|курорт/i.test(source)?"beach":"bag";
  const img=["hongkong","indonesia","mountain","beach","bag"].includes(key)?journeyArt(key):atlasArt(key);
  const [a,b]=journeyTones[key] || ["#193961","#3b557a"];
  const nights=calendarGap(t.df,t.dt);
  const when=[...new Set([t.df,t.dt])].map(parseDay).filter(Boolean).map(x=>fmtShort(x)).join(" — ");
  const region=["bangkok","phuket","hongkong","tokyo","bali","indonesia"].includes(key)?"asia":
    ["kuban","paris","petersburg","istanbul"].includes(key)?"europe":["dubai","maldives"].includes(key)?"indian":undefined;
  return {...place,img,region,style:{"--from":a,"--to":b},nights,
    dates:(when || "Даты пока не выбраны")+(nights>0?" · "+nights+" "+plural(nights,"ночь","ночи","ночей"):"")};
}
function journeyState(t,clock=tripTodayState(t)){
  const phase=tripPhase(t,clock.today);
  const live=phase.key==="in_trip",past=["completed","cancelled"].includes(phase.key),draft=phase.key==="draft";
  const event=live && nextEvent(clock), days=calendarGap(clock.today,t.df), duration=calendarGap(t.df,t.dt);
  const flight=clock.timeline.some(e=>e.type==="flight"&&e.date===t.df&&e.raw?.direction!=="return");
  const label=live?"День "+(calendarGap(t.df,clock.today)+1)+(duration!=null?" из "+(duration+1):""):
    days>0&&!past&&!draft?(flight?"До вылета ":"До поездки ")+days+" "+plural(days,"день","дня","дней"):phase.label;
  const moment=event?[event.date===clock.today?"Сегодня":fmtShort(parseDay(event.date)),event.time].filter(Boolean).join(" · "):"В путешествии";
  return {live,past,draft,event,label,moment,phase};
}
function JourneyFaces({people,members=[]}){
  return <span className="jr-faces">{people.slice(0,4).map((tr,i)=>{
    const photo=members.find(m=>tr.memberId!=null && String(m.id)===String(tr.memberId))?.photoUrl;
    if(isSlot(tr))return <span className="jr-empty-face" key={tr.id||i}><Slot/></span>;
    return <span key={tr.id||i} style={{background:gradFor((tr.name||"X").slice(0,2))}}>{photo?<img alt="" src={photo}/>:String(tr.name||"?").split(/\s+/).map(v=>v[0]).join("").slice(0,2).toUpperCase()}</span>
  })}</span>;
}
function JourneyProgress({pct}){
  return <div className="jr-progress"><div>Подготовка <b>{pct}%</b></div><progress max="100" value={pct} aria-label="Подготовка"/></div>;
}
function TripCard({t,onOpen,featured=false}){
  const v=journeyView(t),st=journeyState(t),people=activeTravelers(t);
  const prep=!st.live&&!st.draft&&!st.past;
  const step=prep && nextAction(t);
  const target=st.live?"timeline":prep&&step.act==="overview"?"settings":prep?({services:"extras",prep:"extras"})[step.block]||step.block:null;
  return <article className={"jr-card"+(featured?" jr-featured":st.draft?" jr-draft":"")} style={v.style}>
    <button className="jr-over" onClick={()=>onOpen(t.id)} aria-label={"Открыть поездку "+v.title}>
      <span>{featured&&<small className="tw-kicker">{st.live?"Сейчас в пути":"Ближайшая поездка"}</small>}<strong>{v.title}</strong> {v.detail && <span>{v.detail}</span>}
      <small>{v.dates}</small>{!st.draft&&<small>{st.label}</small>}{featured&&(routeText(t)||t.route?.codes)&&<small>{routeText(t)||t.route?.codes}</small>}</span>
      <img src={v.img} loading={featured?"eager":"lazy"} fetchPriority={featured?"high":"auto"} alt=""/>
    </button>
    <div className="jr-meta">
      <button aria-label={"Состав группы, "+people.length} onClick={()=>onOpen(t.id,"people")}><JourneyFaces people={people} members={t.members||[]}/>{people.length>4?"+"+(people.length-4):null}{featured&&<small>{people.filter(x=>!isSlot(x)).length} из {people.length}</small>}</button>
      {prep && !featured && <JourneyProgress pct={tripProgress(t).pct}/>}
    </div>
    {prep&&featured&&<JourneyProgress pct={tripProgress(t).pct}/>}
    <button className="jr-action" onClick={()=>onOpen(t.id,target)}>
      <span>{(prep||st.live)&&<small>{st.live?st.moment:step.block?"Следующий шаг":"Подготовка"}</small>}
      {st.live?st.event?.title || "Открыть таймлайн":st.draft?"Продолжить планирование":st.past?"Посмотреть поездку":step.block?step.title:"Всё готово"}</span>
      <Icon d={I.chevR} color="#fff" size={17}/>
    </button>
  </article>;
}

function formatSchedule(x) {
	return [x.startDate ? `${ddmm(x.startDate)}${x.startTime ? " " + x.startTime : ""}` : "", x.endDate ? `${ddmm(x.endDate)}${x.endTime ? " " + x.endTime : ""}` : ""].filter(Boolean).join(" — ");
}
function costPreview(x){
 const n=x.splitTravelerIds?.length||1,scale=currencyScale(x.currency||"EUR");
 const total=Math.round((Number(x.priceAmount)||0)*(x.pricingMode==="per_person"?n:1)*scale);
 const paid=(x.payments||[]).reduce((sum,p)=>sum+Math.round((Number(p.amount)||0)*scale),0);
 return {total:total/scale,paid:paid/scale,n};
}
function paymentIssue(x){
 const {total,paid}=costPreview(x);
 if(!total)return "";
 if(x.payments?.some(p=>!(Number(p.amount)>0)))return "Укажите сумму платежа или удалите пустую строку";
 if(!paid&&!x.planned)return "Укажите, кто оплатил расход, или выберите «Ещё не платили»";
 return "";
}
function validCostForm(x, kind) {
 if(kind==="transport"){
  if((x.startTime||x.endTime||x.endDate)&&!x.startDate)return "Укажите дату отправления";
  if(x.startTime&&x.endTime&&(!x.endDate||x.endDate===x.startDate)&&x.endTime<x.startTime)return "Для ночного маршрута выберите дату прибытия";
 }
	if (x.startDate && x.endDate && (x.endDate < x.startDate || kind === "stays" && x.endDate === x.startDate)) return "Дата окончания должна быть позже начала";
	if (x.priceAmount !== "" && x.priceAmount != null && (!Number.isFinite(Number(x.priceAmount)) || Number(x.priceAmount) < 0 || Number(x.priceAmount) > 1e8)) return "Укажите корректную стоимость";
	if ((x.payments || []).some((p) => p.amount !== "" && p.amount != null && (!Number.isFinite(Number(p.amount)) || Number(p.amount) < 0 || Number(p.amount) > 1e8))) return "Укажите корректные суммы оплат";
 const {total,paid}=costPreview(x);
 if(paid>total)return "Оплаты превышают стоимость. Укажите фактически внесённые суммы";
 if(total&&x.splitTravelerIds?.length===0)return "Выберите, на кого делим расход";
 if(x.payments?.some(p=>Number(p.amount)>0&&!p.travelerId))return "Укажите, кто заплатил";
	return null;
}
function sharedRouteSegments(route) {
	const out = [], seen = new Set();
	const add = (arr) => {
		if (Array.isArray(arr)) {
			for (const s of arr) if (s && s.mode !== "ferry") {
				const k = [
					s.flightNumber,
					s.fromCode,
					s.toCode,
					s.departISO,
					s.direction
				].join("|");
				if (!seen.has(k)) {
					seen.add(k);
					out.push(s);
				}
			}
		}
	};
	if (!route) return out;
	add(route.segments);
	if (route.outbound) add(route.outbound.segments);
	if (route.return) add(route.return.segments);
	if (route.returnRoute) add(route.returnRoute.segments);
	return out;
}
function memberInitials(m) {
	const n = String(m && (m.displayName || [m.firstName, m.lastName].filter(Boolean).join(" ")) || "?").trim();
	return n.split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase() || "?";
}
const COST_CURRENCIES = [
	"EUR",
	"USD",
	"RUB",
	"NOK",
	"JPY",
	"GBP",
	"AED",
	"TRY",
	"CNY",
	"THB"
];
const currencySymbol = (c) => ({
	EUR: "€",
	USD: "$",
	RUB: "₽",
	NOK: "NOK",
	JPY: "¥",
	GBP: "£",
	AED: "AED",
	TRY: "₺",
	CNY: "¥",
	THB: "฿"
})[String(c || "").toUpperCase()] || String(c || "EUR").toUpperCase();
const money = (n, c) => {
	const v = Number(n);
	if (!Number.isFinite(v)) return "—";
	const cur = String(c || "EUR").toUpperCase();
	const scale = currencyScale(cur), rounded = Math.round(v * scale) / scale;
	if (cur === "RUB") return `${rounded.toLocaleString("ru-RU")} ₽`;
	if ([
		"EUR",
		"USD",
		"JPY",
		"GBP",
		"TRY",
		"CNY",
		"THB"
	].includes(cur)) return `${currencySymbol(cur)}${rounded.toLocaleString("ru-RU")}`;
	return `${rounded.toLocaleString("ru-RU")} ${cur}`;
};
function FlightStamp({event}){
 const legs=event.legs,first=legs[0],last=legs.at(-1);
 const city=(name,code)=>port(code)?.city||name||code;
 const from=city(first.fromName,first.fromCode),to=city(last.toName,last.toCode);
 const numbers=legs.map(l=>prettyFlightNumber(l.flightNumber)).filter(Boolean).join(" → ");
 const date=ticketView(last).arrival;
 const end=last.arriveTime||last.arriveHM||last.arriveISO?.slice(11,16);
 const elapsed=first.departISO&&last.arriveISO&&[first.departISO,last.arriveISO].every(v=>/(Z|[+-]\d\d:\d\d)$/.test(v))?Math.round((Date.parse(last.arriveISO)-Date.parse(first.departISO))/60000):0;
 const duration=m=>Math.floor(m/60)+" ч "+(m%60?m%60+" мин":"");
 const stops=legs.length-1;
 return <article className="tw-flight-stamp" data-event-id={event.id}>
  <header><span>{event.start?"Начало поездки":"Перелёт"}</span>{!!stops&&<span>{stops} {plural(stops,"пересадка","пересадки","пересадок")}</span>}</header>
  <h3>{from&&to?from+" → "+to:numbers||"Перелёт"}</h3>
  {from&&to&&numbers&&<small>{numbers}{legs.some(l=>l.hint)?" · сверить с билетом":""}</small>}
  {(event.time||end)&&<div className="tw-times"><div>{fmtShort(parseDay(event.date))}<b>{event.time||"—"}</b>{first.fromCode}</div><div>{date?fmtShort(parseDay(date)):"Прилёт"}<b>{end||"—"}</b>{last.toCode}</div></div>}
  {legs.some(l=>l.scheduleHint)&&<small>По расписанию · местное время</small>}
  {elapsed>0&&<small>В пути {duration(elapsed)} · время местное</small>}
  {legs.slice(1).map((l,i)=>{
    const stop=city(legs[i].toName,legs[i].toCode),gap=legGapMin(legs[i],l);
    return stop?<small key={i}>Пересадка · {stop}{gap&&" · "+duration(gap)}{legs[i].toCode&&l.fromCode&&legs[i].toCode!==l.fromCode?" · смена аэропорта":""}</small>:null
  })}
  {!(event.time&&end)&&<small>Расписание пока неполное</small>}
  {legs.length>1&&<details><summary>Рейсы по порядку</summary>{legs.map((l,i)=><p key={i}>{[prettyFlightNumber(l.flightNumber),l.fromCode&&l.toCode&&l.fromCode+" → "+l.toCode,l.departTime||l.departISO?.slice(11,16)].filter(Boolean).join(" · ")}</p>)}</details>}
 </article>
}
function tripTimeline(t) {
	const out = [], seen = new Set();
	const add = (e) => {
		if (!e || !e.date) return;
		const k = [
			e.type,
			e.title,
			e.date,
			e.time,
			e.endTime
		].join("|");
		if (seen.has(k)) return;
		seen.add(k);
		const sortTime = e.sortTime || e.time || (e.type === "trip-start" ? "00:00" : e.type === "trip-end" ? "23:58" : "23:59");
		out.push({
			...e,
			sort: `${e.date}T${sortTime}`
		});
	};
	const startDate = String(t && t.df || "").slice(0, 10), endDate = String(t && t.dt || t && t.df || "").slice(0, 10);
  for(const point of itinerary(t))if(point.from)add({type:"stop",date:point.from,id:"stop-"+point.id,title:point.city,sub:stopKinds[point.kind]+" · "+point.country,location:point.city,raw:point});
	if (startDate) add({
		id: "trip-start",
		type: "trip-start",
		date: startDate,
		sortTime: "00:00",
		title: "Начало поездки",
		sub: [t.ocName && t.dcName ? `${t.ocName} → ${t.dcName}` : "", t.dcName || t.country || ""].filter(Boolean).join(" · "),
		location: t.dcName || ""
	});
	const addFlight = (x, idx, src,bundle) => {
		if (!x) return;
		const date = String(x.departISO || x.date || "").slice(0, 10), time = (x.departTime || x.departHM || String(x.departISO || "").slice(11, 16) || "").slice(0, 5);
		if (!date) return;
		const arriveDate = ticketView(x).arrival, arriveTime = (x.arriveTime || x.arriveHM || String(x.arriveISO || "").slice(11, 16) || "").slice(0, 5);
		add({
			id: `fl-${src}-${idx}`,
      bundle,
			type: "flight",
			date,
			time,
			endTime: arriveTime,
			title: `${prettyFlightNumber(x.flightNumber) || "Перелёт"}`,
			sub: [x.fromCode && x.toCode ? `${x.fromCode} → ${x.toCode}` : "", x.aircraft || ""].filter(Boolean).join(" · "),
			location: x.fromName || x.fromCode || "",
			raw: x
		});
		if (arriveDate && (arriveDate !== date || arriveTime)) add({
			id: `fl-arr-${src}-${idx}`,
			type: "flight-arrival",
			date: arriveDate,
			time: arriveTime,
			title: `Прилёт · ${prettyFlightNumber(x.flightNumber) || "рейс"}`,
			sub: x.toCode || x.toName || "",
			location: x.toName || x.toCode || "",
			raw: x
		});
	};
  let routeIndex=0,previous;
  sharedRouteSegments(t.route).forEach((x,i)=>{
    const gap=previous&&legGapMin(previous,x);
    if(!previous||previous.direction!==x.direction||!previous.toCode||previous.toCode!==x.fromCode||!gap||gap>720||previous.toCode===t.dc)routeIndex++;
    addFlight(x,i,"route","route-"+routeIndex);previous=x;
  });
  const byTicket=new Map(airPlan(t).rows.map(r=>[r.j,r.legs]));
	(t.flightJourneys || []).forEach((j, ji) => (byTicket.get(j)||j.legs||[]).forEach((x, i) => addFlight(x, `${ji}-${i}`, "journey","journey-"+ji)));
	(t.manualFlights || []).forEach((x, i) => addFlight(byTicket.get(x)?.[0]||legView(x), i, "manual"));
	for (const x of t.stays || []) {
		if (x.startDate) add({
			id: `stay-in-${x.id}`,
			type: "stay",
			date: x.startDate,
			time: x.startTime || "",
			title: `Заезд · ${x.name}`,
			sub: x.location || "",
			location: x.location || x.name,
			raw: x
		});
		if (x.endDate) add({
			id: `stay-out-${x.id}`,
			type: "stay-out",
			date: x.endDate,
			time: x.endTime || "",
			title: `Выезд · ${x.name}`,
			sub: x.location || "",
			location: x.location || x.name,
			raw: x
		});
	}
	for (const x of t.transport || []) {
		if (x.startDate) add({
			id: `transport-${x.id}`,
			type: "transport",
			date: x.startDate,
			time: x.startTime || "",
			endTime: x.endDate && x.endDate === x.startDate ? x.endTime || "" : "",
			title: x.name,
			sub: x.location || x.notes || "",
			location: x.location || "",
			raw: x
		});
		if (x.endDate && x.endDate !== x.startDate) add({
			id: `transport-end-${x.id}`,
			type: "transport-end",
			date: x.endDate,
			time: x.endTime || "",
			title: `Завершение · ${x.name}`,
			sub: x.location || x.notes || "",
			location: x.location || "",
			raw: x
		});
	}
	for (const x of [...(t.activities||[]),...(t.custom||[]).filter(item=>!item.budgetOnly)]) if (x.startDate) add({
		id: `activity-${x.id}`,
		type: (t.custom||[]).includes(x)?"prep":"activity",
		date: x.startDate,
		time: x.startTime || "",
		endTime: x.endTime || "",
		title: x.name,
		sub: x.location || x.notes || "",
		location: x.location || "",
		raw: x
	});
	if (endDate) add({
		id: "trip-end",
		type: "trip-end",
		date: endDate,
		sortTime: "23:58",
		title: "Завершение поездки",
		sub: t.dcName || t.country || "",
		location: t.dcName || ""
	});
	return out.sort((a, b) => a.sort.localeCompare(b.sort));
}
function travelerReadiness(t, tr, budget) {
	const docs = !isSlot(tr)&&tripBlocks(t).docs ? tripDocs(t) : [], state = t.travelerStates && t.travelerStates[tr.id] || {};
	const items = [];
	for (const doc of docs.filter((d) => d.required !== false)) {
		const done = documentChecked(t,tr,doc.id);
		items.push({
			id: `doc:${doc.id}`,
			label: doc.name,
			done,
			kind: "doc", entry:doc.entry||t.df,days:doc.P,status:docStatus(doc,doc.entry||t.df)
		});
	}
	const memberId = String(tr.memberId || "");
	if (memberId) for (const q of visiblePolls(t.askGroup).filter((x) => x.status === "open")) items.push({
		id: `ask:${q.id}`,
		label: `Ответить: ${q.title}`,
		done: !!(q.votes && q.votes[memberId]),
		kind: "ask"
	});
	for (const task of state.tasks || []) items.push({
		id: `task:${task.id}`,
		label: task.name,
		done: !!task.done,
		kind: "task"
	});

	const done = items.filter((x) => x.done).length;
	return {
		items,
		done,
		total: items.length,
		pct: items.length ? Math.round(done / items.length * 100) : 100
	};
}
function isoOffsetMinutes(v) {
	const x = String(v || "").trim();
	if (!x) return null;
	if (/Z$/i.test(x)) return 0;
	const m = x.match(/([+-])(\d{2}):?(\d{2})$/);
	if (!m) return null;
	const n = (Number(m[2]) * 60 + Number(m[3])) * (m[1] === "-" ? -1 : 1);
	return Number.isFinite(n) ? n : null;
}
function tripClock(t) {
	const refs = [], push = (v) => {
		const off = isoOffsetMinutes(v), ms = Date.parse(v);
		if (off != null && Number.isFinite(ms)) refs.push({
			off,
			ms
		});
	};
	for (const x of sharedRouteSegments(t && t.route)) {
		push(x && x.departISO);
		push(x && x.arriveISO);
	}
	for (const j of t && t.flightJourneys || []) for (const x of j && j.legs || []) {
		push(x && x.departISO);
		push(x && x.arriveISO);
	}
	for (const x of t && t.manualFlights || []) {
		push(x && x.departISO);
		push(x && x.arriveISO);
	}
	const now = Date.now();
	refs.sort((a, b) => a.ms - b.ms);
	const past = refs.filter((x) => x.ms <= now), off = past.length ? past[past.length - 1].off : refs.length ? refs[0].off : null;
	if (off == null) {
		const d = new Date();
		return {
			today: iso(d),
			hm: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
			offsetMinutes: null
		};
	}
	const d = new Date(now + off * 6e4);
	return {
		today: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
		hm: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
		offsetMinutes: off
	};
}
function tripTodayState(t) {
	const clock = tripClock(t), today = clock.today, active = !!t.df && today >= String(t.df).slice(0, 10) && today <= String(t.dt || t.df).slice(0, 10), timeline = tripTimeline(t), todayEvents = timeline.filter((x) => x.date === today);
	const next = todayEvents.find((x) => !x.time || x.time >= clock.hm) || null;
	return {
		today,
		active,
		timeline,
		todayEvents,
		next,
		nowHM: clock.hm,
		offsetMinutes: clock.offsetMinutes
	};
}
function prettyFlightNumber(v) {
	const n = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
	const m = n.match(/^([A-Z0-9]{2})([0-9]{1,4}[A-Z]?)$/);
	return m ? `${m[1]} ${m[2]}` : n;
}
function legGapMin(a, b) {
	try {
		const x = new Date(a && a.arriveISO || 0), y = new Date(b && b.departISO || 0), m = Math.round((y - x) / 6e4);
		return Number.isFinite(m) && m > 0 && m < 1440 ? m : null;
	} catch (e) {
		return null;
	}
}
function journeyWarnings(legs) {
	const out = [];
	for (let i = 1; i < (legs || []).length; i++) {
		const a = legs[i - 1] || {}, b = legs[i] || {};
		if (a.toCode && b.fromCode && String(a.toCode).toUpperCase() !== String(b.fromCode).toUpperCase()) out.push(`Между рейсами смена аэропорта: ${a.toCode} → ${b.fromCode}`);
		try {
			if (a.arriveISO && b.departISO && new Date(b.departISO) <= new Date(a.arriveISO)) out.push(`Проверьте порядок рейсов ${prettyFlightNumber(a.flightNumber)} → ${prettyFlightNumber(b.flightNumber)}: время пересекается`);
		} catch (e) {}
	}
	return out;
}
function SharedTripScreen({ t, initialBlk, onBack, onUpdate, onDelete, onLeaveTrip, onFindTickets, goHotels, goDocs, setToast, onReplaceTrip, onUndoable, syncIssue="", syncState = "saved", onRetrySync, bottomStr = "0px" }) {
  const [MapHeader,setMapHeader]=useState(null);
  useEffect(()=>{
    let live=true;
    import("./RouteBanner.jsx").then(m=>{if(live)setMapHeader(()=>m.default)}).catch(()=>{/* Keep the standard trip header offline. */});
    return ()=>{live=false};
  },[]);

  const polls=visiblePolls(t.askGroup);
  const tickets=ticketSummary(t);
  const [askBusy,setAskBusy]=useState(false),[askError,setAskError]=useState("");
  const writes=useRef(new Set()),lastAsk=useRef(null);
  const guarded=async(key,fn)=>{
    if(writes.current.has(key))return;
    writes.current.add(key);
    try{return await fn()}finally{writes.current.delete(key)}
  };
	const p = tripProgress(t), d = daysTo(t.df), act = nextAction(t), bOn = tripBlocks(t), docs = bOn.docs ? tripDocs(t) : [];
	const isCreator = t._viewer ? !!t._viewer.isCreator : true;
	const members = t.members && t.members.length ? t.members : [{
		id: "local",
		displayName: "Вы"
	}];
	const meId = t._viewer && String(t._viewer.id || "");
	const travelers = activeTravelers(t), budget = budgetSummary(t), today = tripTodayState(t);
  const [datesOpen,setDatesOpen]=useState(false);
  const [photoBusy,setPhotoBusy]=useState(false), [,tick]=useState(0);
  const [anchor,setAnchor]=useState(null);
  useEffect(()=>{const timer=setInterval(()=>tick(x=>x+1),60000);return ()=>clearInterval(timer)},[]);
  useEffect(()=>{
    if(!anchor)return;
    const timer=setTimeout(()=>{
      Array.from(document.querySelectorAll("[data-event-id]")).find(el=>el.dataset.eventId===(flightCards(today.timeline,t).find(c=>c.aliases?.includes(anchor))?.id||anchor))?.scrollIntoView({block:"center"});
      setAnchor(null);
    },120);
    return ()=>clearTimeout(timer)
  },[anchor]);
	const viewerTraveler = travelers.find(x=>meId&&String(x.memberId)===meId)||(!meId?budget.me||travelers[0]:null);
	const [mode, setMode] = useState(initialBlk === "group" ? "group" : "trip");
	const [open, setOpen] = useState(() => ({
		tickets: initialBlk === "tickets",
		lodging: initialBlk === "lodging",
		transport: initialBlk === "transport",
		activities: initialBlk === "activities",
		docs: initialBlk === "docs",
		prep: initialBlk === "extras",
		timeline: false
	}));
	const [sectionMenu,setSectionMenu]=useState(null);
  const [funOnly,setFunOnly]=useState(false);
  const openTimeline=()=>{setFunOnly(false);setTimelineOpen(true)};
  const [peopleOpen, setPeopleOpen] = useState(initialBlk==="people"), [travelerOpen, setTravelerOpen] = useState(null);
	const [settingsOpen, setSettingsOpen] = useState(initialBlk==="settings"), [budgetOpen, setBudgetOpen] = useState(initialBlk === "budget"), [timelineOpen, setTimelineOpen] = useState(initialBlk === "timeline"), [activityOpen, setActivityOpen] = useState(initialBlk === "activity");
	const [renameValue, setRenameValue] = useState(t.title || ""), [inviteOpen, setInviteOpen] = useState(false), [inviteUrl, setInviteUrl] = useState("");
	const [inviteError, setInviteError] = useState("");
	const [panelBusy, setPanelBusy] = useState(false), [panelBotUrl, setPanelBotUrl] = useState(""), [panelNotice, setPanelNotice] = useState("");
	const panelInFlight = useRef(false), inviteInFlight = useRef(false);
	const latestTripRef = useRef(t); latestTripRef.current = t;
	const [askOpen, setAskOpen] = useState(false), [askTitle, setAskTitle] = useState(""), [askDesc, setAskDesc] = useState(""), [askType, setAskType] = useState("yesno"), [askOptions, setAskOptions] = useState(["Да", "Нет"]);
	const emptyCost = () => ({
		name: "",
		priceAmount: "",
		currency: t.baseCurrency || "EUR",
		pricingMode: "total",
		splitTravelerIds: travelers.map((x) => x.id),
		payments: [],
		startDate: "",
		endDate: "",
		startTime: "",
		endTime: "",
		location: "",
		notes: ""
	});
	const [addSec, setAddSec] = useState(null), [addForm, setAddForm] = useState(emptyCost());
	const [editCost, setEditCost] = useState(null), [travelerName, setTravelerName] = useState("");
	const [flightOpen, setFlightOpen] = useState(()=>initialBlk==="tickets"&&!ticketSummary(t).total), [journeyLegs, setJourneyLegs] = useState([{
		flightNumber: "",
		date: t.df || ""
	}]);
	const [flightExpanded, setFlightExpanded] = useState({});
	const [journeyCost, setJourneyCost] = useState(emptyCost());
	const [docOpen, setDocOpen] = useState(() => {
		if (typeof initialBlk !== "string" || !initialBlk.startsWith("document:")) return null;
		const docId = initialBlk.slice("document:".length);
		return docs.find((x) => String(x.id) === String(docId)) || null;
	}), [docWizard, setDocWizard] = useState(null);
	const [chatOpen, setChatOpen] = useState(false), [chatText, setChatText] = useState(""), [chatBusy, setChatBusy] = useState(false);
	const [messages, setMessages] = useState([{
		role: "assistant",
		text: `Я знаю план «${t.title}». Спроси про готовность, бюджет, рейсы, таймлайн или решения группы.`
	}]);
	const [fxBusy, setFxBusy] = useState(false), [baseDraft, setBaseDraft] = useState(t.baseCurrency || "EUR");
	const [settleBusy, setSettleBusy] = useState(false);
	const [importOpen, setImportOpen] = useState(false), [importText, setImportText] = useState(""), [importBusy, setImportBusy] = useState(false), [importResult, setImportResult] = useState(null);
	const [activitySeen, setActivitySeen] = useState(() => store.get(`activity_seen_${t.id}`, ""));
	const [confirmDanger, setConfirmDanger] = useState(null);
	const [docsExpanded, setDocsExpanded] = useState(initialBlk === "docs");
	const [addPlanOpen, setAddPlanOpen] = useState(false);
	const [hiddenSectionsOpen, setHiddenSectionsOpen] = useState(false), holdTimer = useRef(null), holdTriggered = useRef(false);
	const [transferTo, setTransferTo] = useState(""), [transferBusy, setTransferBusy] = useState(false);
	const chatHistory = useRef(null), [chatPending, setChatPending] = useState(false);
	const [publishOpen, setPublishOpen] = useState(false), [publishBusy, setPublishBusy] = useState(false);
	const publication = t.publication && typeof t.publication === "object" ? t.publication : {};
	const publicBudgetAuto = budget.baseTotal != null && travelers.length ? Math.round(budget.baseTotal / Math.max(1, travelers.length)) : "";
	const defaultPubForm = () => ({
		description: publication.description || "",
		freeSeats: Math.max(1, (Number(publication.capacity) || travelers.length + 2) - travelers.length),
		budgetMin: publication.budgetMin || publicBudgetAuto,
		budgetMax: publication.budgetMax || publicBudgetAuto,
		currency: publication.currency || budget.baseCurrency || t.baseCurrency || "RUB",
		costMode: publication.costMode || "split",
		covered: Array.isArray(publication.covered) ? publication.covered : [],
		tags: Array.isArray(publication.tags) ? publication.tags : [],
		preferredGender: publication.preferredGender || "any",
		ageMin: publication.ageMin || 18,
		ageMax: publication.ageMax || 45
	});
	const [pubForm, setPubForm] = useState(defaultPubForm);
	const upd = (fn) => onUpdate(t.id, fn);
	const creatorUpd = (fn) => {
		if (!isCreator) {
			setToast("Это может изменить только создатель поездки");
			return;
		}
		onUpdate(t.id, fn);
	};
	const replace = (trip) => {
		if (trip) onReplaceTrip(trip);
	};
	const checks = t.checks || {}, svcChecks = checks.services || {};
	const stays = t.stays || [], timeline = today.timeline;
  const displayTimeline=flightCards(timeline,t);
	const legacyLodgeTotal = bOn.lodging && !t.lodgingOff ? 1 + Number(stopoverNeedsHotel(t.route?.stopover)) : 0;
	const lodgeTotal = stays.length ? stays.length : legacyLodgeTotal;
	const lodgeDone = stays.length ? stays.filter((x) => x.done).length : legacyLodgeTotal ? (checks.lodgeMain ? 1 : 0) + (stopoverNeedsHotel(t.route?.stopover) && checks.lodgeStop ? 1 : 0) : 0;
	const docsRequired = docs.filter((x) => x.required !== false), docsUnits = docsRequired.reduce((a, d) => {
		const c = tripDocCompletion(t, d);
		return {
			done: a.done + c.done,
			total: a.total + c.total
		};
	}, {
		done: 0,
		total: 0
	});
	const docsDone = docsUnits.done;
	const openAskCount = (t.askGroup || []).filter((x) => x.status === "open").length;
  const myBalances=budget.groups.filter(g=>g.myBalance!==0);
  const outstanding=budget.groups.flatMap(g=>g.items.filter(it=>!it.estimate&&Math.round(it.paidAmount*g.scale)<Math.round(it.total*g.scale)));
  const estimates=budget.groups.some(g=>g.items.some(it=>it.estimate));
  const balanceText=myBalances.length===1?(myBalances[0].myBalance>0?"Вам вернут ":"Ваш долг ")+money(Math.abs(myBalances[0].myBalance),myBalances[0].currency):myBalances.length?"Расчёты":outstanding.length?"Уточнить оплату":!budget.groups.length?"Добавить":estimates?"Есть оценка":"Нет долгов";
	const viewerDebtCount = budget.groups.reduce((n, g) => n + (Number(g.myBalance || 0) < -.01 ? 1 : 0), 0);
	const timelinePrep = [
		...docsUnits.total ? [{
			icon: "📄",
			label: "Документы",
			value: `${docsDone}/${docsUnits.total}`,
			ok: docsDone === docsUnits.total
		}] : [],
		...openAskCount ? [{
			icon: "👥",
			label: "Решения группы",
			value: String(openAskCount),
			ok: false
		}] : [],
		...viewerDebtCount ? [{
			icon: "💸",
			label: "Расчёты",
			value: `${viewerDebtCount} открыто`,
			ok: false
		}] : []
	];
	const prepItems = [...(t.servicesAdded || []).map((id) => ({
		id: "svc:" + id,
		name: (EXTRA_SERVICES.find((x) => x.id === id) || {}).title || id,
		done: !!svcChecks[id],
		kind: "svc",
		raw: id
	})), ...(t.custom || []).filter((x) => !x.budgetOnly).map((x) => ({
		id: "custom:" + x.id,
		name: x.name,
		done: !!x.done,
		kind: "custom",
		raw: x.id,
		item: x
	}))];
	const routeSegs = sharedRouteSegments(t.route), manualJourneys = t.flightJourneys || [], legacyFlights = t.manualFlights || [];
	const flightCount = routeSegs.length + manualJourneys.reduce((n, j) => n + (j.legs || []).length, 0) + legacyFlights.length;
	const latestActivity = (t.activityLog || [])[0];
	const unseenActivity = (t.activityLog || []).filter((e) => !activitySeen || String(e.createdAt || "") > String(activitySeen)).length;
	const startAdd = (kind) => {
		setAddSec(kind);
		setAddForm(emptyCost());
	};
	const toggleSplit = (setter, id) => setter((f) => ({
		...f,
		splitTravelerIds: (f.splitTravelerIds || []).includes(id) ? f.splitTravelerIds.filter((x) => x !== id) : [...f.splitTravelerIds || [], id]
	}));
	const normalizePayments = (form) => (form.payments || []).map((x) => ({
		travelerId: x.travelerId,
		amount: Number(x.amount) || 0
	})).filter((x) => x.travelerId && x.amount > 0);
	const addPlanItem = () => {
    if(photoBusy)return setToast("Дождитесь обработки фото");
		const invalid = validCostForm(addForm, addSec);
		if (invalid) {
			setToast(invalid);
			return;
		}
  if(addSec==="expense"&&!(Number(addForm.priceAmount)>0))return setToast("Введите сумму расхода");
  if(addSec==="expense"&&paymentIssue(addForm))return setToast(paymentIssue(addForm));
		const name = addForm.name.trim();
		if (!name || !addSec) {
			setToast("Введите название");
			return;
		}
		const budgetOnly = addSec === "expense", key = budgetOnly ? "custom" : addSec;
		const item = {
			id: (budgetOnly ? "e" : key[0]) + Date.now(),
      photo:tripPhoto(addForm.photo)||undefined,
			name,
			done: budgetOnly,
			status: budgetOnly ? "confirmed" : "saved",
      planned:!!addForm.planned,
      ...(addForm.routeExpense?{routeExpense:true}:{}),
			budgetOnly,
			required: budgetOnly ? false : undefined,
			priceAmount: Number(addForm.priceAmount) || null,
			currency: addForm.currency || "EUR",
			pricingMode: addForm.pricingMode || "total",
			splitTravelerIds: (addForm.splitTravelerIds || []).length ? addForm.splitTravelerIds : travelers.map((x) => x.id),
			payments: normalizePayments(addForm),
			startDate: addForm.startDate || "",
			endDate: addForm.endDate || "",
			startTime: addForm.startTime || "",
			endTime: addForm.endTime || "",
			location: addForm.location || "",
			notes: addForm.notes || "",
			createdAt: new Date().toISOString()
		};
		upd((x) => {
			const block = key === "stays" ? "lodging" : key === "custom" ? budgetOnly ? null : "prep" : key;
			return {
				...x,
				[key]: [...x[key] || [], item],
				baseCurrency: x.baseCurrency || addForm.currency || "EUR",
				...block ? {
					blocksOn: {
						...tripBlocks(x),
						[block]: true
					},
					...block === "lodging" ? { lodgingOff: false } : {}
				} : {}
			};
		});
  if(budgetOnly)setBudgetOpen(true);
		setAddSec(null);
	};
	const patchArrayItem = (key, id, patch) => upd((x) => ({
		...x,
		[key]: (x[key] || []).map((y) => y.id === id ? {
			...y,
			...patch
		} : y)
	}));
	const toggleArr = (key, id) => {
		const cur = (t[key] || []).find((x) => x.id === id);
		const done = !cur?.done;
		patchArrayItem(key, id, {
			done,
			status: done ? "confirmed" : "saved"
		});
	};
	const toggleDoc = (id) => upd((x) => ({
		...x,
		checks: {
			...x.checks,
			docs: {
				...x.checks && x.checks.docs || {},
				[id]: !(x.checks && x.checks.docs && x.checks.docs[id])
			}
		}
	}));
	const togglePrep = (it) => {
		if (it.kind === "svc") upd((x) => ({
			...x,
			checks: {
				...x.checks,
				services: {
					...x.checks && x.checks.services || {},
					[it.raw]: !(x.checks && x.checks.services && x.checks.services[it.raw])
				}
			}
		}));
		else patchArrayItem("custom", it.raw, { done: !it.done });
	};
	const openCost = (kind, item) => {
		const c = itemCost(t, item), payments = itemPayments(t, item).map((x) => ({
			travelerId: x.travelerId,
			amount: String(x.amount)
		}));
		setEditCost({
			kind,
			id: item.id,
			...item,
			priceAmount: item.priceAmount || "",
			currency: item.currency || t.baseCurrency || "EUR",
			pricingMode: item.pricingMode || "total",
			splitTravelerIds: itemSplitIds(t, item),
			payments,
			startDate: item.startDate || "",
			endDate: item.endDate || "",
			startTime: item.startTime || "",
			endTime: item.endTime || "",
			location: item.location || "",
			notes: item.notes || "",
			_total: c && c.total
		});
	};
	const saveCost = () => {
    if(photoBusy)return setToast("Дождитесь обработки фото");
		if (!editCost) return;
		const invalid = validCostForm(editCost, editCost.kind);
		if (invalid) {
			setToast(invalid);
			return;
		}
    if(editCost.budgetOnly&&paymentIssue(editCost))return setToast(paymentIssue(editCost));
		const patch = {
      planned:!!editCost.planned,
      photo:tripPhoto(editCost.photo)||"",
			name: String(editCost.name || "").trim() || "Пункт",
			status: editCost.status || (editCost.done ? "confirmed" : "saved"),
			priceAmount: Number(editCost.priceAmount) || null,
			currency: editCost.currency || "EUR",
			pricingMode: editCost.pricingMode || "total",
			splitTravelerIds: (editCost.splitTravelerIds || []).length ? editCost.splitTravelerIds : travelers.map((x) => x.id),
			payments: normalizePayments(editCost),
			paidByTravelerId: null,
			startDate: editCost.startDate || "",
			endDate: editCost.endDate || "",
			startTime: editCost.startTime || "",
			endTime: editCost.endTime || "",
			location: editCost.location || "",
			notes: editCost.notes || ""
		};
		if (editCost.kind === "journey") patchArrayItem("flightJourneys", editCost.id, patch);
		else patchArrayItem(editCost.kind, editCost.id, patch);
		setEditCost(null);
	};
	const removePlanItem = (row) => {
		if (!row) return;
		const key = row.kind === "journey" ? "flightJourneys" : row.kind;
		const source = t[key] || [], idx = source.findIndex((x) => x.id === row.id), removed = source[idx];
		if (!removed) return;
		upd((x) => ({
			...x,
			[key]: (x[key] || []).filter((y) => y.id !== row.id)
		}));
		setEditCost(null);
		onUndoable && onUndoable("Пункт удалён", () => upd((x) => {
			const cur = [...x[key] || []];
			if (cur.some((y) => y.id === removed.id)) return x;
			cur.splice(Math.max(0, Math.min(idx, cur.length)), 0, removed);
			return {
				...x,
				[key]: cur
			};
		}));
	};
	const PriceBadge = ({ kind, item }) => {
		const c = itemCost(t, item);
		const ids = itemSplitIds(t, item), names = ids.map((id) => (travelers.find((x) => x.id === id) || {}).name).filter(Boolean);
		return <span onClick={(e) => {
			e.stopPropagation();
			openCost(kind, item);
		}} className="press" title={names.length ? `Делится: ${names.join(", ")}` : ""} style={{
			fontSize: 12,
			fontWeight: 800,
			color: c ? T.cyan : "#b7cde3",
			border: `1px solid ${c ? T.cyan + "55" : T.line}`,
			borderRadius: 999,
			padding: "3px 7px",
			cursor: "pointer",
			whiteSpace: "nowrap"
		}}>{c ? money(c.total, c.currency) : "＋ цена"}</span>;
	};
	const invite = async () => {
		if (!isCreator || inviteInFlight.current) return;
		if (syncState !== "saved") { setToast("Сначала дождитесь сохранения поездки"); return; }
		inviteInFlight.current = true;
		setInviteOpen(true);
		setInviteUrl("");
		setInviteError("");
		
		try {
			const r = await sharedApi("invite-trip", { tripId: t.id });
			if (r.ok && r.url) { setInviteUrl(r.url); if (r.trip && latestTripRef.current === t) replace(r.trip); }
			else setInviteError(r.error === "telegram required" ? "Откройте TripWise в Telegram для приглашения" : "Не удалось создать приглашение. Повторите попытку.");
		} finally { inviteInFlight.current = false; }
	};
	const copyInvite = async () => {
		try { await navigator.clipboard.writeText(inviteUrl); setToast("Ссылка скопирована"); }
		catch { setToast("Не удалось скопировать. Используйте «Отправить» или выделите ссылку."); }
	};
	const openPanelBot = () => {
		const tg = window.Telegram?.WebApp;
		if (tg?.openTelegramLink) tg.openTelegramLink(panelBotUrl);
		else window.open(panelBotUrl, "_blank", "noopener,noreferrer");
	};
	const sendPanel = async () => {
		if (panelInFlight.current) return;
		if (syncState !== "saved") { setToast("Сначала дождитесь сохранения поездки"); return; }
		panelInFlight.current = true; setPanelBusy(true); setPanelNotice(""); setPanelBotUrl("");
		try {
			const prepared = await sharedApi("trip-cockpit-prepare", {tripId:t.id}, 20e3);
			if (prepared.botUrl) setPanelBotUrl(prepared.botUrl);
			if (!prepared.ok || !prepared.ticket) {
				setPanelNotice(prepared.error === "telegram required" ? "Откройте TripWise в Telegram." : prepared.error || "Не удалось подготовить пульт.");
				return;
			}
			const ctrl = new AbortController();
			const timer = setTimeout(() => ctrl.abort(), 45e3);
			try {
				const response = await fetch("/api/trip-widget", {method:"POST", headers:{"Content-Type":"application/json"},
					body:JSON.stringify({ticket:prepared.ticket}), signal:ctrl.signal});
				const r = await response.json().catch(() => ({}));
				if (!r.recorded && r.messageId && r.ok) {
					const receipt = await sharedApi("trip-cockpit-finish", {ticket:prepared.ticket,
						result:{status:"sent",messageId:r.messageId,proof:r.proof}}, 12e3);
					r.recorded = !!receipt.ok;
				}
				setPanelNotice(r.ok ? (r.recorded ? (r.updated ? "Кнопочный пульт обновлён в чате с ботом." : "Кнопочный пульт отправлен в чат с ботом.") : "Пульт отправлен. Проверьте чат с ботом.") :
					r.error === "TELEGRAM_403" ? "Откройте бота и нажмите «Начать», затем повторите." :
					r.uncertain ? "Нет подтверждения Telegram. Проверьте чат с ботом перед повтором." :
					r.detail ? `${r.error || "Telegram"}: ${r.detail}` : r.error || "Не удалось отправить пульт.");
			} catch {
				setPanelNotice("Нет подтверждения доставки. Проверьте чат с ботом перед повтором.");
			} finally { clearTimeout(timer); }
		} finally { panelInFlight.current = false; setPanelBusy(false); }
	};
	const shareInvite = async () => {
		if (!inviteUrl) return;
    const v=journeyView(t);
    const text=inviteMessage(v);
		const tg = typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp;
		const url = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`;
		try {
			if (tg && tg.openTelegramLink) tg.openTelegramLink(url);
			else window.open(url, "_blank");
		} catch (e) {
			await copyInvite();
		}
	};
	const removeMember = async (m) => {
		const r = await sharedApi("remove-member", {
			tripId: t.id,
			memberId: m.id
		});
		if (r.ok && r.trip) {
			replace(r.trip);
			setToast(r.inviteRotated ? "Участник удалён · старая ссылка отозвана" : "Участник удалён");
		} else setToast("Не удалось удалить участника");
	};
	const leaveTrip = async () => {
		const r = await sharedApi("leave-trip", { tripId: t.id });
		if (r.ok) {
			setSettingsOpen(false);
			setPeopleOpen(false);
			onLeaveTrip && onLeaveTrip(t.id);
			setToast("Вы вышли из поездки");
		} else setToast("Не удалось выйти из поездки");
	};
	const addTraveler = () => {
		if (!isCreator) return;
		const name = travelerName.trim() || `Путешественник ${travelers.length + 1}`;
		creatorUpd((x) => {
			const cur = activeTravelers(x);
			return {
				...x,
				travelers: [...x.travelers || [], {
					id: "tr" + Date.now(),
					name,
					memberId: null,
					active: true,
					createdAt: new Date().toISOString()
				}],
				travelerTarget: cur.length + 1
			};
		});
		setTravelerName("");
	};
	const removeTraveler = (tr) => {
		if (!isCreator) return;
		if (tr.memberId) {
			setToast("Сначала удалите пользователя из поездки — его финансовый слот останется отдельно");
			return;
		}
		creatorUpd((x) => {
			const cur = activeTravelers(x);
			return {
				...x,
				travelers: (x.travelers || []).map((y) => y.id === tr.id ? {
					...y,
					active: false
				} : y),
				travelerTarget: Math.max(1, cur.length - 1)
			};
		});
	};
	const saveTitle = () => {
		const title = renameValue.trim();
		if (!title) {
			setToast("Название не может быть пустым");
			return;
		}
		creatorUpd((x) => ({
			...x,
			title: title.slice(0, 80)
		}));
		setSettingsOpen(false);
		setToast("Название обновлено");
	};
	const transferOwnership = async () => {
		if (!isCreator || !transferTo || transferBusy) return;
		setTransferBusy(true);
		const r = await sharedApi("transfer-ownership", {
			tripId: t.id,
			memberId: transferTo
		});
		setTransferBusy(false);
		if (r.ok && r.trip) {
			replace(r.trip);
			setSettingsOpen(false);
			setToast("Управление поездкой передано");
		} else setToast("Не удалось передать управление");
	};
	const openPublish = () => {
		setPubForm(defaultPubForm());
		setSettingsOpen(false);
		setPublishOpen(true);
	};
	const togglePubChip = (k, v) => setPubForm((f) => ({
		...f,
		[k]: (f[k] || []).includes(v) ? (f[k] || []).filter((x) => x !== v) : [...f[k] || [], v]
	}));
	const publishTrip = async () => {
		if (!isCreator || publishBusy) return;
		const free = Math.max(1, Math.min(20, Number(pubForm.freeSeats) || 1));
		setPublishBusy(true);
		const r = await sharedApi("publish-trip", {
			tripId: t.id,
			publication: {
				...pubForm,
				capacity: travelers.length + free,
				budgetMin: Number(pubForm.budgetMin) || 0,
				budgetMax: Number(pubForm.budgetMax) || 0
			}
		});
		setPublishBusy(false);
		if (r.ok && r.trip) {
			replace(r.trip);
			setPublishOpen(false);
			setToast("Поездка опубликована в витрине");
		} else setToast("Не удалось опубликовать поездку");
	};
	const unpublishTrip = async () => {
		if (!isCreator || publishBusy) return;
		setPublishBusy(true);
		const r = await sharedApi("unpublish-trip", { tripId: t.id });
		setPublishBusy(false);
		if (r.ok && r.trip) {
			replace(r.trip);
			setPublishOpen(false);
			setToast("Поездка снята с витрины");
		} else setToast("Не удалось снять публикацию");
	};
	const setAskKind = (kind) => {
		setAskType(kind);
		if (kind === "yesno") setAskOptions(["Да", "Нет"]);
		else if (kind === "approval") setAskOptions(["Подходит", "Нужно обсудить"]);
		else if (kind === "availability") setAskOptions(["Могу", "Не могу"]);
		else setAskOptions(["Вариант 1", "Вариант 2"]);
	};
  const createAsk=()=>guarded("create",async()=>{
    const title=askTitle.trim().slice(0,160),description=askDesc.trim().slice(0,500);
    const options=[...new Set(askOptions.map(x=>x.trim().slice(0,100)).filter(Boolean))].slice(0,6);
    if(!title||options.length<2){setAskError("Нужны вопрос и два разных варианта ответа");return}
    const data={tripId:t.id,title,description,type:askType,options};
    const signature=JSON.stringify(data);
    const match=q=>String(q.createdBy)===meId&&q.title===title&&q.status==="open"&&q.type===askType&&(q.description||"")===description&&JSON.stringify(q.options.map(o=>o.label))===JSON.stringify(options);
    if(polls.some(match)){setAskError("Такой вопрос уже открыт в группе");return}
    if(lastAsk.current?.signature!==signature)lastAsk.current={signature,requestId:crypto.randomUUID()};
    const {requestId}=lastAsk.current;
    setAskBusy(true);setAskError("");
    try{
      const check=async()=>{
        const r=await sharedApi("get-trip",{tripId:t.id},7000);
        return r.ok&&r.trip?.askGroup?.some(match)?r:null;
      };
      let result=lastAsk.current.attempted?await check():null;
      if(!result){
        lastAsk.current.attempted=true;
        const write=sharedApi("ask-group-create",{...data,requestId});
        const confirm=async()=>{
          for(let n=0;n<3;n++){
            await new Promise(resolve=>setTimeout(resolve,1400*(n+1)));
            if(lastAsk.current?.requestId!==requestId||!writes.current.has("create"))return write;
            const saved=await check();if(saved)return saved;
          }
          return write;
        };
        result=await Promise.race([write,confirm()]);
        if(!result?.ok)result=await check();
      }
      if(!result?.trip){setAskError("Не удалось подтвердить отправку. Повтор проверит, появился ли вопрос.");return}
      replace(result.trip);lastAsk.current=null;setAskOpen(false);setAskTitle("");setAskDesc("");setAskKind("yesno");setToast("Вопрос добавлен в группу")
    }finally{setAskBusy(false)}
  });

	const vote = async (poll, optionId) => guarded("poll"+poll.id,async()=>{
		const r = await sharedApi("ask-group-vote", {
			tripId: t.id,
			pollId: poll.id,
			optionId
		});
		if (r.ok && r.trip) replace(r.trip);
		else setToast("Голос не сохранён");
	});
	const resolvePoll = async (poll, optionId) => guarded("poll"+poll.id,async()=>{
		const r = await sharedApi("ask-group-resolve", {
			tripId: t.id,
			pollId: poll.id,
			optionId
		});
		if (r.ok && r.trip) {
			replace(r.trip);
			setToast("Решение зафиксировано");
		} else setToast("Не удалось зафиксировать решение");
	});
  const updateTasks=(tr,tasks,item)=>guarded("tasks"+tr.id,async()=>{
    const r=await sharedApi("traveler-status-update",{tripId:t.id,travelerId:tr.id,tasks,label:item.name,done:item.done});
    if(!r.ok||!r.trip){setToast("Не удалось сохранить задачу");return false}
    replace(r.trip);return true
  });
	const setTravelerDoc = (tr, doc, done) => guarded("doc"+tr.id+doc.id,async()=>{
		const r = await sharedApi("traveler-status-update", {
			tripId: t.id,
			travelerId: tr.id,
			docId: doc.id,
			done,
			label: doc.name
		});
		if (r.ok && r.trip) replace(r.trip);
		else setToast("Не удалось сохранить личную готовность");
	});
	const markSettlement = async (s) => {
		setSettleBusy(true);
		const settlementId = `pay${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
		const r = await sharedApi("record-settlement", {
			tripId: t.id,
			id: settlementId,
			fromTravelerId: s.from,
			toTravelerId: s.to,
			amount: s.amount,
			currency: s.currency || "EUR"
		});
		setSettleBusy(false);
		if (r.ok && r.trip) {
			replace(r.trip);
			setToast("Перевод учтён");
		} else setToast("Не удалось учесть перевод");
	};
	const removeSettlement = async (row) => {
		const r = await sharedApi("remove-settlement", {
			tripId: t.id,
			settlementId: row.id
		});
		if (r.ok && r.trip) {
			replace(r.trip);
			setToast("Отметка о переводе отменена");
		} else setToast("Не удалось отменить перевод");
	};
	const refreshFx = async () => {
		if (!isCreator) return;
		const quotes = [...new Set(budget.groups.map((g) => g.currency).filter((x) => x !== baseDraft))];
		setFxBusy(true);
		const r = await sharedApi("fx-rates", {
			tripId: t.id,
			base: baseDraft,
			quotes
		});
		setFxBusy(false);
		if (r.ok) {
			creatorUpd((x) => ({
				...x,
				baseCurrency: baseDraft,
				fxSnapshot: {
					base: r.base || baseDraft,
					date: r.date || iso(new Date()),
					rates: r.rates || {},
					source: r.source || "Frankfurter",
					capturedAt: new Date().toISOString()
				}
			}));
			setToast("Курсы зафиксированы для бюджета");
		} else setToast("Не удалось получить курсы");
	};
  const [scanning,setScanning]=useState(false),lookedUp=useRef(new Set());
  const scanSession=useRef(0);
  const closeFlight=()=>{scanSession.current++;setScanning(false);setFlightOpen(false)};
  const readBoarding=async file=>{
   if(!file)return;
   const session=++scanSession.current;setScanning(true);
   try{
    const rows=await scanPass(file,t.df);
    if(session!==scanSession.current)return;
    if(!rows.length)return setToast("Код не прочитан. Выберите более чёткое фото или введите номер рейса");
    setJourneyLegs(prev=>{
     const list=prev.filter(x=>x.flightNumber.trim());
     for(const row of rows)if(!list.some(x=>x.date===row.date&&prettyFlightNumber(x.flightNumber)===prettyFlightNumber(row.flightNumber)))list.push(row);
     return list;
    });
    setJourneyCost(prev=>({...prev,bought:true}));
    setToast("Проверьте номера и даты рейсов перед сохранением");
   }catch{setToast("Не удалось прочитать фото. Введите номер рейса и дату")}
   finally{if(session===scanSession.current)setScanning(false)}
  };
	const addJourneyLeg = () => setJourneyLegs((a) => [...a, {
		flightNumber: "",
		date: a[a.length - 1]?.date || t.df || ""
	}]);
	const enrichLegs = async (rows) => {
		const legs = [];
		let missing = 0, providerMissing = 0;
		for (const row of rows) {
			const r = await sharedApi("flight-info", {
				tripId: t.id,
				flightNumber: compactNo(row.flightNumber),
        date: row.date
      }, 17e3).catch(()=>({found:false}));
      const f=r.flight;
      if(row.ticketVerified&&row.arriveLocalDate&&f?.arriveISO&&row.arriveLocalDate!==f.arriveISO.slice(0,10)||!f?.fromCode||!f?.toCode||f.departISO&&f.departISO.slice(0,10)!==row.date||
        row.fromCode&&row.fromCode!==f.fromCode||row.toCode&&row.toCode!==f.toCode)r.found=false;
			if (!r.found) missing++;
			if (r.providerConfigured === false) providerMissing++;
			legs.push({
        ...row,flightNumber:prettyFlightNumber(row.flightNumber),
        ...Object.fromEntries(Object.entries(r.found&&r.flight||{}).filter(([,v])=>v!=null&&v!=="")),
				...(row.ticketVerified&&row.departTime?{departTime:row.departTime}:{}),
        ...(row.ticketVerified&&row.arriveTime?{arriveTime:row.arriveTime}:{}),
        date: row.date
      });
		}
		return {
			legs,
			missing,
			providerMissing
		};
	};
	const addFlightJourney = async () => {
		const invalid = validCostForm(journeyCost, "flight");
		if (invalid) {
			setToast(invalid);
			return;
		}
		const rows = journeyLegs.map((x) => ({
    ...(x.fromCode&&x.toCode?{fromCode:x.fromCode,toCode:x.toCode}:{}),
			flightNumber: String(x.flightNumber || "").trim().toUpperCase(),
			date: x.date || ""
		})).filter((x) => x.flightNumber);
		if (!rows.length) {
			setToast("Введите хотя бы один номер рейса");
			return;
		}
  if(rows.some(r=>!r.date||!/^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(r.flightNumber.replace(/[-\s]/g,""))))return setToast("Проверьте номер и дату каждого рейса");
		const id = "fj" + Date.now();
		const fallbackLegs = rows.map((row) => ({
    ...row,
			flightNumber: prettyFlightNumber(row.flightNumber),
			compactFlightNumber: String(row.flightNumber || "").toUpperCase().replace(/[^A-Z0-9]/g, ""),
			date: row.date,
			aircraft: null,
			source: "manual"
		}));
		const initialName = fallbackLegs.length > 1 ? `Перелёт · ${fallbackLegs.map((x) => x.flightNumber).join(" → ")}` : `Перелёт ${fallbackLegs[0].flightNumber}`;
		const j = {
			id,
			name: initialName,
			legs: fallbackLegs,
			done: !!journeyCost.bought,
			status: journeyCost.bought?"confirmed":"planned",
			priceAmount: Number(journeyCost.priceAmount) || null,
			currency: journeyCost.currency || "EUR",
			pricingMode: journeyCost.pricingMode || "total",
			splitTravelerIds: (journeyCost.splitTravelerIds || []).length ? journeyCost.splitTravelerIds : travelers.map((x) => x.id),
			payments: normalizePayments(journeyCost),
			createdAt: new Date().toISOString()
		};
  lookedUp.current.add(t.id+":"+id+":"+fallbackLegs.map(l=>compactNo(l.flightNumber)+dayOf(l)).join());
		upd((x) => ({
			...x,
			flightJourneys: [...x.flightJourneys || [], j],
			baseCurrency: x.baseCurrency || j.currency,
			blocksOn: {
				...tripBlocks(x),
				tickets: true
			}
		}));
		setFlightOpen(false);
		setJourneyLegs([{
			flightNumber: "",
			date: t.df || ""
		}]);
		setJourneyCost(emptyCost());
		setToast("Перелёт добавлен · уточняю данные рейса…");
		try {
			const { legs, missing, providerMissing } = await enrichLegs(fallbackLegs);
			const first = legs[0], last = legs[legs.length - 1];
			const enrichedName = first && first.fromCode && last && last.toCode ? `${first.fromCode} → ${last.toCode}` : initialName;
			if(missing<rows.length)upd(x=>({...x,flightJourneys:(x.flightJourneys||[]).map(cur=>cur.id===id&&JSON.stringify(cur.legs)===JSON.stringify(fallbackLegs)?{...cur,legs,name:cur.name===initialName?enrichedName:cur.name}:cur)}));
			if (!missing) setToast(legs.length > 1 ? "Перелёт с пересадкой уточнён" : "Данные рейса уточнены");
			else if (providerMissing) setToast("Рейс сохранён. Расписание пока недоступно");
			else setToast("Перелёт сохранён; часть рейсов не найдена у провайдера");
		} catch (e) {
			setToast("Перелёт сохранён; данные рейса можно обновить позже");
		}
	};
  const refreshJourney=async(j,quiet=false,key="flightJourneys")=>guarded("lookup"+j.id,async()=>{
   const before=key==="manualFlights"?[j]:j.legs||[];
   const rows=before.map(x=>({...x,date:x.date||x.departISO?.slice(0,10)}));
   if(!rows.length||rows.some(x=>!x.flightNumber||!x.date))return;
   const {legs,missing}=await enrichLegs(rows);
   if(missing<rows.length)upd(x=>({...x,[key]:(x[key]||[]).map(item=>{
    if(item.id!==j.id)return item;
    if(key==="manualFlights")return JSON.stringify(j)===JSON.stringify(item)?{...item,...legs[0]}:item;
    return JSON.stringify(item.legs)===JSON.stringify(before)?{...item,legs}:item;
   })}));
   if(!quiet)setToast(missing?"Часть расписания пока недоступна":"Расписание обновлено");
  });
  useEffect(()=>{
   if(!isCreator||!tgInitData())return;
   for(const key of ["flightJourneys","manualFlights"])for(const j of t[key]||[]){
    const id=t.id+":"+j.id+":"+(j.legs||[j]).map(l=>compactNo(l.flightNumber)+dayOf(l)).join();
    if(!j.id||lookedUp.current.has(id))continue;
    if(!(j.legs||[j]).some(l=>l.flightNumber&&(l.date||l.departISO)&&(!l.fromCode||!l.toCode||!l.departISO||!l.arriveISO)))continue;
    lookedUp.current.add(id);
    refreshJourney(j,true,key).catch(()=>{});
   }
  },[isCreator,open.tickets,t.id,t.flightJourneys,t.manualFlights]);
	const loadChatHistory = () => {
		if (!chatHistory.current) chatHistory.current = (async () => {
			const r = await sharedApi("trip-ai-history", { tripId: t.id }, 12e3);
			if (r.ok && Array.isArray(r.messages) && r.messages.length) setMessages(r.messages);
			if (r.ok) setChatPending(!!r.pendingAction);
			return r;
		})();
		return chatHistory.current;
	};
	const askAI = async (preset) => {
		const q = String(preset || chatText || "").trim();
		if (!q || chatBusy) {
			if (preset) {
				setChatOpen(true);
				loadChatHistory();
			}
			return;
		}
		setChatOpen(true);
		setChatBusy(true);
		await loadChatHistory();
		setChatText("");
		setMessages((m) => [...m, {
			role: "user",
			text: q
		}]);
		try {
			const r = await sharedApi("trip-ai", {
				tripId: t.id,
				question: q
			}, 35e3);
			const text = r.ok ? r.answer || "Не нашёл ответа в данных поездки." : aiErrorText(r.error, "TripWise AI сейчас недоступен.", r);
			setMessages((m) => [...m, {
				role: "assistant",
				text
			}]);
			setChatPending(!!(r.ok && r.pendingAction));
			if (r.ok && r.trip) replace(r.trip);
		} catch (e) {
			setMessages((m) => [...m, {
				role: "assistant",
				text: aiErrorText(e?.message, "TripWise AI сейчас недоступен.")
			}]);
		} finally {
			setChatBusy(false);
		}
	};
	const analyzeImport = async () => {
		const text = importText.trim();
		if (text.length < 12) {
			setToast("Вставьте текст бронирования или письма");
			return;
		}
		setImportBusy(true);
		setImportResult(null);
		const r = await sharedApi("booking-import", {
			tripId: t.id,
			text
		}, 35e3);
		setImportBusy(false);
		if (r.ok && r.booking) setImportResult(r.booking);
		else setToast(aiErrorText(r.error, "Не удалось распознать бронирование", r));
	};
	const importFile = async (e) => {
		const f = e.target.files && e.target.files[0];
		if (!f) return;
		if (!/text|message/.test(f.type || "") && !/\.(txt|eml)$/i.test(f.name || "")) {
			setToast("Сейчас импортируем текст письма/брони. Для PDF и скрина нужен OCR-слой.");
			return;
		}
		try {
			setImportText((await f.text()).slice(0, 14e3));
		} catch (err) {
			setToast("Не удалось прочитать файл");
		}
	};
	const applyImport = async () => {
		const b = importResult;
		if (!b) return;
		const invalid = validCostForm(b, b.type === "stay" ? "stays" : b.type);
		if (invalid) {
			setToast(invalid);
			return;
		}
		const common = {
			id: "im" + Date.now(),
			name: b.title || "Импортированное бронирование",
			done: true,
			status: "confirmed",
			priceAmount: Number(b.priceAmount) || null,
			currency: b.currency || t.baseCurrency || "EUR",
			pricingMode: b.pricingMode || "total",
			splitTravelerIds: travelers.map((x) => x.id),
			payments: [],
			startDate: b.startDate || "",
			endDate: b.endDate || "",
			startTime: b.startTime || "",
			endTime: b.endTime || "",
			location: b.location || "",
			notes: b.notes || "",
			imported: true,
			createdAt: new Date().toISOString()
		};
		if (b.kind === "flight" && (b.flightLegs || []).length) {
			const { legs } = await enrichLegs(b.flightLegs);
			upd((x) => ({
				...x,
				flightJourneys: [...x.flightJourneys || [], {
					...common,
					id: "fj" + Date.now(),
					legs
				}],
				baseCurrency: x.baseCurrency || common.currency,
				blocksOn: {
					...tripBlocks(x),
					tickets: true
				}
			}));
		} else if (b.kind === "stay") upd((x) => ({
			...x,
			stays: [...x.stays || [], common],
			blocksOn: {
				...tripBlocks(x),
				lodging: true
			},
			lodgingOff: false
		}));
		else if (b.kind === "transport") upd((x) => ({
			...x,
			transport: [...x.transport || [], common],
			blocksOn: {
				...tripBlocks(x),
				transport: true
			}
		}));
		else if (b.kind === "activity") upd((x) => ({
			...x,
			activities: [...x.activities || [], common],
			blocksOn: {
				...tripBlocks(x),
				activities: true
			}
		}));
		else {
			setToast("Не понял тип бронирования — добавьте его вручную");
			return;
		}
		setImportOpen(false);
		setImportText("");
		setImportResult(null);
		setToast("Бронирование добавлено в поездку");
	};
	const openActivity = () => {
		setActivityOpen(true);
		const ts = latestActivity && latestActivity.createdAt || new Date().toISOString();
		setActivitySeen(ts);
		store.set(`activity_seen_${t.id}`, ts);
	};
	const todayLocations = [...new Set((today.todayEvents || []).map((e) => String(e.location || "").trim()).filter(Boolean))];
	const openTodayMap = () => {
		if (todayLocations.length < 2) {
			setToast("Для маршрута дня нужно хотя бы две точки с местом или адресом");
			return;
		}
		const origin = todayLocations[0], destination = todayLocations[todayLocations.length - 1], waypoints = todayLocations.slice(1, -1).join("|");
		const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}${waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ""}`;
		try {
			window.open(url, "_blank");
		} catch (e) {
			setToast("Не удалось открыть карту");
		}
	};
	const quick = today.active ? [
		"Что сегодня?",
		"Что дальше?",
		"Кто кому должен?",
		"Где мои брони?"
	] : d != null && d <= 14 ? [
		"Что ещё не готово?",
		"Что взять с собой?",
		"Какой у нас бюджет?"
	] : [
		"Что ещё не готово?",
		"Проверь маршрут",
		"Что нужно решить группой?"
	];
	const sectionHasContent = (k) => k === "tickets" ? flightCount > 0 : k === "lodging" ? stays.length > 0 : k === "transport" ? (t.transport || []).length > 0 : k === "activities" ? (t.activities || []).length > 0 : k === "docs" ? docs.length > 0 : k === "prep" ? prepItems.length > 0 : false;
	const sectionVisible = (k) => !!bOn[k] && sectionHasContent(k);
	const requestHideSection = (k, title) => {
		if (!isCreator) return;
		const snap = {
			blocksOn: { ...tripBlocks(t) },
			checks: JSON.parse(JSON.stringify(t.checks || {})),
			route: t.route ? JSON.parse(JSON.stringify(t.route)) : null,
			flightJourneys: JSON.parse(JSON.stringify(t.flightJourneys || [])),
			manualFlights: JSON.parse(JSON.stringify(t.manualFlights || [])),
			stays: JSON.parse(JSON.stringify(t.stays || [])),
			lodgingOff: !!t.lodgingOff,
			transport: JSON.parse(JSON.stringify(t.transport || [])),
			activities: JSON.parse(JSON.stringify(t.activities || [])),
			docsExtra: [...t.docsExtra || []],
			servicesAdded: [...t.servicesAdded || []],
			custom: JSON.parse(JSON.stringify(t.custom || []))
		};
		const restore = () => creatorUpd((x) => {
			const blocks = {
				...tripBlocks(x),
				[k]: snap.blocksOn[k] !== false
			}, checks = { ...x.checks || {} };
			if (k === "tickets") return {
				...x,
				blocksOn: blocks,
				route: snap.route,
				flightJourneys: snap.flightJourneys,
				manualFlights: snap.manualFlights,
				checks: {
					...checks,
					tickets: !!snap.checks.tickets
				}
			};
			if (k === "lodging") return {
				...x,
				blocksOn: blocks,
				stays: snap.stays,
				lodgingOff: snap.lodgingOff,
				checks: {
					...checks,
					lodgeMain: !!snap.checks.lodgeMain,
					lodgeStop: !!snap.checks.lodgeStop
				}
			};
			if (k === "transport") return {
				...x,
				blocksOn: blocks,
				transport: snap.transport
			};
			if (k === "activities") return {
				...x,
				blocksOn: blocks,
				activities: snap.activities
			};
			if (k === "docs") return {
				...x,
				blocksOn: blocks,
				docsExtra: snap.docsExtra,
				checks: {
					...checks,
					docs: { ...snap.checks.docs || {} }
				}
			};
			if (k === "prep") return {
				...x,
				blocksOn: blocks,
				servicesAdded: snap.servicesAdded,
				custom: [...(x.custom || []).filter((z) => z && z.budgetOnly), ...snap.custom.filter((z) => z && !z.budgetOnly)],
				checks: {
					...checks,
					services: { ...snap.checks.services || {} }
				}
			};
			return {
				...x,
				blocksOn: blocks
			};
		});
		const remove = () => {
			creatorUpd((x) => {
				const blocks = {
					...tripBlocks(x),
					[k]: false
				}, checks = { ...x.checks || {} };
				if (k === "tickets") {
					checks.tickets = false;
					return {
						...x,
						blocksOn: blocks,
						route: null,
						flightJourneys: [],
						manualFlights: [],
						checks
					};
				}
				if (k === "lodging") {
					checks.lodgeMain = false;
					checks.lodgeStop = false;
					return {
						...x,
						blocksOn: blocks,
						stays: [],
						lodgingOff: true,
						checks
					};
				}
				if (k === "transport") return {
					...x,
					blocksOn: blocks,
					transport: []
				};
				if (k === "activities") return {
					...x,
					blocksOn: blocks,
					activities: []
				};
				if (k === "docs") {
					checks.docs = {};
					return {
						...x,
						blocksOn: blocks,
						docsExtra: [],
						checks
					};
				}
				if (k === "prep") {
					checks.services = {};
					return {
						...x,
						blocksOn: blocks,
						servicesAdded: [],
						custom: (x.custom || []).filter((z) => z && z.budgetOnly),
						checks
					};
				}
				return {
					...x,
					blocksOn: blocks
				};
			});
			setOpen((x) => ({
				...x,
				[k]: false
			}));
			onUndoable && onUndoable(`Раздел «${title}» удалён`, restore);
		};
		if (sectionHasContent(k)) {
			setConfirmDanger({
				title: `Удалить раздел «${title}»?`,
				text: "Все пункты этого раздела исчезнут из общего плана и связанных расчётов. Сразу после удаления действие можно отменить.",
				label: "Удалить раздел",
				action: remove
			});
		} else remove();
	};
	const addToPlan = (kind) => {
		setAddPlanOpen(false);
		if (kind === "tickets") {
			setFlightOpen(true);
			return;
		}
		if (kind === "docs") {
			goDocs && goDocs();
			return;
		}
		if (kind === "stays" || kind === "transport" || kind === "activities" || kind === "custom" || kind === "expense") {
			startAdd(kind);
			return;
		}
	};
	const holdStart = (k, title) => {
		if (!isCreator) return;
		holdTriggered.current = false;
		clearTimeout(holdTimer.current);
		holdTimer.current = setTimeout(() => {
			holdTriggered.current = true;
			requestHideSection(k, title);
		}, 650);
	};
	const holdEnd = () => clearTimeout(holdTimer.current);

  const firstFlight=today.timeline.find(e=>e.type==="flight"&&e.date>=today.today)||today.timeline.find(e=>e.type==="flight");
  const snippet=(rows=[])=>{
    const x=rows.find(r=>r.startDate>=today.today)||rows[0];
    return x&&[x.name,fmtShort(parseDay(x.startDate)),x.endDate&&x.endDate!==x.startDate?fmtShort(parseDay(x.endDate)):x.startTime].filter(Boolean).join(" · ");
  };
  const preview={
    tickets:firstFlight?[firstFlight.sub?.split(" · ")[0],firstFlight.title,fmtShort(parseDay(firstFlight.date)),firstFlight.time].filter(Boolean).join(" · "):t.route?.codes,
    lodging:snippet(stays),transport:snippet(t.transport||[]),activities:snippet(t.activities||[]),
    docs:docsRequired.find(d=>!tripDocCompletion(t,d).all)?.name, prep:prepItems.find(it=>!it.done)?.name
  };
  const SectionHead = ({k,title,sub,done,total,action}) => <div className="jr-section" data-plan-section={k}>
    <button aria-expanded={!!open[k]} onPointerDown={()=>holdStart(k,title)} onPointerUp={holdEnd} onPointerLeave={holdEnd} onPointerCancel={holdEnd}
      onClick={()=>{
        if(holdTriggered.current){holdTriggered.current=false;return}
        setOpen(x=>({...x,[k]:!x[k]}));
      }}>
      <img alt="" src={planArt(k)}/>
      <span><b>{title}</b><small>{!open[k]&&preview[k]||sub}</small></span>
      {total>0 && <strong style={{color:done===total?"#72f3cd":"#c1d5ec"}}>{done}/{total}</strong>}
      <span style={{display:"flex",transform:open[k]?"rotate(90deg)":"none"}}><Icon d={I.chevR} size={14} color="#bad6ed"/></span>
    </button>
    {open[k]&&isCreator&&<button aria-label={"Меню · "+title} onClick={()=>setSectionMenu({k,title})}>⋯</button>}

  </div>;

	const Empty = ({ children }) => <div style={{
		fontSize: 12,
		color: "#b7cde3",
		padding: "6px 0 9px"
	}}>{children}</div>;
	const ScheduleFields = ({ kind, form, setForm }) => <div style={{ marginTop: 10 }}><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginBottom: 6
	}}>Когда и где</div>{kind==="stays"?<DateRangeField journey from={form.startDate||""} to={form.endDate||""} title="Период проживания" onChange={(startDate,endDate)=>setForm(x=>({...x,startDate,endDate}))}/>:<div className="tw-schedule">{[["startDate","Дата","date"],["startTime","Начало","time"],["endTime","Окончание","time"]].map(([key,title,type])=><label key={key}>{title}<input type={type} value={form[key]||""} onChange={e=>{const v=e.target.value;setForm(x=>({...x,[key]:v,...(key==="startDate"?{endDate:v}:{})}))}}/></label>)}
	</div>}<input value={form.location || ""} onChange={(e) => setForm((x) => ({
		...x,
		location: e.target.value
	}))} placeholder="Место / адрес — необязательно" style={{
		width: "100%",
		marginTop: 7,
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: "9px 10px",
		color: T.text,
		outline: "none"
	}} /></div>;
	const CostFields = ({ form, setForm }) => <><div style={{
		display: "grid",
		gridTemplateColumns: "minmax(0,1fr) 95px",
		gap: 8,
		marginTop: 9
	}}><AmountInput inputMode="decimal" value={form.priceAmount || ""} onChange={(e) => setForm((x) => ({
		...x,
		priceAmount: e.target.value.replace(",", ".")
	}))} placeholder={form===addForm&&addSec==="expense"?"Сумма расхода":"Цена (необязательно)"} style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: "10px 11px",
		color: T.text,
		outline: "none"
	}} /><select value={form.currency || "EUR"} onChange={(e) => setForm((x) => ({
		...x,
		currency: e.target.value
	}))} style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: 9,
		color: T.text,
		outline: "none"
	}}>{COST_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div><div style={{
		display: "flex",
		gap: 7,
		marginTop: 8
	}}>{[["total", "За всех"], ["per_person", "За человека"]].map(([v, l]) => <div key={v} onClick={() => setForm((x) => ({
		...x,
		pricingMode: v
	}))} className="press" style={{
		flex: 1,
		textAlign: "center",
		border: `1px solid ${form.pricingMode === v ? "#96dcff" : T.line}`,
		background: form.pricingMode === v ? "#96dcff" + "18" : "#0a2947",
		borderRadius: 10,
		padding: 8,
		fontSize: 12,
		fontWeight: 800,
		color: form.pricingMode === v ? "#96dcff" : "#b7cde3",
		cursor: "pointer"
	}}>{l}</div>)}</div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 10,
		marginBottom: 5
	}}>На кого делим</div><div style={{
		display: "flex",
		gap: 6,
		flexWrap: "wrap"
	}}>{travelers.map((tr) => {
		const on = (form.splitTravelerIds || []).includes(tr.id);
		return <span key={tr.id} onClick={() => toggleSplit(setForm, tr.id)} className="press" style={{
			fontSize: 12,
			fontWeight: 700,
			color: on ? "#96dcff" : "#b7cde3",
			border: `1px solid ${on ? "#96dcff" + "66" : T.line}`,
			background: on ? "#96dcff" + "15" : "#0a2947",
			borderRadius: 999,
			padding: "5px 8px",
			cursor: "pointer"
		}}>{on?"✓ ":""}{tr.name}</span>;
	})}</div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 11,
		marginBottom: 5
	}}>Кто уже заплатил</div>{Number(form.priceAmount)>0&&(()=>{
 const {total,paid,n}=costPreview(form),fmt=v=>money(v,form.currency);
 return <div className="tw-payment"><b>Всего {fmt(total)}{n>1?" · "+n+" чел. по "+fmt(total/n):""}</b>
 <span>{paid>total?"Оплаты превышают стоимость":paid===total?"Оплачено полностью":paid?"Осталось оплатить "+fmt(total-paid):form.planned?"Расход запланирован. Долг появится после оплаты.":"Выбрали, на кого делить. Теперь укажите, кто заплатил."}</span>
 {!form.payments?.length&&<>
 {viewerTraveler&&<button type="button" onClick={()=>setForm(prev=>({...prev,planned:false,payments:[{travelerId:viewerTraveler.id,amount:String(total)}]}))}>Я оплатил всё · {fmt(total)}</button>}
 <button type="button" aria-pressed={!!form.planned} onClick={()=>setForm(prev=>({...prev,planned:!prev.planned}))}>{form.planned?"✓ ":""}Ещё не платили</button></>}
 {viewerTraveler&&paid>0&&paid<=total&&n>1&&(()=>{
 const scale=currencyScale(form.currency),idx=[...form.splitTravelerIds].sort().indexOf(viewerTraveler.id);
 const mine=form.payments.filter(p=>p.travelerId===viewerTraveler.id).reduce((sum,p)=>sum+Math.round(Number(p.amount||0)*scale),0);
 const units=Math.round(paid*scale),balance=mine-(idx<0?0:Math.floor(units/n)+(idx<units%n?1:0));
 return <b>{balance>0?"Вам вернут "+fmt(balance/scale):balance<0?"Ваша задолженность "+fmt(-balance/scale):"Ваша доля оплачена"} · по этой трате</b>
 })()}</div>
 })()}{(form.payments || []).map((pay, i) => {
		const editable = isCreator || !pay.travelerId || viewerTraveler && pay.travelerId === viewerTraveler.id;
		return <div key={i} style={{
			display: "grid",
			gridTemplateColumns: "minmax(0,1fr) minmax(74px,110px) 28px",
			gap: 6,
			marginBottom: 6
		}}><select disabled={!editable} value={pay.travelerId || ""} onChange={(e) => setForm((x) => ({
			...x,
			payments: (x.payments || []).map((p, j) => j === i ? {
				...p,
				travelerId: e.target.value
			} : p)
		}))} style={{
			background: "#0a2947",
			border: `1px solid ${T.line}`,
			borderRadius: 9,
			padding: 8,
			color: editable ? T.text : "#b7cde3",
			opacity: editable ? 1 : .75
		}}><option value="">Плательщик</option>{(isCreator ? travelers : viewerTraveler ? [viewerTraveler] : []).map((tr) => <option key={tr.id} value={tr.id}>{tr.name}</option>)}{!editable && <option value={pay.travelerId}>{travelers.find((tr) => tr.id === pay.travelerId)?.name || "Участник"}</option>}</select><AmountInput disabled={!editable} inputMode="decimal" value={pay.amount || ""} onChange={(e) => setForm((x) => ({
			...x,
			payments: (x.payments || []).map((p, j) => j === i ? {
				...p,
				amount: e.target.value.replace(",", ".")
			} : p)
		}))} placeholder="Сумма" style={{
			background: "#0a2947",
			border: `1px solid ${T.line}`,
			borderRadius: 9,
			padding: 8,
			color: editable ? T.text : "#b7cde3",
			outline: "none",
			opacity: editable ? 1 : .75
		}} /><div onClick={() => editable && setForm((x) => ({
			...x,
			payments: (x.payments || []).filter((_, j) => j !== i)
		}))} style={{
			display: "grid",
			placeItems: "center",
			color: editable ? "#ff6db0" : "#b7cde3",
			cursor: editable ? "pointer" : "default"
		}}>×</div></div>;
	})}<div onClick={() => {
		const tr = viewerTraveler || (isCreator?travelers[0]:null);
		if (!tr) return setToast("Сначала привяжите себя к путешественнику");
		setForm((x) => ({
			...x,
			payments: [...x.payments || [], {
				travelerId: tr.id,
				amount: ""
			}]
		}));
	}} style={{
		fontSize: 12,
		color: "#96dcff",
		fontWeight: 800,
		cursor: "pointer",
		marginTop: 3
	}}>＋ Добавить платёж</div></>;
	const JourneyCard = ({ j, legacy = false }) => {
		const legs = legacy ? [j] : j.legs || [], warnings = journeyWarnings(legs);
		return <div style={{
			background: "#123655",
			border: `1px solid ${warnings.length ? "#ffb45c55" : T.line}`,
			borderRadius: 13,
			padding: 10,
			marginBottom: 8
		}}><div style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			marginBottom: legs.length > 1 ? 8 : 2
		}}><div style={{
			fontSize: 12.5,
			fontWeight: 800,
			color: T.text,
			flex: 1
		}}>{j.name || `${legs[0]?.fromCode || "?"} → ${legs[legs.length - 1]?.toCode || "?"}`}</div>{!legacy && j.id && <PriceBadge kind="journey" item={j} />}{isCreator && !legacy && j.id && <span onClick={() => refreshJourney(j)} style={{
			fontSize: 12,
			color: "#96dcff",
			cursor: "pointer"
		}}>обновить</span>}</div>{warnings.map((w, i) => <div key={i} style={{
			fontSize: 12,
			color: "#ffb45c",
			background: "#ffb45c12",
			borderRadius: 8,
			padding: "6px 8px",
			marginBottom: 6
		}}>⚠ {w}</div>)}{legs.map((s, i) => {
			const gap = i ? legGapMin(legs[i - 1], s) : null;
			return <React.Fragment key={s.id || i}>{gap && <div style={{
				fontSize: 12,
				color: T.cyan,
				margin: "5px 0 5px 11px"
			}}>↳ пересадка {hm(gap)}</div>}<div style={{
				borderLeft: `2px solid ${"#96dcff"}55`,
				paddingLeft: 9,
				paddingBottom: i < legs.length - 1 ? 7 : 0
			}}><div style={{
				display: "flex",
				gap: 7,
				alignItems: "center"
			}}><div style={{
				fontSize: 12.5,
				fontWeight: 800,
				color: T.text,
				flex: 1
			}}>{prettyFlightNumber(s.flightNumber) || "Рейс"} · {s.fromCode || "?"} → {s.toCode || "?"}</div><span style={{
				fontSize: 12,
				color: "#b7cde3"
			}}>{s.date || s.departISO && String(s.departISO).slice(0, 10) || ""}</span></div><div style={{
				fontSize: 12,
				color: "#b7cde3",
				marginTop: 3
			}}>{s.departTime || s.departISO && String(s.departISO).slice(11, 16) || ""}{s.arriveTime ? ` → ${s.arriveTime}` : ""}{!opaqueLeg(s) && s.durationMin ? ` · ${hm(s.durationMin)}` : ""}</div><div style={{
				fontSize: 12,
				color: "#b7cde3",
				marginTop: 2
			}}>✈ {s.aircraft || "самолёт уточняется"}{s.aircraftReg ? ` · ${s.aircraftReg}` : ""}{s.status ? ` · ${s.status}` : ""}{s.departureTerminal ? ` · терминал ${s.departureTerminal}` : ""}{s.departureGate ? ` · gate ${s.departureGate}` : ""}</div>{s.operatedBy && <div style={{
				fontSize: 12,
				color: "#b7cde3",
				marginTop: 2
			}}>Выполняет: {s.operatedBy}</div>}</div></React.Fragment>;
		})}</div>;
	};
	const PlanRow = ({ kind, item }) => {
		const st = item.status || (item.done ? "confirmed" : "saved"), sl = st === "confirmed" ? "подтверждено" : st === "draft" ? "черновик" : "сохранено", sc = st === "confirmed" ? T.green : st === "draft" ? "#e0a53a" : "#b7cde3", split = itemSplitIds(t, item).map((id) => (travelers.find((x) => x.id === id) || {}).name).filter(Boolean);
		return <div style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			padding: "7px 0"
		}}><Thumb item={item}/><Check on={!!item.done} onClick={() => toggleArr(kind, item.id)} /><div onClick={() => openCost(kind, item)} style={{
			flex: 1,
			minWidth: 0,
			cursor: "pointer"
		}}><div style={{display:"flex",alignItems:"start",flexWrap:"wrap",gap:4}}><span style={{fontSize:14,color:T.text,fontWeight:700}}>{item.name}</span><span style={{
			fontSize: 12,
			color: sc,
			border: `1px solid ${sc}44`,
			borderRadius: 999,
			padding: "2px 6px",
			whiteSpace: "nowrap"
		}}>{sl}</span></div><div style={{
			fontSize: 12,
			color: "#b7cde3",
			marginTop: 2
		}}>{[
			formatSchedule(item),
			item.location,
      split.length&&itemCost(t,item)?("На "+split.length+" чел. · "+money(itemCost(t,item).total/split.length,itemCost(t,item).currency)+" на человека"):""
		].filter(Boolean).join(" · ") || "Нажмите, чтобы добавить детали"}</div></div><PriceBadge kind={kind} item={item} /></div>;
	};
	const renderBoarding = (item,legacy=false) => {
    const key=legacy?"manualFlights":"flightJourneys",kind=legacy?key:"journey";
    const line=plan.rows.find(r=>r.j===item)||ticketView(item),gap=plan.gaps.get(item);
		const legs = line.legs, first = legs[0] || {}, last = legs[legs.length - 1] || first, expanded = !!flightExpanded[item.id], st = item.status || (item.done ? "confirmed" : "saved"), sl = st === "confirmed" ? "подтверждено" : "сохранено";
		const route=line.label;
		return <div key={item.id} className="jr-boarding ticket-cut" style={{
			borderBottom: `1px solid ${T.line}`,
			padding: "3px 0"
		}}><div onClick={() => setFlightExpanded((x) => ({
			...x,
			[item.id]: !x[item.id]
		}))} className="press" style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			padding: "8px 0",
			cursor: "pointer"
		}}><Check on={!!item.done} onClick={(e) => {
			e && e.stopPropagation && e.stopPropagation();
			patchArrayItem(key, item.id, {
				done: !item.done,
				status: !item.done ? "confirmed" : "saved"
			});
		}} /><div style={{
			flex: 1,
			minWidth: 0
		}}><div style={{
			fontSize: 12,
			color: T.text,
			fontWeight: 800,
			overflow: "hidden",
			textOverflow: "ellipsis",
			whiteSpace: "nowrap"
		}} className="ticket-codes">{route}{line.hint?"*":""}</div>
    {(first.departTime||last.arriveTime)&&<div className="ticket-clock">{first.departTime||"—"} → {last.arriveTime||"—"}{legs.some(l=>l.scheduleHint)?" · план":""}</div>}
    <div className="ticket-cities">{[port(line.from)?.city,port(line.to)?.city].filter(Boolean).join(" → ")}</div>
    <div className="ticket-info">{[shortDay(line.date)+(line.arrival&&line.arrival!==line.date?" – "+shortDay(line.arrival):""),item.done?"Куплен":"В плане"].filter(Boolean).join(" · ")}</div>
    {legs.length>1&&<div className="ticket-info">Через {legs.slice(0,-1).map(l=>port(l.toCode)?.city||l.toCode||"уточнить").join(", ")}</div>}
    {(gap||!line.from||!line.to)&&<div className="ticket-alert">{gap||(line.hint?"Сверить с билетом":"Введите коды из билета")}</div>}</div><PriceBadge kind={kind} item={item} /><span style={{
			transform: expanded ? "rotate(90deg)" : "none",
			transition: "transform .15s",
			display: "inline-flex",
			padding: 3
		}}><Icon d={I.chevR} size={14} color={"#b7cde3"} /></span></div>{expanded && <div style={{
			margin: "0 0 9px 30px",
			background: "#123655",
			border: `1px solid ${T.line}`,
			borderRadius: 12,
			padding: 10
		}}>{legs.length ? legs.map((leg, i) => <div key={i} style={{
			padding: i ? "9px 0 0" : "0",
			marginTop: i ? 9 : 0,
			borderTop: i ? `1px solid ${T.line}` : "none"
		}}><div style={{
			display: "flex",
			alignItems: "center",
			gap: 7
		}}><span style={{
			fontSize: 12.5,
			fontWeight: 900,
			color: T.text
		}}>{prettyFlightNumber(leg.flightNumber) || `Рейс ${i + 1}`}</span>{leg.status && <span style={{
			fontSize: 12,
			color: T.green,
			border: `1px solid ${T.green}44`,
			borderRadius: 999,
			padding: "2px 6px"
		}}>{String(leg.status).toLowerCase()}</span>}</div><div style={{
			fontSize: 12,
			color: T.sub,
			marginTop: 4
		}}>{[
			leg.fromCode && leg.toCode ? `${leg.fromCode} → ${leg.toCode}` : "",
			(leg.departTime||leg.arriveTime)?(leg.departTime||"—")+" → "+(leg.arriveTime||"—")+(leg.scheduleHint?" · по расписанию":" · местное время"):"Время не указано"
		].filter(Boolean).join(" · ")}</div><div style={{
			fontSize: 12,
			color: "#b7cde3",
			marginTop: 3
		}}>{[
			leg.aircraft ? `Самолёт: ${leg.aircraft}` : "Самолёт уточняется",
			leg.terminal ? `терминал ${leg.terminal}` : "",
			leg.gate ? `гейт ${leg.gate}` : ""
		].filter(Boolean).join(" · ")}</div>
      <LegEditor leg={leg} save={updated=>{
        const next=(item.legs||[item]).map((l,k)=>k===i?updated:l);
        const name=ticketView({legs:next}).label;
        if(!legacy)patchArrayItem(key,item.id,{legs:next,name});
        else patchArrayItem(key,item.id,{departISO:"",arriveISO:"",departTime:"",arriveTime:"",...updated,name});
      }}/></div>) : <div style={{
			fontSize: 12,
			color: "#b7cde3"
		}}>Детали рейса пока не получены.</div>}<div style={{
			display: "flex",
			gap: 12,
			flexWrap: "wrap",
			marginTop: 10
		}}><span onClick={(e) => {
			e.stopPropagation();
			refreshJourney(item,false,key);
		}} style={{
			fontSize: 12,
			color: "#96dcff",
			fontWeight: 800,
			cursor: "pointer"
		}}>Обновить данные</span><span onClick={(e) => {
			e.stopPropagation();
			openCost(kind, item);
		}} style={{
			fontSize: 12,
			color: "#96dcff",
			fontWeight: 800,
			cursor: "pointer"
		}}>Редактировать</span><span onClick={(e) => {
			e.stopPropagation();
			setConfirmDanger({
				title: "Удалить перелёт?",
				text: `«${item.name || "Перелёт"}» исчезнет из плана и бюджета.`,
				label: "Удалить",
				action: () => removePlanItem({
					kind,
					id: item.id
				})
			});
		}} style={{
			fontSize: 12,
			color: "#ff7ba9",
			fontWeight: 800,
			cursor: "pointer"
		}}>Удалить</span></div></div>}</div>;
	};
  const timelineGlyph=type=><img width="25" height="25" alt="" style={{objectFit:"contain"}} src={planArt(({stop:"calendar",flight:"tickets","flight-arrival":"tickets",stay:"lodging","stay-out":"bag",transport:"transport","transport-end":"transport",activity:"activities",prep:"prep","trip-end":"ready"})[type])}/>;

	const dayNo = (date) => {
		if (!t.df || !date) return null;
		const n = Math.round((Date.parse(date)-Date.parse(t.df))/864e5)+1;
		return Number.isFinite(n) && n > 0 ? n : null;
	};

	const runNextAction = () => {
		if (act.act === "overview") return isCreator&&!t.df?setDatesOpen(true):showSettings();
		if (act.act === "budget") return setBudgetOpen(true);
		if (act.act === "group") return setMode("group");
		if (act.block === "tickets" && !flightCount) return setFlightOpen(true);
		if (act.block === "lodging" && !stays.length) return startAdd("stays");
		if (act.block === "docs" && !docs.length) return goDocs?.();
		const key = act.block === "services" ? "prep" : act.block || "prep";
		setMode("trip");
		setOpen((x) => ({
			...x,
			[key]: true
		}));
		setTimeout(() => document.querySelector(`[data-plan-section="${key}"]`)?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		}), 80);
	};
  useEffect(()=>{

    const section=initialBlk==="extras"?"prep":initialBlk;
    if(!["tickets","lodging","transport","activities","docs","prep"].includes(section)) return;
    const timer=setTimeout(()=>document.querySelector('[data-plan-section="'+section+'"]')?.scrollIntoView({block:"start"}),100);
    return ()=>clearTimeout(timer);
  },[initialBlk,t.id]);
  const view=journeyView(t), state=journeyState(t,today);
  const finished=state.past, underway=state.live;
  const complete=p.pct===100 && !state.draft;
  const nativeBack=tgInitData() && window.Telegram.WebApp.BackButton;
  const showSettings=()=>{setRenameValue(t.title||"");setSettingsOpen(true)};
  const budgetLabel=myBalances.length===1?(myBalances[0].myBalance>0?"Вам вернут ":"Ваш долг ")+money(Math.abs(myBalances[0].myBalance),myBalances[0].currency):budget.groups.length?budget.groups.map(g=>money(g.total,g.currency)).join(" · "):"Добавить расход";
  const eventCount=displayTimeline.filter(e=>e.type!=="trip-start"&&e.type!=="trip-end").length;
  const eventLabel=eventCount?eventCount+" "+plural(eventCount,"событие","события","событий"):"Добавить планы";
  const cta=underway||finished||complete?"Открыть таймлайн":act.btn||"Открыть";
  const present=travelers.filter(x=>!isSlot(x)), free=travelers.length-present.length;
  const labels={dates:"Даты",tickets:"Билеты",lodging:"Жильё",docs:"Документы",prep:"Общие сборы",activities:"Активности",transport:"Транспорт"};
  const groups=readinessGroups(t,docs).map(({key,items})=>{
    const left=items.filter(([,ok])=>!ok).length;
    const text=!left?"✓ Готово":key==="tickets"?(flightCount?"Подтвердить":"Добавить"):key==="lodging"?(stays.length?"Проверить брони":"Добавить"):"Осталось "+left;
    return {key,label:labels[key],text};
  });
  const choosePrep=key=>{
    if(key==="dates")return isCreator?setDatesOpen(true):openTimeline();
    if(key==="plan"){
      const panel=document.querySelector(".jr-detail .prep-total");
      if(panel){panel.open=true;panel.scrollIntoView({block:"start"})}
      return;
    }
    if(!sectionVisible(key)){
      if(key==="tickets")return setFlightOpen(true);
      if(key==="docs")return goDocs?.();
      return startAdd(key==="lodging"?"stays":["activities","transport"].includes(key)?key:"custom");
    }
    setOpen(x=>({...x,[key]:true}));
    requestAnimationFrame(()=>document.querySelector('[data-plan-section="'+key+'"]')?.scrollIntoView({block:"center",behavior:"smooth"}))
  };
  const personal=viewerTraveler&&!isSlot(viewerTraveler)?travelerReadiness(t,viewerTraveler,budget):null;
  const [focusId,focusOn]=useState("");
  useEffect(()=>{
    if(!focusId)return;
    const el=Array.from(document.querySelectorAll("[data-prep-id]")).find(x=>x.dataset.prepId===focusId);
    if(el){el.scrollIntoView({block:"center"});el.focus({preventScroll:true})}
    focusOn("");
  },[focusId]);
  const plan=airPlan(t),fare=ticketTotal(t);
  const road=roadChecks(t);
  const purchases=plan.rows.filter(r=>!r.search);
  let num=0;
  for(const item of road)if(item.section==="tickets"){
    const row=purchases[num-(t.route?1:0)];
    if(t.route&&!num){
      item.label=plan.rows.filter(r=>r.search).map(r=>[r.label,shortDay(r.date)].join(" · ")).join(" / ")||item.label;
    }else if(row){
      item.done=row.j.done??(row.j.status?row.j.status==="confirmed":!!t.checks?.tickets);item.hint=row.hint;item.warning=plan.gaps.get(row.j);item.label=[row.label+(row.hint?"*":""),row.legs[0]?.departTime?row.legs[0].departTime+(row.legs[0].scheduleHint?"*":""):"",shortDay(row.date)+(row.arrival&&row.arrival!==row.date?" – "+shortDay(row.arrival):"")].filter(Boolean).join(" · ");
    }
    num++;
  }
  const personalAction=(key,item)=>{
    if(key==="road"){
      const section=item?.section||road.find(x=>!x.done)?.section||road[0]?.section;
      if(section==="transport"&&!sectionVisible(section))return startAdd("transport");
      return choosePrep(section||"tickets");
    }
    if(key==="money")return setBudgetOpen(true);
    if(key==="ask"){setMode("group");focusOn(item?.id||"questions");return}
    if(key==="task"){setTravelerOpen(viewerTraveler);focusOn(item?.id||"tasks");return}
    if(item){
      const doc=docs.find(d=>d.id===item.id.slice(4));
      if(doc)return setDocOpen(doc);
    }
    setDocsExpanded(true);choosePrep("docs");
  };
  return <div>
  <div className={"jr jr-detail"+(MapHeader&&plan.visits.length?" mapped":"")} data-region={view.region} style={view.style}>
    {!nativeBack && <button className="jr-back" onClick={onBack}>‹ Все поездки</button>}
    {MapHeader&&plan.visits.length?<MapHeader plan={plan} view={view} metro={metro} shortDay={shortDay} FlightArt={FlightArt}/>:<header className="jr-hero trip-destination">
      <div><h1>{view.title}</h1>{view.detail&&<b>{view.detail}</b>}
        <p>{view.dates}{(underway||finished||state.draft)&&<><br/>{state.label}</>}</p></div>
      <figure data-mode={vehicleFor(t)} aria-hidden="true">
        {vehicleFor(t)==="plane"&&<svg viewBox="0 0 160 55"><path d="M4 48 Q43 -4 114 20" fill="none" stroke="#ffd889" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round"/></svg>}
        {vehicleFor(t)&&<img className="trip-vehicle" src={vehicleIcon(vehicleFor(t))} alt=""/>}<img src={view.img} alt="" fetchPriority="high"/>
      </figure>
      {itinerary(t).length>1&&<p className="trip-stops">{routeText(t)}</p>}
    </header>}
    {!underway&&!finished&&!state.draft&&<Departure trip={t} clock={today} onClick={()=>isCreator?setDatesOpen(true):openTimeline()}/>}
    {isCreator&&datesOpen&&<RouteSettings trip={t} save={creatorUpd} close={()=>setDatesOpen(false)}/>}


    <div className="tw-tools-row">
      <button onClick={()=>setMode("group")} aria-label="Состав группы"><JourneyFaces people={[...present.slice(0,2),...travelers.filter(isSlot).slice(0,1)]} members={members}/><span>{present.length} {plural(present.length,"участник","участника","участников")}{free>0&&<small>{free} {plural(free,"место","места","мест")} свободно</small>}</span></button>
      <button aria-label="Как пользоваться поездкой" onClick={()=>setToast("Обучение скоро появится")}>?</button>
      <button className="jr-settings" aria-label="Настройки поездки" onClick={showSettings}>
        <svg viewBox="0 0 24 24" height="22" width="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg>
      </button>
    </div>
    <div className="jr-tabs">{[["trip","Поездка"],["group","Группа"]].map(([k,l])=>
      <button key={k} aria-pressed={mode===k} onClick={()=>setMode(k)}>{l}{k==="group"&&polls.some(q=>q.status==="open")?" · "+polls.filter(q=>q.status==="open").length:""}</button>)}</div>
    {mode==="trip"?<>
      <div className="jr-quick">
        <button onClick={()=>setBudgetOpen(true)}><img alt="" src={journeyArt("budget")}/><b>Бюджет</b><small>{budgetLabel}</small></button>
        <button onClick={()=>{openTimeline()}}><img alt="" src={journeyArt("calendar")}/><b>Таймлайн</b><small>{eventLabel}</small></button>
      </div>

      {underway?<DayPlan clock={today} glyph={timelineGlyph} open={e=>{setAnchor(e?.id);openTimeline()}} reminder={!complete&&act.block&&act.title} run={runNextAction}/>:
      !finished&&!state.draft&&(personal||!complete||viewerDebtCount>0)?<PrepPanel fare={fare} moneyView={<section className="tw-money-view">{myBalances.map(g=><strong key={g.currency}>{g.myBalance>0?"Вам вернут ":"Вы должны "}{money(Math.abs(g.myBalance),g.currency)}</strong>)}{outstanding.length>0?<><b>Оплата не учтена полностью · {outstanding.length}</b>{outstanding.slice(0,3).map(it=><button key={it.kind+it.id} onClick={()=>openCost(it.kind,it.raw)}>{it.name} · {money(it.total-it.paidAmount,it.currency)} ›</button>)}<small>Укажите плательщика в расходе, чтобы рассчитать долги.</small></>:!myBalances.length&&<small>{!budget.groups.length?"Пока нет расходов":estimates?"Оценка билетов не участвует в расчётах":"Ваша доля оплачена. Переводы не нужны."}</small>}</section>} packing={<>{viewerTraveler&&<PersonalTasks trip={t} tr={viewerTraveler} update={updateTasks}/>}
        <div className="tw-tasks"><h3>Для всей группы</h3>
         {(t.custom||[]).filter(x=>!x.budgetOnly).map(x=><button key={x.id} aria-pressed={!!x.done} onClick={()=>toggleArr("custom",x.id)}>{x.done?"✓":"○"} {x.name}</button>)}
         <SharedPackingInput add={name=>{
           const item={id:"c"+Date.now(),name,status:"saved",done:false,createdAt:new Date().toISOString()};
           upd(x=>({...x,custom:[...(x.custom||[]),item],blocksOn:{...tripBlocks(x),prep:true}}));
         }}/></div></>} decisions={<QuickVote polls={polls} me={meId} vote={vote}/>} key={t.id} road={road} roadSections={["tickets","transport"].filter(k=>bOn[k])} personal={personal} common={p} groups={groups}
        people={present.map(person=>({person,score:travelerReadiness(t,person,budget)}))} showPerson={setTravelerOpen}
        debts={myBalances.map(g=>({id:g.currency,label:(g.myBalance>0?"Вам вернут · ":"Вы должны · ")+money(Math.abs(g.myBalance),g.currency),kind:"money",done:false}))}
        act={act} run={runNextAction} choose={choosePrep} personalAction={personalAction} expenses={balanceText}/>:
      (      <section className="jr-focus">
        {!underway&&!finished&&!state.draft&&<JourneyProgress pct={p.pct}/>}
        <div><div><small>{underway?state.moment:finished?state.phase.label:complete?"Подготовка завершена":"Следующий шаг"}</small>
          <h2>{underway?state.event?.title||"План на сегодня":finished?state.phase.key==="cancelled"?"План поездки":"Итоги поездки":complete?"Всё готово":act.title}</h2>
          <small>{underway?(state.event?state.label:"Нет ближайших событий"):finished?eventLabel:complete?"Хорошего путешествия!":act.sub}</small></div>
          <img alt="" src={planArt(underway?"calendar":finished||complete?"ready":act.block)}/>
        </div>
        <button className="jr-main" onClick={underway||finished||complete?()=>openTimeline():runNextAction}>{cta} <Icon d={I.arrow} size={16} color="#001831"/></button>
      </section>)}

      {unseenActivity>0&&<button className="jr-news" onClick={openActivity}><img alt="" src={journeyArt("bell")}/><span><b>Что нового · {unseenActivity}</b><small>{String(latestActivity?.text||"Открыть историю").replace(/Загранпаспорт 6\+ мес[^·]*/i,"Загранпаспорт")}</small></span><Icon d={I.chevR} color="#cef0ff" size={15}/></button>}

      <div className="jr-plan">
        <div className="jr-title"><h2>Общий план</h2><button onClick={onRetrySync} style={{color:["blocked","error"].includes(syncState)?"#ffb8be":"#b6cee3"}}>{syncState === "blocked" ? "Не сохранено · повторить" : syncState === "local" ? "Локальный черновик" : syncState === "error" ? "Нет связи · повторяем" : syncState === "syncing" ? "Синхронизация…" : "Сохранено"}</button></div>
        {syncState==="blocked"&&<p role="alert" className="tw-sync">{syncIssue||"Сервер не подтвердил изменения"}. Изменения ожидают отправки на этом устройстве.</p>}

        {sectionVisible("tickets") && <><SectionHead k="tickets" title="Билеты" sub={flightCount ? (fare?fare+" · ":"")+ `${flightCount} ${plural(flightCount, "рейс", "рейса", "рейсов")}` : "Добавьте билеты, когда они понадобятся"} done={tickets.done} total={tickets.total} action={() => setFlightOpen(true)} />{open.tickets && <div className="jr-expanded">{t.route && <div className="jr-boarding" style={{
		background: "#123655",
		borderRadius: 11,
		padding: 9,
		margin: "4px 0 7px"
	}}><div style={{
		fontSize: 12,
		fontWeight: 800,
		color: T.text
	}}>{t.route.codes || "Выбранный маршрут"}</div>
    {routeSegs.map((leg,i)=><div className="jr-leg" key={i}>
       <b>{[leg.fromCode,leg.toCode].filter(Boolean).join(" → ")}</b>
       <small>{[leg.ticket?"Билет "+leg.ticket:"",prettyFlightNumber(leg.flightNumber),fmtShort(parseDay(leg.departISO?.slice(0,10)||leg.date)),leg.departTime||leg.departHM||leg.departISO?.slice(11,16)].filter(Boolean).join(" · ")}</small>
    </div>)}<button className="tw-buy" aria-pressed={tickets.routeDone} onClick={()=>upd(x=>({...x,checks:{...x.checks,routeBought:!tickets.routeDone,tickets:!tickets.routeDone}}))}>{tickets.routeDone?"✓ Билеты куплены":"Отметить купленными"}</button><div style={{
		display: "flex",
		gap: 10,
		marginTop: 6
	}}><span onClick={() => onFindTickets(t)} style={{
		fontSize: 12,
		color: "#96dcff",
		fontWeight: 800,
		cursor: "pointer"
	}}>Заменить</span><span onClick={() => setConfirmDanger({
		title: "Убрать выбранный маршрут?",
		text: "Рейсы из поиска исчезнут из поездки. Ручные перелёты останутся.",
		label: "Убрать",
		action: () => upd((x) => ({
			...x,
			route: null,
			checks: {
				...x.checks || {},
				routeBought: false, tickets: false
			}
		}))
	})} style={{
		fontSize: 12,
		color: "#ff7ba9",
		fontWeight: 800,
		cursor: "pointer"
	}}>Удалить</span></div></div>}{plan.rows.some(r=>r.hint)&&<p className="air-docs">* Время местное. План — по расписанию. Откройте билет и сверьте аэропорты и даты.</p>}{plan.rows.filter(r=>!r.search).map(r=>renderBoarding(r.j,legacyFlights.includes(r.j)))}{!flightCount && <Empty>Билетов пока нет. Добавьте рейс или найдите маршрут.</Empty>}<div className="tw-row-actions"><button onClick={()=>setFlightOpen(true)}>＋ Добавить рейс</button><button onClick={()=>onFindTickets(t)}>Найти билеты</button></div></div>}</>}

        {sectionVisible("lodging") && <><SectionHead k="lodging" title="Жильё" sub={stays.length ? `${lodgeDone} из ${stays.length} подтверждено` : "Добавьте бронь жилья"} done={lodgeDone} total={stays.length} action={() => startAdd("stays")} />{open.lodging && <div className="jr-expanded">{stays.length ? stays.map((x) => <PlanRow key={x.id} kind="stays" item={x} />) : isCreator ? <Empty>Жильё ещё не добавлено.</Empty> : null}<div className="tw-row-actions"><button onClick={()=>startAdd("stays")}>＋ Добавить бронь</button><button onClick={goHotels}>Сравнить цены</button></div></div>}</>}

        {sectionVisible("transport") && <><SectionHead k="transport" title="Транспорт" sub={(t.transport || []).length ? `${(t.transport || []).filter((x) => x.done).length} из ${(t.transport || []).length} подтверждено` : "Авто, поезд, паром или трансфер"} done={(t.transport || []).filter((x) => x.done).length} total={(t.transport || []).length} action={() => startAdd("transport")} />{open.transport && <div className="jr-expanded">{(t.transport || []).length ? (t.transport || []).map((x) => <PlanRow key={x.id} kind="transport" item={x} />) : <Empty>Транспорт пока не добавлен.</Empty>}<button className="tw-add" onClick={()=>startAdd("transport")}>＋ Добавить транспорт</button></div>}</>}
        {sectionVisible("activities") && <><SectionHead k="activities" title="Активности" sub={(t.activities || []).length ? `${(t.activities || []).filter((x) => x.done).length} из ${(t.activities || []).length} подтверждено` : "Рестораны, места и активности"} done={(t.activities || []).filter((x) => x.done).length} total={(t.activities || []).length} action={() => startAdd("activities")} />{open.activities && <div className="jr-expanded">{(t.activities || []).length ? (t.activities || []).map((x) => <PlanRow key={x.id} kind="activities" item={x} />) : <Empty>Активностей пока нет.</Empty>}<button className="tw-add" onClick={()=>startAdd("activities")}>＋ Добавить событие</button></div>}</>}
        {sectionVisible("docs") && <><SectionHead k="docs" title="Документы" sub={docsUnits.total ? `${docsDone} из ${docsUnits.total} личных документов готово` : "Для этой поездки обязательных документов нет"} done={docsDone} total={docsUnits.total} />{open.docs && (() => {
		const stateFor = doc=>documentChecked(t,viewerTraveler,doc.id), sorted = [...docs].sort((a, b) => Number(stateFor(a)) - Number(stateFor(b))), shown = docsExpanded ? sorted : sorted.slice(0, Math.min(5, sorted.length)), left = sorted.length - shown.length;
		return <div className="jr-expanded">{plan.rows.length>0&&<p className="air-docs">По маршруту · {plan.points.map(p=>p.country+(p.kind==="transit"?" (транзит)":"")+" · "+shortDay(p.from)).join(" → ")||"Уточните аэропорты"}<br/>Предварительный список. Сверьте даты въезда и требования для своего гражданства.</p>}{shown.map((doc) => {
			const myDone = stateFor(doc);
			return <div key={doc.id} style={{
				display: "flex",
				alignItems: "center",
				gap: 8,
				padding: "7px 0"
			}}><Check on={myDone} onClick={() => viewerTraveler ? setTravelerDoc(viewerTraveler, doc, !myDone) : toggleDoc(doc.id)} /><span onClick={() => setDocOpen(doc)} style={{
				fontSize: 12,
				color: T.text,
				flex: 1,
				cursor: "pointer"
			}}>{doc.name}</span><TimeBadge st={docStatus(doc,doc.entry||t.df)} /></div>;
		})}{left > 0 && <div onClick={() => setDocsExpanded(true)} style={{
			fontSize: 12,
			color: "#96dcff",
			fontWeight: 800,
			padding: "5px 0",
			cursor: "pointer"
		}}>Ещё {left}</div>}{docsExpanded && docs.length > 5 && <div onClick={() => setDocsExpanded(false)} style={{
			fontSize: 12,
			color: "#b7cde3",
			fontWeight: 700,
			padding: "5px 0",
			cursor: "pointer"
		}}>Свернуть</div>}</div>;
	})()}</>}
        {sectionVisible("prep") && <><SectionHead k="prep" title="Сборы" sub={prepItems.length ? `${prepItems.filter((x) => x.done).length} из ${prepItems.length} готово` : "Свои задачи перед поездкой"} done={prepItems.filter((x) => x.done).length} total={prepItems.length} action={() => startAdd("custom")} />{open.prep && <div className="jr-expanded">{prepItems.length ? prepItems.map((it) => <div key={it.id} style={{
		display: "flex",
		alignItems: "center",
		gap: 8,
		padding: "7px 0"
	}}><Thumb item={it.item}/><Check on={it.done} onClick={() => togglePrep(it)} /><span style={{
		fontSize: 12,
		color: T.text,
		flex: 1
	}} onClick={it.item?()=>openCost("custom",it.item):undefined}>{it.name}</span>{it.item && <PriceBadge kind="custom" item={it.item} />}</div>) : <Empty>Сборов пока нет.</Empty>}<button className="tw-add" onClick={()=>startAdd("custom")}>＋ Добавить задачу</button></div>}</>}
        <button className="jr-add" onClick={()=>setAddPlanOpen(true)}>＋ Добавить в путешествие</button>
        <button className="jr-import" onClick={()=>setImportOpen(true)}>Импортировать бронь</button>
      </div>
    </>:<>

      <section className="tw-team">
       <header><h2>Участники</h2><button onClick={openActivity}>История ›</button></header>
    <div className="jr-people">
      <button onClick={()=>setPeopleOpen(true)} aria-label="Состав группы"><JourneyFaces people={[...present.slice(0,2),...travelers.filter(isSlot).slice(0,1)]} members={members}/><span className="trip-members">{present.length} {plural(present.length,"участник","участника","участников")}{free>0&&<small>{free} {plural(free,"место","места","мест")} свободно</small>}</span></button>
      {isCreator&&<button aria-label="Пригласить участника" onClick={invite}>＋</button>}
      <button aria-label={publication.active?"Публичная":"Закрытая"} onClick={showSettings}>{!publication.active&&<svg aria-hidden="true" width="14" height="16" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="7" width="12" height="9" rx="2"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg>}<span>{publication.active?"Публичная":"Закрытая"}</span></button>
    </div>

       <div className="tw-members">{present.map(tr=><button key={tr.id} onClick={()=>setTravelerOpen(tr)}><JourneyFaces people={[tr]} members={members}/>{tr.name}</button>)}</div>
      </section>
      <div className="jr-polls" tabIndex={-1} data-prep-id="questions">

      <div style={{
		display: "flex",
		alignItems: "center",
		margin: "2px 2px 10px"
	}}><div style={{ flex: 1 }}><div style={{
		fontFamily: "Manrope,sans-serif",
		fontSize: 16,
		fontWeight: 800,
		color: T.text
	}}>Решения группы</div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 2
	}}>Вопрос увидят все участники поездки.</div></div><div onClick={() => setAskOpen(true)} className="press" style={{
		borderRadius: 999,
		background: "#8fdcff" + "22",
		border: `1px solid ${"#8fdcff"}55`,
		padding: "7px 11px",
		color: "#8fdcff",
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>＋ Спросить</div></div>
      {polls.length ? polls.map((q) => {
		const counts = Object.fromEntries((q.options || []).map((o) => [o.id, 0]));
		Object.values(q.votes || {}).forEach((v) => {
			if (counts[v] != null) counts[v]++;
		});
		const myVote = q.votes && q.votes[meId], resolved = (q.options || []).find((o) => o.id === q.resolvedOptionId);
		return <div tabIndex={-1} data-prep-id={"ask:"+q.id} key={q.id} style={{
			background: "#112f4e",
			border: `1px solid ${q.status === "open" ? "#8fdcff" + "55" : T.line}`,
			borderRadius: 17,
			padding: 13,
			marginBottom: 9
		}}><div style={{
			display: "flex",
			gap: 8
		}}><div style={{ flex: 1 }}><div style={{
			fontSize: 12,
			color: "#8fdcff",
			fontWeight: 800,
			marginBottom: 3
		}}>{{
			yesno: "ДА / НЕТ",
			approval: "СОГЛАСОВАНИЕ",
			availability: "ДОСТУПНОСТЬ",
			choice: "ВЫБОР"
		}[q.type] || "ВЫБОР"}</div><div style={{
			fontSize: 14,
			fontWeight: 800,
			color: T.text
		}}>{q.title}</div>{q.description && <div style={{
			fontSize: 12,
			color: "#b7cde3",
			marginTop: 3
		}}>{q.description}</div>}<div style={{
			fontSize: 12,
			color: "#b7cde3",
			marginTop: 5
		}}>от {q.createdByName || "участника"}</div></div>{q.status !== "open" && <span style={{
			fontSize: 12,
			fontWeight: 800,
			color: T.green
		}}>РЕШЕНО</span>}</div><div style={{
			display: "flex",
			flexDirection: "column",
			gap: 7,
			marginTop: 11
		}}>{(q.options || []).map((o) => <div key={o.id} onClick={() => q.status === "open" && vote(q, o.id)} className="press" style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			border: `1px solid ${myVote === o.id ? "#8fdcff" : T.line}`,
			background: myVote === o.id ? "#8fdcff" + "18" : "#123655",
			borderRadius: 11,
			padding: "9px 10px",
			cursor: q.status === "open" ? "pointer" : "default"
		}}><span style={{
			fontSize: 12.5,
			color: T.text,
			flex: 1
		}}>{o.label}</span><span style={{
			fontSize: 12,
			fontWeight: 800,
			color: myVote === o.id ? "#8fdcff" : "#b7cde3"
		}}>{counts[o.id] || 0}</span>{isCreator && q.status === "open" && <span onClick={(e) => {
			e.stopPropagation();
			resolvePoll(q, o.id);
		}} style={{
			fontSize: 12,
			color: "#b7cde3",
			paddingLeft: 5,
			cursor: "pointer"
		}}>Выбрать</span>}</div>)}</div>{resolved && <div style={{
			fontSize: 12,
			color: T.green,
			marginTop: 9
		}}>✓ Решение: {resolved.label}</div>}</div>;
	}) : <div style={{
		background: "#112f4e",
		border: `1px dashed ${T.line}`,
		borderRadius: 17,
		padding: 22,
		textAlign: "center"
	}}><div style={{ fontSize: 24 }}><img alt="" width="74" src={journeyArt("friends")}/></div><div style={{
		fontSize: 13.5,
		fontWeight: 800,
		color: T.text,
		marginTop: 6
	}}>Пока ничего не обсуждаем</div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 4
	}}>Предложите отель, ресторан, активность или любой другой вариант.</div></div>}
</div>

    </>}

    <div className="jr-dock" style={{paddingBottom:`max(${bottomStr},12px)`}}>
      <button onClick={()=>{setChatOpen(true);loadChatHistory()}}><img alt="" src={journeyArt("star")}/>Спросить ИИ о поездке…<Icon d={I.arrow} size={18} color="#94d9ff"/></button>
    </div>
  </div>
  {isCreator && sectionMenu && <Overlay journey onClose={()=>setSectionMenu(null)}><SheetHead art="prep" title={sectionMenu.title} onClose={()=>setSectionMenu(null)}/>
    <button style={{width:"100%",color:"#ffb8be"}} onClick={()=>{setSectionMenu(null);requestHideSection(sectionMenu.k,sectionMenu.title)}}>Удалить раздел</button></Overlay>}

    {peopleOpen && <Overlay journey onClose={() => setPeopleOpen(false)}><SheetHead art="friends" title={`Путешественники · ${travelers.length}`} onClose={() => setPeopleOpen(false)} /><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginBottom: 10
	}}>{members.length} в TripWise · финансовый план считается по {travelers.length} {plural(travelers.length, "человеку", "людям", "людям")}</div><div style={{
		display: "flex",
		flexDirection: "column",
		gap: 7
	}}>{travelers.map((tr) => {
		const m = members.find((x) => String(x.id) === String(tr.memberId || "")), r = travelerReadiness(t, tr, budget);
		return <div key={tr.id} onClick={() => setTravelerOpen(tr)} className="press" style={{
			display: "flex",
			alignItems: "center",
			gap: 10,
			background: "#0a2947",
			border: `1px solid ${T.line}`,
			borderRadius: 13,
			padding: 10,
			cursor: "pointer"
		}}><div style={{
			width: 36,
			height: 36,
			borderRadius: 999,
			background: isSlot(tr)?"#224663":gradFor(tr.name.slice(0, 2)),
			display: "grid",
			placeItems: "center",
			fontSize: 12,
			fontWeight: 800,
			color: "#fff",
			overflow: "hidden"
		}}>{isSlot(tr)?<Slot/>:m && m.photoUrl ? <img src={m.photoUrl} style={{
			width: "100%",
			height: "100%",
			objectFit: "cover"
		}} /> : memberInitials({ displayName: tr.name })}</div><div style={{ flex: 1 }}><div style={{
			fontSize: 13,
			fontWeight: 700,
			color: T.text
		}}>{isSlot(tr)?"Свободное место":tr.name}</div><div style={{
			fontSize: 12,
			color: m ? T.green : "#b7cde3"
		}}>{m ? `✓ в TripWise${String(m.id) === String(t.creatorId) ? " · создатель" : ""}` : "без аккаунта · участвует в расчётах"}</div></div><div style={{ textAlign: "right" }}><div style={{
			fontSize: 13,
			fontWeight: 800,
			color: r.pct === 100 ? T.green : "#96dcff"
		}}>{r.pct}%</div><div style={{
			fontSize: 12,
			color: "#b7cde3"
		}}>лично</div></div>{isCreator && m && String(m.id) !== String(t.creatorId) && <span onClick={(e) => {
			e.stopPropagation();
			setConfirmDanger({
				title: "Удалить участника?",
				text: `${m.displayName || "Участник"} потеряет доступ к поездке. Его финансовый слот останется в истории расходов. Старая invite-ссылка будет отозвана.`,
				label: "Удалить",
				action: () => removeMember(m)
			});
		}} style={{
			fontSize: 12,
			color: "#ff6db0",
			cursor: "pointer"
		}}>×</span>}{isCreator && !m && travelers.length > 1 && <span onClick={(e) => {
			e.stopPropagation();
			setConfirmDanger({
				title: "Убрать путешественника?",
				text: `${tr.name} будет убран из будущих расчётов. Уже созданные расходы не пересчитаются.`,
				label: "Убрать",
				action: () => removeTraveler(tr)
			});
		}} style={{
			fontSize: 12,
			color: "#b7cde3",
			cursor: "pointer"
		}}>×</span>}</div>;
	})}</div>{isCreator && <><div style={{
		display: "flex",
		gap: 7,
		marginTop: 12
	}}><input value={travelerName} onChange={(e) => setTravelerName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTraveler()} placeholder="Имя нового путешественника" style={{
		flex: 1,
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: "10px 11px",
		color: T.text,
		outline: "none"
	}} /><div onClick={addTraveler} className="press" style={{
		background: "#123655",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: "10px 12px",
		color: "#96dcff",
		fontWeight: 800,
		cursor: "pointer"
	}}>＋</div></div><div onClick={invite} className="press" style={{
		marginTop: 9,
		textAlign: "center",
		background: "#f5eddc",
		borderRadius: 13,
		padding: 12,
		color: "#06203b",
		fontSize: 13,
		fontWeight: 800,
		cursor: "pointer"
	}}>Пригласить пользователя TripWise</div></>}
    </Overlay>}

    {travelerOpen && (() => {
		const tr = travelerOpen, r = travelerReadiness(t, tr, budget), own = viewerTraveler && viewerTraveler.id === tr.id;
		return <Overlay journey onClose={() => setTravelerOpen(null)}><SheetHead art="prep" title={`${tr.name} · ${r.pct}%`} onClose={() => setTravelerOpen(null)} /><div style={{
			height: 8,
			borderRadius: 999,
			background: T.line,
			overflow: "hidden",
			marginBottom: 13
		}}><div style={{
			width: r.pct + "%",
			height: "100%",
			background: GRAD.cta
		}} /></div>{r.items.length ? r.items.filter(it=>it.kind!=="task"||!(own||isCreator)).map((it) => <div key={it.id} style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			padding: "8px 0",
			borderTop: `1px solid ${T.line}`
		}}><div style={{
			width: 20,
			height: 20,
			borderRadius: 7,
			border: `1px solid ${it.done ? T.green : T.line}`,
			display: "grid",
			placeItems: "center",
			color: T.green
		}}>{it.done ? "✓" : ""}</div><span style={{
			fontSize: 12,
			color: it.done ? "#b7cde3" : T.text,
			flex: 1
		}}>{it.label}</span>{it.kind === "doc" && (isCreator || own) && (() => {
			const docId = it.id.slice(4), doc = docs.find((x) => x.id === docId);
			return doc ? <span onClick={() => setTravelerDoc(tr, doc, !it.done)} style={{
				fontSize: 12,
				color: "#96dcff",
				cursor: "pointer"
			}}>{it.done ? "снять" : "готово"}</span> : null;
		})()}</div>) : <Empty>Для этого участника сейчас нет незакрытых личных пунктов.</Empty>}{(own||isCreator)&&!isSlot(tr)&&<PersonalTasks trip={t} tr={tr} update={updateTasks}/>}</Overlay>;
	})()}

    {budgetOpen && <Overlay journey full onClose={()=>setBudgetOpen(false)}><SheetHead art="budget" title="Бюджет поездки" onClose={()=>setBudgetOpen(false)}/>
    <div className="tw-budget">
     <button className="tw-new-event" onClick={()=>{setBudgetOpen(false);startAdd("expense")}}>＋ Добавить расход</button>
     {!budget.groups.length&&<p>Добавьте стоимость и укажите, кто заплатил. Доли и переводы посчитаем автоматически.</p>}
     {budget.groups.map(g=><section key={g.currency}>
       <h3>{g.myBalance?(g.myBalance>0?"Вам вернут ":"Вы должны ")+money(Math.abs(g.myBalance),g.currency):g.settlements.length?"Переводы в группе":g.items.some(it=>!it.estimate&&it.total>it.paidAmount)?"Нужно уточнить оплату":g.items.some(it=>it.estimate)?"Предварительная стоимость":"Долгов между участниками нет"}</h3>
       {g.settlements.map(s=><div key={s.from+":"+s.to} className="tw-settlement">
        <b>{budget.names[s.from]||"Участник"} → {budget.names[s.to]||"Участник"} · {money(s.amount,g.currency)}</b>
        {(isCreator||viewerTraveler?.id===s.from)&&<button disabled={settleBusy} onClick={()=>markSettlement(s)}>Отметить перевод</button>}
       </div>)}
       <p>Всего {money(g.total,g.currency)}{viewerTraveler&&" · моя доля "+money(g.myShare,g.currency)}</p>
       <small>Оплачено {money(g.paid,g.currency)}{g.unpaidProvider>.001&&" · без подтверждения "+money(g.unpaidProvider,g.currency)}{g.overpaidProvider>.001&&" · переплата "+money(g.overpaidProvider,g.currency)}</small>
       {g.items.map(it=><button className="tw-spend" key={it.kind+it.id} onClick={()=>{
         setBudgetOpen(false);
         if(it.estimate){
           startAdd("expense");setAddForm(f=>({...f,name:"Авиабилеты",priceAmount:String(it.total),currency:it.currency,routeExpense:true}));
         }else openCost(it.kind,it.raw)
       }}>
         <b>{it.name}</b><strong>{money(it.total,it.currency)}{!it.estimate&&" ›"}</strong>
         <small>Делят · {it.splitIds.map(id=>budget.names[id]||"Участник").join(", ")}{it.splitIds.length>1&&" · по ≈ "+money(it.total/it.splitIds.length,it.currency)}</small>
         <small>{it.payments.length?"Внесли · "+it.payments.map(p=>(budget.names[p.travelerId]||"Участник")+" "+money(p.amount,g.currency)).join(", "):it.estimate?"Внести фактическую стоимость и оплату ›":it.raw.planned?"Запланировано · отметить оплату ›":"Указать плательщика ›"}</small>
       </button>)}
     </section>)}
     {!!t.settlementPayments?.length&&<details><summary>Учтённые переводы</summary>
     {t.settlementPayments.map(x=><p key={x.id}>{budget.names[x.fromTravelerId]} → {budget.names[x.toTravelerId]} · {money(x.amount,x.currency)}
       {(isCreator||viewerTraveler&&x.fromTravelerId===viewerTraveler.id&&String(x.recordedBy||"")===String(meId||""))&&<button disabled={settleBusy} onClick={()=>removeSettlement(x)}>Отменить</button>}</p>)}</details>}
     <details><summary>Пересчёт в {budget.baseCurrency}{budget.baseTotal!=null&&budget.groups.length>1?" · ≈ "+money(budget.baseTotal,budget.baseCurrency):""}</summary>
       <p>{t.fxSnapshot?.date?"Курс на "+t.fxSnapshot.date:"Без конвертации"}. Долги считаются в валюте каждой покупки.</p>
       {isCreator&&<><select aria-label="Валюта итогов" value={baseDraft} onChange={e=>setBaseDraft(e.target.value)}>{COST_CURRENCIES.map(c=><option key={c}>{c}</option>)}</select><button disabled={fxBusy} onClick={refreshFx}>Обновить курс</button></>}
     </details>
    </div></Overlay>}

    {timelineOpen && <Overlay journey variant="tw-timeline" onClose={() => setTimelineOpen(false)}><SheetHead art="calendar" title="Таймлайн поездки" onClose={() => setTimelineOpen(false)} />
      <div className="tw-segment">{["Всё по дням","Развлечения"].map((x,i)=><button key={x} aria-pressed={funOnly===!!i} onClick={()=>setFunOnly(!!i)}>{x}</button>)}</div>
      <button className="tw-new-event" onClick={()=>{setTimelineOpen(false);startAdd("activities");setAddForm(f=>({...f,startDate:underway?today.today:t.df||""}))}}>＋ Запланировать развлечение</button>
      {funOnly&&!timeline.some(e=>e.type==="activity")&&<p>Добавьте событие с датой, например спа или прогулку на гидроциклах.</p>}
      {!funOnly&&!underway&&!finished&&(timelinePrep.length > 0 || p.total > 0) && <div style={{
		background: `linear-gradient(135deg,${"#96dcff"}14,${T.cyan}09)`,
		border: `1px solid ${T.line}`,
		borderRadius: 15,
		padding: 12,
		marginBottom: 14
	}}><div style={{
		display: "flex",
		alignItems: "center",
		gap: 8
	}}><div style={{
		fontFamily: "Manrope,sans-serif",
		fontSize: 12.5,
		fontWeight: 800,
		color: T.text,
		flex: 1
	}}>До поездки</div><span style={{
		fontSize: 12,
		fontWeight: 900,
		color: p.pct === 100 ? T.green : "#96dcff"
	}}>{p.pct}% готово</span></div><div style={{
		display: "flex",
		gap: 6,
		flexWrap: "wrap",
		marginTop: 8
	}}>{timelinePrep.map((x, i) => <div key={i} style={{
		display: "flex",
		alignItems: "center",
		gap: 5,
		border: `1px solid ${x.ok ? T.green + "44" : T.line}`,
		background: x.ok ? T.green + "0f" : "#0a2947",
		borderRadius: 999,
		padding: "5px 8px",
		fontSize: 12,
		color: x.ok ? T.green : T.sub
	}}><span>{x.icon}</span><span>{x.label} · <b>{x.value}</b></span></div>)}</div></div>}
      {funOnly&&!timeline.length?null:timeline.length ? (() => {
		const groups = {};
		displayTimeline.filter(e=>!funOnly||e.type==="activity").forEach((e) => (groups[e.date] ||= []).push(e));
		return Object.entries(groups).map(([date, es]) => {
			const dn = dayNo(date), locs = [...new Set(es.map((e) => e.location).filter(Boolean))].slice(0, 2);
			return <section key={date} className="tw-day">
       <header><strong>{fmtShort(parseDay(date))}{date===today.today?" · сегодня":""}</strong>{dn>0&&<span>День {dn}</span>}</header>
       {!!locs.length&&!es.some(e=>e.legs)&&<small>{locs.join(" · ")}</small>}
       {es.map(e=>e.legs?<FlightStamp event={e} key={e.id}/>:<div key={e.id} data-event-id={e.id} className="tw-entry">
        <span>{timelineGlyph(e.type)}</span>
        <div>{e.time&&<time>{e.time}</time>}<strong>{e.title}</strong>{e.sub&&<small>{e.sub}</small>}</div>
        <Thumb item={e.raw}/>
       </div>)}
      </section>;
		});
	})() : <Empty>Пока нет событий с датой. Даты поездки автоматически создадут начало и завершение, а жильё, транспорт и активности встанут между ними.</Empty>}
    </Overlay>}
    {activityOpen && <Overlay journey onClose={() => setActivityOpen(false)}><SheetHead art="prep" title="Что изменилось" onClose={() => setActivityOpen(false)} />{(t.activityLog || []).length ? (t.activityLog || []).slice(0, 60).map((e) => <div key={e.id} style={{
		display: "flex",
		gap: 9,
		padding: "9px 0",
		borderTop: `1px solid ${T.line}`
	}}><div style={{
		width: 7,
		height: 7,
		borderRadius: 99,
		background: e.type === "budget" ? T.cyan : e.type === "ask" ? "#96dcff" : "#b7cde3",
		marginTop: 6
	}} /><div style={{ flex: 1 }}><div style={{
		fontSize: 12,
		color: T.text
	}}>{e.text}</div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 2
	}}>{e.createdAt ? new Date(e.createdAt).toLocaleString("ru-RU", {
		day: "numeric",
		month: "short",
		hour: "2-digit",
		minute: "2-digit"
	}) : ""}</div></div></div>) : <Empty>Изменений пока нет.</Empty>}</Overlay>}

    {settingsOpen&&<Overlay journey full onClose={()=>setSettingsOpen(false)}>
      <SheetHead art="prep" title="Настройки поездки" onClose={()=>setSettingsOpen(false)}/>
      <div className="tw-settings">
        {isCreator&&<>
          <h3>Основное</h3>
          <section>
          <details><summary>Название <span>{t.title} ›</span></summary>
            <div><input aria-label="Название" maxLength={80} value={renameValue} onChange={e=>setRenameValue(e.target.value)} onKeyDown={e=>e.key==="Enter"&&saveTitle()}/><button onClick={saveTitle}>Готово</button></div>
          </details>
          <button onClick={()=>setDatesOpen(true)}>Маршрут и даты <span>{routeText(t)||view.title}<br/>{view.dates} ›</span></button>
          <details><summary>Как доберёмся <span>{vehicles[vehicleFor(t)]||"По плану"} ›</span></summary>
           <VehiclePicker value={t.checks?.travelMode} change={travelMode=>creatorUpd(x=>({...x,checks:{...x.checks,travelMode},blocksOn:{...tripBlocks(x),tickets:!travelMode||travelMode==="plane"||ticketSummary(x).total>0,transport:true}}))}/>
           <p>Повторное нажатие вернёт выбор по плану.</p></details>
          <details><summary>Статус <span>{state.phase.label} ›</span></summary>
            {[["preparing","Подготовка"],["waiting","Ожидание"],["completed","Завершена"],["cancelled","Отменена"]].map(([key,name])=>
              <button key={key} onClick={e=>{e.currentTarget.closest("details").open=false;creatorUpd(x=>({...x,status:key}))}}>{name}{(t.status||"preparing")===key?" ✓":""}</button>)}
          </details></section>
        </>}
        <h3>Управление поездкой</h3>
        <section>
          <button onClick={()=>{setSettingsOpen(false);setPeopleOpen(true)}}>Участники <span>{travelers.filter(x=>!isSlot(x)).length} из {travelers.length} ›</span></button>
          {isCreator&&<>
            <button onClick={openPublish}>Доступ <span>{publication.active?"Публичная":"Закрытая"} ›</span></button>
            <details><summary>Разделы плана <span>Изменить ›</span></summary>
              <p>Заполненные разделы можно удалить через меню раздела в общем плане.</p>
              {[["tickets","Билеты"],["lodging","Жильё"],["transport","Транспорт"],["activities","Активности"],["docs","Документы"],["prep","Сборы"]].map(([k,label])=>
                <div key={k}>{label}{sectionHasContent(k)&&k!=="docs"?<span>В плане</span>:<MiniSwitch label={label} on={!!bOn[k]} onChange={()=>creatorUpd(x=>({...x,blocksOn:{...tripBlocks(x),[k]:!bOn[k]},lodgingOff:k==="lodging"?!!bOn[k]:x.lodgingOff}))}/>}</div>)}
            </details>
            {members.length>1&&<details><summary>Передать управление <span>›</span></summary>
              {members.filter(m=>String(m.id)!==meId).map(m=><button key={m.id} onClick={()=>setTransferTo(String(m.id))}>{m.displayName}{transferTo===String(m.id)?" ✓":""}</button>)}
              <button disabled={!transferTo||transferBusy} onClick={transferOwnership}>Подтвердить передачу</button>
            </details>}
          </>}
        </section>
        <h3>Дополнительно</h3>
        <section>
          {isCreator&&<div>Уведомления группы<MiniSwitch label="Уведомления группы" on={t.notify!==false} onChange={()=>creatorUpd(x=>({...x,notify:t.notify===false}))}/></div>}
          <button onClick={()=>{setSettingsOpen(false);setImportOpen(true)}}>Импортировать бронь <span>›</span></button>
          <button onClick={()=>{setSettingsOpen(false);openActivity()}}>История изменений <span>›</span></button>
        </section>
        <button className="tw-danger" onClick={()=>{if(isCreator){
		setSettingsOpen(false);
		setConfirmDanger({
			title: "Удалить поездку?",
			text: "Поездка исчезнет у всех участников. После подтверждения будет несколько секунд, чтобы отменить удаление.",
			label: "Удалить поездку",
			action: () => onDelete(t.id)
		});
        }else{
		setSettingsOpen(false);
		setConfirmDanger({
			title: "Выйти из поездки?",
			text: "Вы потеряете доступ к общему плану. Ваш финансовый слот и история расходов останутся у остальных участников.",
			label: "Выйти",
			action: leaveTrip
		});
        }}}>{isCreator?"Удалить поездку":"Выйти из поездки"}</button>
      </div></Overlay>}

    {publishOpen && <Overlay journey full onClose={() => setPublishOpen(false)}><SheetHead art="prep" title={publication.active ? "Публичная поездка" : "Опубликовать поездку"} onClose={() => setPublishOpen(false)} /><div style={{
		fontSize: 12,
		color: "#b7cde3",
		lineHeight: 1.45,
		marginBottom: 11
	}}>В витрину попадут только даты, маршрут, ориентир бюджета, выбранные лейблы и публичный состав. Брони, документы, долги, адреса жилья и AI-диалоги остаются приватными.</div><textarea value={pubForm.description} onChange={(e) => setPubForm((f) => ({
		...f,
		description: e.target.value
	}))} rows={3} placeholder="Коротко о поездке и кого хотите найти" style={{
		width: "100%",
		resize: "none",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 11px",
		color: T.text,
		outline: "none",
		fontFamily: "Manrope,sans-serif"
	}} /><div style={{
		display: "grid",
		gridTemplateColumns: "repeat(2,minmax(0,1fr))",
		gap: 8,
		marginTop: 9
	}}><label style={{
		fontSize: 12,
		color: "#b7cde3"
	}}>Свободных мест<input type="number" min="1" max="20" value={pubForm.freeSeats} onChange={(e) => setPubForm((f) => ({
		...f,
		freeSeats: e.target.value
	}))} style={{
		width: "100%",
		marginTop: 5,
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 9,
		color: T.text,
		outline: "none"
	}} /></label><label style={{
		fontSize: 12,
		color: "#b7cde3"
	}}>Валюта<select value={pubForm.currency} onChange={(e) => setPubForm((f) => ({
		...f,
		currency: e.target.value
	}))} style={{
		width: "100%",
		marginTop: 5,
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 9,
		color: T.text
	}}>{COST_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label></div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 10
	}}>Ориентир бюджета на человека</div><div style={{
		display: "grid",
		gridTemplateColumns: "repeat(2,minmax(0,1fr))",
		gap: 8,
		marginTop: 5
	}}><AmountInput inputMode="decimal" value={pubForm.budgetMin} onChange={(e) => setPubForm((f) => ({
		...f,
		budgetMin: e.target.value.replace(",", ".")
	}))} placeholder="от" style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 9,
		color: T.text,
		outline: "none"
	}} /><AmountInput inputMode="decimal" value={pubForm.budgetMax} onChange={(e) => setPubForm((f) => ({
		...f,
		budgetMax: e.target.value.replace(",", ".")
	}))} placeholder="до" style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 9,
		color: T.text,
		outline: "none"
	}} /></div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 11,
		marginBottom: 6
	}}>Как считаем расходы</div><div style={{
		display: "flex",
		gap: 6,
		flexWrap: "wrap"
	}}>{[
		["self", "Каждый за себя"],
		["split", "Общие расходы делим"],
		["covered", "Часть уже оплачена"],
		["discuss", "Обсудим"]
	].map(([v, l]) => <span key={v} onClick={() => setPubForm((f) => ({
		...f,
		costMode: v
	}))} className="press" style={{
		fontSize: 12,
		fontWeight: 800,
		color: pubForm.costMode === v ? "#96dcff" : "#b7cde3",
		border: `1px solid ${pubForm.costMode === v ? "#96dcff" + "66" : T.line}`,
		background: pubForm.costMode === v ? "#96dcff" + "13" : "#0a2947",
		borderRadius: 999,
		padding: "6px 9px",
		cursor: "pointer"
	}}>{l}</span>)}</div>{pubForm.costMode === "covered" && <><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 10,
		marginBottom: 6
	}}>Что уже покрыто</div><div style={{
		display: "flex",
		gap: 6,
		flexWrap: "wrap"
	}}>{[
		["stay", "🏠 Жильё"],
		["transport", "🚗 Транспорт"],
		["activities", "🎟 Развлечения"]
	].map(([v, l]) => <span key={v} onClick={() => togglePubChip("covered", v)} className="press" style={{
		fontSize: 12,
		fontWeight: 800,
		color: (pubForm.covered || []).includes(v) ? T.green : "#b7cde3",
		border: `1px solid ${(pubForm.covered || []).includes(v) ? T.green + "66" : T.line}`,
		borderRadius: 999,
		padding: "6px 9px",
		cursor: "pointer"
	}}>{l}</span>)}</div></>}<div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 11,
		marginBottom: 6
	}}>Формат поездки</div><div style={{
		display: "flex",
		gap: 6,
		flexWrap: "wrap"
	}}>{[
		"Road trip",
		"Активный",
		"Гастрономия",
		"Nightlife",
		"Пляж",
		"Weekend",
		"Комфорт",
		"Экономно"
	].map((v) => <span key={v} onClick={() => togglePubChip("tags", v)} className="press" style={{
		fontSize: 12,
		fontWeight: 800,
		color: (pubForm.tags || []).includes(v) ? T.cyan : "#b7cde3",
		border: `1px solid ${(pubForm.tags || []).includes(v) ? T.cyan + "66" : T.line}`,
		borderRadius: 999,
		padding: "6px 9px",
		cursor: "pointer"
	}}>{v}</span>)}</div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 11,
		marginBottom: 5
	}}>Кого ищем · необязательно</div><div style={{
		display: "grid",
		gridTemplateColumns: "1.25fr .8fr .8fr",
		gap: 7
	}}><select value={pubForm.preferredGender} onChange={(e) => setPubForm((f) => ({
		...f,
		preferredGender: e.target.value
	}))} style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 9,
		color: T.text
	}}><option value="any">Пол неважен</option><option value="male">Мужчина</option><option value="female">Женщина</option></select><input type="number" min="18" max="80" value={pubForm.ageMin} onChange={(e) => setPubForm((f) => ({
		...f,
		ageMin: e.target.value
	}))} placeholder="от" style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 9,
		color: T.text,
		outline: "none"
	}} /><input type="number" min="18" max="90" value={pubForm.ageMax} onChange={(e) => setPubForm((f) => ({
		...f,
		ageMax: e.target.value
	}))} placeholder="до" style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 9,
		color: T.text,
		outline: "none"
	}} /></div><div onClick={publishTrip} className="press" style={{
		marginTop: 14,
		textAlign: "center",
		background: "#f5eddc",
		borderRadius: 13,
		padding: 12,
		color: "#06203b",
		fontSize: 13,
		fontWeight: 900,
		cursor: "pointer"
	}}>{publishBusy ? "Публикую…" : publication.active ? "Сохранить публикацию" : "Опубликовать"}</div>{publication.active && <div onClick={() => setConfirmDanger({
		title: "Снять поездку с витрины?",
		text: "Новые путешественники больше не увидят её в поиске. Участники и общий Trip останутся без изменений.",
		label: "Снять",
		action: unpublishTrip
	})} className="press" style={{
		marginTop: 8,
		textAlign: "center",
		border: `1px solid ${T.line}`,
		borderRadius: 13,
		padding: 11,
		color: "#b7cde3",
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>Снять с публикации</div>}</Overlay>}

    {inviteOpen && <Overlay journey onClose={()=>setInviteOpen(false)}>
      <SheetHead art="friends" title="Пригласить в поездку" onClose={()=>setInviteOpen(false)}/>
      <InviteCard key={inviteUrl} trip={t} url={inviteUrl}/>
      {inviteUrl?<div className="jr-invite">
        <button className="jr-primary" onClick={shareInvite}>Отправить в Telegram</button>
        {typeof navigator!=="undefined"&&navigator.share&&<button onClick={async()=>{
          try{await navigator.share({text:inviteMessage(journeyView(t),inviteUrl)})}
          catch(e){if(e.name!=="AbortError")setToast("Скопируйте приглашение ниже")}
        }}>Поделиться через другие приложения</button>}
        <button onClick={async()=>{try{await navigator.clipboard.writeText(inviteMessage(journeyView(t),inviteUrl));setToast("Приглашение скопировано")}catch{setToast("Скопируйте ссылку ниже")}}}>Скопировать приглашение</button>
        <details><summary>Только ссылка</summary><input readOnly value={inviteUrl} onFocus={e=>e.target.select()} aria-label="Ссылка-приглашение"/><button onClick={copyInvite}>Скопировать ссылку</button></details>
        <p>По ссылке можно вступить в поездку. Делитесь ей только с приглашёнными.</p>
      </div>:<div className="jr-invite">{inviteError||"Создаём ссылку…"}{inviteError&&<button onClick={invite}>Повторить</button>}</div>}
    </Overlay>}

    {askOpen && <Overlay journey onClose={() => !askBusy&&setAskOpen(false)}><SheetHead art="friends" title="Вопрос группе" onClose={() => !askBusy&&setAskOpen(false)} /><fieldset disabled={askBusy} className="tw-fields"><div style={{
		display: "flex",
		gap: 6,
		overflowX: "auto",
		marginBottom: 10
	}}>{[
		["yesno", "Да / Нет"],
		["choice", "Выбрать"],
		["approval", "Согласовать"],
		["availability", "Кто может"]
	].map(([k, l]) => <span key={k} onClick={() => setAskKind(k)} style={{
		flexShrink: 0,
		border: `1px solid ${askType === k ? "#96dcff" : T.line}`,
		background: askType === k ? "#96dcff" + "18" : "#0a2947",
		borderRadius: 999,
		padding: "6px 9px",
		color: askType === k ? "#96dcff" : "#b7cde3",
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>{l}</span>)}</div><input value={askTitle} onChange={(e) => setAskTitle(e.target.value)} placeholder="Что нужно решить?" style={{
		width: "100%",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "11px 12px",
		color: T.text,
		outline: "none",
		marginBottom: 9
	}} /><textarea value={askDesc} onChange={(e) => setAskDesc(e.target.value)} placeholder="Контекст — необязательно" rows={2} style={{
		width: "100%",
		resize: "none",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 12px",
		color: T.text,
		outline: "none",
		marginBottom: 9,
		fontFamily: "Manrope,sans-serif"
	}} />{askOptions.map((v, i) => <div key={i} style={{
		display: "flex",
		gap: 7,
		marginBottom: 7
	}}><input value={v} onChange={(e) => setAskOptions((a) => a.map((x, j) => j === i ? e.target.value : x))} placeholder={`Вариант ${i + 1}`} style={{
		flex: 1,
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: "9px 11px",
		color: T.text,
		outline: "none"
	}} />{askOptions.length > 2 && <div onClick={() => setAskOptions((a) => a.filter((_, j) => j !== i))} style={{
		width: 34,
		display: "grid",
		placeItems: "center",
		color: "#b7cde3",
		cursor: "pointer"
	}}>×</div>}</div>)}{askType === "choice" && askOptions.length < 6 && <div onClick={() => setAskOptions((a) => [...a, ""])} style={{
		fontSize: 12,
		color: "#96dcff",
		fontWeight: 800,
		cursor: "pointer",
		margin: "4px 0 13px"
	}}>＋ Добавить вариант</div>}
      </fieldset>{askError&&<p role="alert">{askError}</p>}
      <button className="jr-primary" disabled={askBusy} onClick={createAsk}>{askBusy?"Отправляем…":"Спросить группу"}</button></Overlay>}

    {addPlanOpen && <Overlay journey onClose={() => setAddPlanOpen(false)}><SheetHead art="prep" title="Добавить в путешествие" onClose={() => setAddPlanOpen(false)} /><div style={{
		fontSize: 12,
		color: "#b7cde3",
		lineHeight: 1.45,
		marginBottom: 10
	}}>Выберите, что добавить в общий план.</div><div style={{
		display: "grid",
		gridTemplateColumns: "repeat(2,minmax(0,1fr))",
		gap: 8
	}}>{[
		["tickets","Перелёт"],
		["stays","Жильё"],
		["transport","Транспорт"],
		["activities","Активность"],
		["docs","Документ"],
		["custom","Сборы"],
		["expense","Расход"]
	].map(([k,l]) => <button key={k} onClick={() => addToPlan(k)} className="press" style={{
		background: "#123152",
		border: `1px solid ${T.line}`,
		borderRadius: 14,
		padding: 12,
		cursor: "pointer"
	}}><img alt="" src={planArt(k)} style={{width:38,height:38,objectFit:"contain"}}/><div style={{
		fontSize: 12.5,
		fontWeight: 800,
		color: T.text,
		marginTop: 5

	}}>{l}</div></button>)}</div></Overlay>}
    {addSec && <Overlay journey full onClose={() => setAddSec(null)}><SheetHead art={addSec} title={addSec === "stays" ? "Добавить жильё" : addSec === "transport" ? "Добавить транспорт" : addSec === "custom" ? "Добавить в сборы" : addSec === "expense" ? "Добавить расход" : "Добавить активность"} onClose={() => setAddSec(null)} />{addSec==="transport"?<TransportFields form={addForm} setForm={setAddForm}/>:<input autoFocus value={addForm.name} onChange={(e) => setAddForm((x) => ({
		...x,
		name: e.target.value
	}))} placeholder={addSec === "stays" ? "Hotel Norge" : addSec === "transport" ? "Такси, паром, трансфер…" : addSec === "custom" ? "Адаптер, зарядка, купальник…" : addSec === "expense" ? "Бензин, парковка, продукты…" : "Музей, экскурсия, встреча…"} style={{
		width: "100%",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "11px 12px",
		color: T.text,
		outline: "none"
  }} />}
  {addSec!=="expense"&&addSec!=="transport"&&ScheduleFields({kind:addSec,form:addForm,setForm:setAddForm})}
  {addSec==="transport"?<details className="tw-extra"><summary>Стоимость и оплата{addForm.priceAmount?" · "+money(addForm.priceAmount,addForm.currency):""}</summary>{CostFields({form:addForm,setForm:setAddForm})}</details>:CostFields({form:addForm,setForm:setAddForm})}
  {addSec!=="expense"&&<details className="tw-extra"><summary>Фото для группы</summary><TripImage trip={t} busy={photoBusy} setBusy={setPhotoBusy} form={addForm} setForm={setAddForm}/></details>}
  <div onClick={addPlanItem} className="press" style={{
		marginTop: 12,
		textAlign: "center",
		background: "#f5eddc",
		borderRadius: 13,
		padding: 12,
		color: "#06203b",
		fontSize: 13,
		fontWeight: 800,
		cursor: "pointer"
	}}>{addSec==="transport"?"Добавить транспорт":"Добавить"}</div></Overlay>}

    {editCost && <Overlay journey full onClose={() => setEditCost(null)}><SheetHead art={editCost.kind==="journey"||editCost.kind==="manualFlights"?"tickets":editCost.kind} title={`Редактировать · ${editCost.name || "пункт"}`} onClose={() => setEditCost(null)} />{editCost.kind==="transport"?<TransportFields form={editCost} setForm={setEditCost}/>:<input value={editCost.name || ""} onChange={(e) => setEditCost((x) => ({
		...x,
		name: e.target.value
	}))} style={{
		width: "100%",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 11px",
		color: T.text,
		outline: "none"
	}} />}{!editCost.budgetOnly&&["custom","activities","stays","transport"].includes(editCost.kind)&&<TripImage trip={t} busy={photoBusy} setBusy={setPhotoBusy} form={editCost} setForm={setEditCost}/>}{!editCost.budgetOnly && !["transport","journey","manualFlights"].includes(editCost.kind) && ScheduleFields({
		kind: editCost.kind === "journey" ? "flight" : editCost.kind,
		form: editCost,
		setForm: setEditCost
	})}{CostFields({
		form: editCost,
		setForm: setEditCost
	})}<div onClick={saveCost} className="press" style={{
		marginTop: 12,
		textAlign: "center",
		background: "#f5eddc",
		borderRadius: 13,
		padding: 12,
		color: "#06203b",
		fontSize: 13,
		fontWeight: 800,
		cursor: "pointer"
	}}>Сохранить</div><div onClick={() => setConfirmDanger({
		title: "Удалить пункт?",
		text: `«${editCost.name || "Пункт"}» исчезнет из плана и бюджета. После удаления его можно сразу вернуть.`,
		label: "Удалить",
		action: () => removePlanItem(editCost)
	})} className="press" style={{
		marginTop: 8,
		textAlign: "center",
		border: "1px solid #ff6db044",
		background: "#ff6db010",
		borderRadius: 13,
		padding: 11,
		color: "#ff7ba9",
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>Удалить пункт</div></Overlay>}

    {flightOpen && <Overlay journey variant="tw-flight-form" onClose={closeFlight}><SheetHead art="tickets" title="Добавить перелёт" onClose={closeFlight} />
      <label className="tw-new-event">{scanning?"Читаем код…":"Считать посадочный с фото"}<input type="file" accept="image/*" hidden disabled={scanning} onChange={e=>{const file=e.target.files?.[0];e.target.value="";readBoarding(file)}}/></label>
      <div style={{
		fontSize: 12,
		color: "#b7cde3",
		lineHeight: 1.45,
		marginBottom: 10
	}}>Фото остаётся на устройстве. Проверьте дату и год или введите рейс вручную.</div>{journeyLegs.map((leg, i) => <div key={i} style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: 10,
		marginBottom: 8
	}}><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginBottom: 6
	}}>{i === 0 ? "Рейс" : `Рейс после пересадки ${i}`}</div><div className="jr-leg-fields"><label>Номер рейса<input aria-label="Номер рейса" value={leg.flightNumber} onChange={(e) => setJourneyLegs((a) => a.map((x, j) => j === i ? {
		 date:x.date,
		flightNumber: e.target.value.toUpperCase()
	} : x))} placeholder="CA-754" style={{
		background: "#123655",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 10,
		color: T.text,
		outline: "none",
		textTransform: "uppercase"
	}} /></label><label>Дата вылета<input aria-label="Дата вылета рейса" type="date" value={leg.date} onChange={(e) => setJourneyLegs((a) => a.map((x, j) => j === i ? {
		 flightNumber:x.flightNumber,
		date: e.target.value
	} : x))} style={{
		background: "#123655",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: 10,
		color: T.text,
		outline: "none",
		colorScheme: "dark"
	}} /></label></div>{journeyLegs.length > 1 && <div onClick={() => setJourneyLegs((a) => a.filter((_, j) => j !== i))} style={{
		fontSize: 12,
		color: "#ff6db0",
		marginTop: 6,
		cursor: "pointer"
	}}>Убрать этот рейс</div>}</div>)}<div onClick={addJourneyLeg} className="press" style={{
		fontSize: 12,
		color: "#96dcff",
		fontWeight: 800,
		cursor: "pointer",
		margin: "4px 0 10px"
	}}>＋ Добавить пересадку</div><label style={{display:"flex",alignItems:"center",gap:10,minHeight:44}}><input type="checkbox" checked={!!journeyCost.bought} onChange={e=>setJourneyCost({...journeyCost,bought:e.target.checked})}/>Билеты уже куплены</label><details className="tw-flight-price"><summary>Стоимость и оплата · необязательно</summary>{CostFields({
		form: journeyCost,
		setForm: setJourneyCost
	})}</details><div onClick={scanning?undefined:()=>guarded("add-flight",addFlightJourney)} className="press" style={{
		marginTop: 12,
		textAlign: "center",
		background: "#f5eddc",
		borderRadius: 13,
		padding: 12,
		color: "#06203b",
		fontSize: 13,
		fontWeight: 800,
		cursor: "pointer"
	}}>Добавить перелёт</div></Overlay>}

    {importOpen && <Overlay journey onClose={() => setImportOpen(false)}><SheetHead art="prep" title="Импорт бронирования" onClose={() => setImportOpen(false)} /><div style={{
		fontSize: 12,
		color: "#b7cde3",
		lineHeight: 1.45,
		marginBottom: 9
	}}>Вставьте текст письма от авиакомпании, отеля, аренды авто или сервиса бронирования. TripWise извлечёт даты, сумму и тип брони.</div><textarea value={importText} onChange={(e) => setImportText(e.target.value)} rows={8} placeholder="Вставьте сюда письмо или текст бронирования…" style={{
		width: "100%",
		resize: "vertical",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: 11,
		color: T.text,
		outline: "none",
		fontFamily: "Manrope,sans-serif"
	}} /><div style={{
		display: "flex",
		gap: 8,
		marginTop: 8
	}}><label className="press" style={{
		flex: 1,
		textAlign: "center",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: 9,
		color: T.sub,
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>Загрузить .txt / .eml<input type="file" accept=".txt,.eml,text/plain,message/rfc822" onChange={importFile} style={{ display: "none" }} /></label><div onClick={analyzeImport} className="press" style={{
		flex: 1,
		textAlign: "center",
		background: "#f5eddc",
		borderRadius: 11,
		padding: 9,
		color: "#06203b",
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>{importBusy ? "Разбираю…" : "Распознать"}</div></div>{importResult && <div style={{
		background: "#123655",
		border: `1px solid ${"#96dcff"}55`,
		borderRadius: 14,
		padding: 12,
		marginTop: 11
	}}><div style={{
		fontSize: 12,
		color: "#96dcff",
		fontWeight: 800
	}}>{String(importResult.kind || "").toUpperCase()} · уверенность {Math.round((importResult.confidence || 0) * 100)}%</div><div style={{
		fontSize: 14,
		fontWeight: 800,
		color: T.text,
		marginTop: 4
	}}>{importResult.title || "Бронирование"}</div><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 5
	}}>{[
		importResult.startDate,
		importResult.endDate,
		importResult.location,
		importResult.priceAmount && money(importResult.priceAmount, importResult.currency)
	].filter(Boolean).join(" · ")}</div>{(importResult.flightLegs || []).length > 0 && <div style={{
		fontSize: 12,
		color: T.sub,
		marginTop: 6
	}}>{importResult.flightLegs.map((x) => `${x.flightNumber} · ${x.date}`).join(" → ")}</div>}<div onClick={applyImport} className="press" style={{
		marginTop: 10,
		textAlign: "center",
		background: "#f5eddc",
		borderRadius: 11,
		padding: 10,
		color: "#06203b",
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>Добавить в поездку</div></div>}<div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 10
	}}>PDF и скриншоты пока не распознаются без OCR: из них можно скопировать текст и вставить сюда.</div></Overlay>}

    {docOpen && (() => {
		const info = docInfoFor(docOpen), links = (info.links || []).filter((l) => l.url), supported = !!(docConfig((docOpen.sourceId||docOpen.id), docOpen.name, docOpen.country) || REQUEST_DOCS[(docOpen.sourceId||docOpen.id)]);
		const myDone=documentChecked(t,viewerTraveler,docOpen.id);
    return <Overlay journey onClose={() => setDocOpen(null)}><SheetHead art="docs" title={docOpen.name} onClose={() => setDocOpen(null)} /><div style={{
			display: "flex",
			gap: 6,
			flexWrap: "wrap",
			marginBottom: 10
		}}><Badge label={DOC_TYPE_LABEL[info.type] || "документ"} color={T.cyan} /><Badge label={docOpen.country || t.country} color={"#b7cde3"} /><TimeBadge st={docStatus(docOpen,docOpen.entry||t.df)} /></div>{info.desc && <div style={{
			fontSize: 13,
			color: T.text,
			lineHeight: 1.45,
			marginBottom: 8
		}}>{info.desc}</div>}{docOpen.checkedAt && <div style={{
			fontSize: 12,
			color: "#b7cde3",
			marginBottom: 10
		}}>Сведения от: {String(docOpen.checkedAt).slice(0, 10).split("-").reverse().join(".")}</div>}{(info.req || []).length > 0 && <><div style={{
			fontSize: 12.5,
			fontWeight: 800,
			color: T.text,
			marginBottom: 6
		}}>Что потребуется</div>{(info.req || []).map((rq) => <div key={rq} style={{
			display: "flex",
			gap: 8,
			padding: "5px 0"
		}}><span style={{
			width: 5,
			height: 5,
			borderRadius: 99,
			background: "#96dcff",
			marginTop: 6
		}} /><span style={{
			fontSize: 12.5,
			color: T.sub
		}}>{rq}</span></div>)}</>}{supported && <div onClick={() => {
			trackGoal("document_form_open",{trip:true,resume:!!localDocRecord(t.id,docOpen.id)});
				setDocWizard({...docOpen,recordKey:docOpen.id,id:docOpen.sourceId||docOpen.id});
				setDocOpen(null);
			
		}} className="press" style={{
			marginTop: 12,
			textAlign: "center",
			background: supported ? GRAD.cta : "#123655",
			border: supported ? "none" : `1px solid ${T.line}`,
			borderRadius: 14,
			padding: 13,
			color: supported ? "#fff" : "#b7cde3",
			fontSize: 13.5,
			fontWeight: 800,
			cursor: supported ? "pointer" : "default"
		}}>{REQUEST_DOCS[docOpen.sourceId||docOpen.id]?"Как получить документ":"Открыть анкету"}</div>}{links.length > 0 && <div style={{ marginTop: 12 }}>{links.map((l) => <div key={l.label} onClick={() => window.open(l.url, "_blank")} style={{
			display: "flex",
			padding: "9px 0",
			borderTop: `1px solid ${T.line}`,
			cursor: "pointer"
		}}><span style={{
			fontSize: 12.5,
			color: "#96dcff",
			flex: 1
		}}>{l.label}</span><Icon d={I.chevR} size={14} color={"#b7cde3"} /></div>)}</div>}{viewerTraveler && <div onClick={() => setTravelerDoc(viewerTraveler, docOpen, !myDone)} className="press" style={{
			marginTop: 10,
			textAlign: "center",
			border: `1px solid ${myDone ? T.green : "#96dcff"}55`,
			borderRadius: 12,
			padding: 10,
			color: myDone ? T.green : "#96dcff",
			fontSize: 12,
			fontWeight: 800,
			cursor: "pointer"
		}}>{myDone ? "✓ Мой документ готов" : "Отметить мой документ готовым"}</div>}</Overlay>;
	})()}
    {docWizard && <DocWizard doc={docWizard} fullScreen tripContext={docTripContext(t,docWizard)} onClose={() => setDocWizard(null)} setToast={setToast} savedId={(localDocRecord(t.id, docWizard.recordKey||docWizard.id) || {}).id || null} onSaved={(rec) => {
		if (rec && rec.kind === "request" && rec.status === "ready" && viewerTraveler) setTravelerDoc(viewerTraveler, {...docWizard,id:docWizard.recordKey||docWizard.id}, true);
	}} />}
    {confirmDanger && <ConfirmSheet title={confirmDanger.title} text={confirmDanger.text} danger confirmLabel={confirmDanger.label || "Подтвердить"} onClose={() => setConfirmDanger(null)} onConfirm={() => {
		const c = confirmDanger;
		setConfirmDanger(null);
		c && c.action && c.action();
	}} />}
    {chatOpen && <Overlay journey onClose={() => setChatOpen(false)}><SheetHead art="prep" title="Спросить про поездку" onClose={() => setChatOpen(false)} /><div className="carousel" style={{
		display: "flex",
		gap: 6,
		overflowX: "auto",
		padding: "10px 1px 7px"
	}}>{quick.map((q) => <div key={q} onClick={() => askAI(q)} className="press" style={{
		flexShrink: 0,
		border: `1px solid ${T.line}`,
		background: "#0a2947",
		borderRadius: 999,
		padding: "6px 10px",
		fontSize: 12,
		color: T.sub,
		cursor: "pointer"
	}}>{q}</div>)}</div><div style={{
		maxHeight: "46vh",
		overflowY: "auto",
		display: "flex",
		flexDirection: "column",
		gap: 8,
		marginBottom: 10
	}}>{messages.map((m, i) => <div key={i} style={{
		alignSelf: m.role === "user" ? "flex-end" : "flex-start",
		maxWidth: "88%",
		background: m.role === "user" ? "#96dcff" + "35" : "#0a2947",
		border: `1px solid ${m.role === "user" ? "#96dcff" + "55" : T.line}`,
		borderRadius: 13,
		padding: "9px 11px",
		fontSize: 12.2,
		color: T.text,
		lineHeight: 1.45,
		whiteSpace: "pre-wrap"
	}}>{m.text}</div>)}{chatBusy && <div style={{
		fontSize: 12,
		color: "#b7cde3"
	}}>TripWise думает…</div>}</div>{chatPending && !chatBusy && <div style={{
		display: "flex",
		gap: 7,
		marginBottom: 8
	}}><div onClick={() => askAI("Да")} className="press" style={{
		flex: 1,
		textAlign: "center",
		background: T.green + "18",
		border: `1px solid ${T.green}55`,
		borderRadius: 11,
		padding: 9,
		color: T.green,
		fontSize: 12,
		fontWeight: 900,
		cursor: "pointer"
	}}>Подтвердить</div><div onClick={() => askAI("Отмена")} className="press" style={{
		flex: 1,
		textAlign: "center",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: 9,
		color: T.sub,
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>Отмена</div></div>}<div style={{
		display: "flex",
		gap: 7
	}}><input value={chatText} onChange={(e) => setChatText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && askAI()} placeholder="Спроси про эту поездку…" style={{
		flex: 1,
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 11px",
		color: T.text,
		outline: "none"
	}} /><div onClick={() => askAI()} className="press" style={{
		width: 42,
		borderRadius: 12,
		background: "#f5eddc",
		display: "grid",
		placeItems: "center",
		cursor: "pointer"
	}}><Icon d={I.arrow} size={16} color="#06203b" /></div></div></Overlay>}
  </div>;
}
function MiniSwitch({ on, onChange, label }) {
	return <button className="tw-toggle" type="button" role="switch" aria-label={label} aria-checked={on} onClick={onChange} style={{
		width: 42,
		height: 24,
		padding: 2,
		border: 0,
		borderRadius: 999,
		background: on ? T.violet : T.line2,
		cursor: "pointer",
		flexShrink: 0,
		transition: "background .16s"
	}}><span style={{
		display: "block",
		width: 20,
		height: 20,
		borderRadius: 999,
		background: "#fff",
		transform: on ? "translateX(18px)" : "translateX(0)",
		transition: "transform .16s",
		boxShadow: "0 1px 4px rgba(0,0,0,.3)"
	}} /></button>;
}
function NewTripSheet({ onClose, onCreate, profile = {} }) {
  const [customTitle,setCustomTitle]=useState("");
	const [q, setQ] = useState(""), [dest, setDest] = useState(null), [df, setDf] = useState(""), [dt, setDt] = useState(""), [adults, setAdults] = useState(1), [kidsAges, setKidsAges] = useState([]);
  const [travelMode,setTravelMode]=useState("");
  const blocks=tripBlocks({blocksOn:{tickets:!travelMode||travelMode==="plane"}});
  const [points,setPoints]=useState([]);
  const rows=points.map(x=>x.kind==="main"?{...x,city:dest?.city||"",country:dest?.country||""}:x);
  const changePoints=items=>{
    const main=items.find(x=>x.kind==="main");
    if(main&&dest&&(dest.city!==main.city||dest.country!==main.country))setDest({...dest,city:main.city,country:main.country,code:AIRPORTS.find(a=>a.city===main.city&&a.country===main.country)?.code||""});
    setPoints(items);
  };

	const qq = q.trim(), airportMatches = qq.length >= 2 && !dest ? AIRPORTS.filter((a) => a.city.toLowerCase().startsWith(qq.toLowerCase())).slice(0, 5) : [], knownCityMatches = qq.length >= 2 && !dest ? DEST_BASE.flatMap((d) => (d.cities || []).map((c) => ({
		city: c.city,
		country: d.country,
		flag: "📍",
		code: ""
	}))).filter((a) => a.city.toLowerCase().startsWith(qq.toLowerCase()) && !airportMatches.some((x) => x.city === a.city && x.country === a.country)).slice(0, 4) : [], countries=qq.length>=2&&!dest?[...new Set(DEST_BASE.map(x=>x.country).filter(c=>c&&c.toLowerCase().startsWith(qq.toLowerCase())))].slice(0,4).map(country=>({country,city:country,code:"",flag:"🌍"})):[], list=[...countries,...airportMatches,...knownCityMatches], canFreeform = qq.length >= 2 && !dest && !list.some((a) => a.city.toLowerCase() === qq.toLowerCase()), ok = dest && !stopError(rows,df,dt) && (!dest.free||dest.country.trim()) && ((!df&&!dt)||(df&&dt&&dt>=df));


	const inputSt = {
		width: "100%",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "11px 12px",
		color: T.text,
		fontSize: 14,
		outline: "none",
		boxSizing: "border-box"
	};
	const create = () => {
		if (!ok) {
			return;
		}
		const homeCountry = String(defaultAirport(profile,AIRPORTS)?.country || profile.homeCountry || ""), homeAirport = String(profile.homeAirport || "");
		onCreate({
			id: "t" + Date.now(),
      title:customTitle.trim()||dest.city,
			dcName: dest.city,
			dc: dest.code,
			country: dest.country,
			destinationCountry: dest.country,
			oc: homeAirport,
			ocName: profile.homeCity || "",
			originCountry: homeCountry,
			domestic: !!(homeCountry && dest.country && homeCountry.toLowerCase() === dest.country.toLowerCase()),
			df,
			dt,
			adults,
			children: kidsAges,
			route: null,
			checks: {
        travelMode,
        ...(rows.length?{stopsV1:rows}:{}),
				tickets: false,
				lodgeMain: false,
				lodgeStop: false,
				docs: {},
				services: {}
			},
			servicesAdded: [],
			custom: [],
			docsExtra: [],
			lodgingOff: !blocks.lodging,
			travelerTarget: adults + kidsAges.length,
			blocksOn: { ...blocks },
			baseCurrency: profile.defaultCurrency || "EUR",
			createdAt: Date.now()
		});
	};
	return <Overlay journey full onClose={onClose}><SheetHead art="bag" title="Новая поездка" onClose={onClose} /><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginBottom: 6
	}}>Куда едем</div>{dest ? <div style={{flexWrap:"wrap",
		display: "flex",
		alignItems: "center",
		gap: 8,
		background: "#0a2947",
		border: `1px solid ${"#96dcff"}55`,
		borderRadius: 12,
		padding: "10px 12px",
		marginBottom: 12
	}}><span style={{
		fontSize: 14,
		color: T.text,
		fontWeight: 700,
		flex: 1
	}}>{dest.flag} {dest.free?dest.city:[...new Set([dest.city,dest.country])].join(", ")}</span><span onClick={() => {
		setDest(null);
		setQ("");
	}} style={{
		fontSize: 12,
		color: "#b7cde3",
		cursor: "pointer"
	}}>изменить</span>{dest.free&&<input style={inputSt} value={dest.country} onChange={e=>setDest({...dest,country:e.target.value})} placeholder="Страна"/>}</div> : <><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Город или страна" style={{
		...inputSt,
		marginBottom: 6
	}} />{list.map((a, i) => <div key={`${a.code || a.city}_${a.country}_${i}`} onClick={() => setDest(a)} className="press" style={{
		padding: "9px 10px",
		fontSize: 13.5,
		color: T.text,
		cursor: "pointer",
		borderRadius: 10
	}}>{a.flag || "📍"} {a.city} <span style={{
		color: "#b7cde3",
		fontSize: 12
	}}>{a.country!==a.city?"· "+a.country:"Страна"}</span></div>)}{canFreeform && <div onClick={() => setDest({
		city: qq,
		free:true,country:"",
		flag: "📍",
		code: ""
	})} className="press" style={{
		padding: "9px 10px",
		fontSize: 13.5,
		color: "#96dcff",
		cursor: "pointer",
		borderRadius: 10,
		fontWeight: 800
	}}>＋ Поездка в «{qq}» <span style={{
		color: "#b7cde3",
		fontSize: 12,
		fontWeight: 500
	}}>· указать страну</span></div>}<div style={{ height: 6 }} /></>}
  <div style={{
		fontSize: 12,
		color: "#b7cde3",
		margin: "4px 0 6px"
	}}>Даты поездки</div><DateRangeField journey from={df} to={dt} title="Даты поездки" allowSameDay onChange={(a, b) => {
		setDf(a);
		setDt(b);
	}} style={{ marginBottom: 12 }} />
  <button className="jr-unsure" onClick={()=>{setDf("");setDt("")}}>{df?"Сбросить даты":"Пока не знаю даты · сохранится черновик"}</button>
  {dest&&(rows.length?<StopEditor rows={rows} change={changePoints} from={df} to={dt}/>:<button className="tw-add" onClick={()=>setPoints([{id:"p"+Date.now(),kind:"stop",city:"",country:"",from:"",to:""},mainStop({dcName:dest.city,country:dest.country})])}>＋ Добавить остановку или страну</button>)}
  <h3>Как доберётесь?</h3><VehiclePicker value={travelMode} change={setTravelMode}/>
  <h3>Кто едет</h3>
  <div style={{
		display: "flex",
		alignItems: "center",
		gap: 10,
		marginBottom: 10
	}}><span style={{
		fontSize: 13,
		color: T.text,
		flex: 1
	}}>Взрослые</span><Stepper v={adults} set={setAdults} /></div><div style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 12px",
		marginBottom: 14
	}}><KidsPicker ages={kidsAges} onChange={setKidsAges} /></div>
  <details className="jr-extra"><summary>Своё название поездки</summary>
    <input style={{...inputSt,marginBottom:12}} maxLength={80} value={customTitle} placeholder={dest?.city||"Название поездки"} onChange={e=>setCustomTitle(e.target.value)}/>

  </details>
  <p className="jr-private">Поездка закрытая. После создания можно пригласить друзей или открыть её в каталоге.</p>
  <button disabled={!ok} onClick={create} className="jr-primary">{!dest||df?"Создать поездку":"Сохранить черновик"}</button></Overlay>;

}
const PUB_COST_LABEL = {
	self: "Каждый за себя",
	split: "Общие расходы делим",
	covered: "Часть расходов покрыта",
	discuss: "Условия обсуждаются"
};
const PUB_COVER_LABEL = {
	stay: "Жильё оплачено",
	transport: "Транспорт оплачен",
	activities: "Развлечения оплачены"
};
function publicPreferenceLabel(p) {
	p = p || {};
	const g = p.preferredGender === "female" ? "женщину" : p.preferredGender === "male" ? "мужчину" : "попутчиков";
	const a = Number(p.ageMin) || 0, b = Number(p.ageMax) || 0;
	return p.preferredGender !== "any" || a && b && !(a === 18 && b >= 60) ? `Ищем ${g}${a && b ? ` · ${a}–${b}` : ""}` : "";
}
function publicBudgetLabel(x) {
	const p = x && x.publication || {}, a = Number(p.budgetMin) || 0, b = Number(p.budgetMax) || 0, c = p.currency || "RUB";
	if (a && b && a !== b) return `${money(a, c)}–${money(b, c)}`;
	if (a || b) return `≈ ${money(a || b, c)}`;
	return "Бюджет уточняется";
}
function PublicTripCard({ trip, onClick, liked, onLike }) {
	return <button type="button" className="press" onClick={onClick} style={{
		display: "block",
		width: "100%",
		textAlign: "left",
		padding: 8,
		borderRadius: 18,
		border: `1px solid #24557a`,
		background: "#102e4b",
		color: T.text,
		cursor: "pointer"
	}}>
    <div style={{ position: "relative" }}><TripCover trip={trip} /><span role="button" tabIndex={0} aria-label={liked ? "Убрать лайк" : "Поставить лайк"} onClick={(e) => {
		e.stopPropagation();
		onLike && onLike();
	}} onKeyDown={(e) => {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			e.stopPropagation();
			onLike && onLike();
		}
	}} className="press" style={{
		position: "absolute",
		right: 10,
		top: 10,
		width: 34,
		height: 34,
		borderRadius: 999,
		display: "grid",
		placeItems: "center",
		background: "rgba(3,8,20,.68)",
		border: "1px solid rgba(255,255,255,.28)",
		color: liked ? "#ff7bb4" : "#fff",
		fontSize: 18,
		cursor: "pointer"
	}}>{liked ? "♥" : "♡"}</span></div>
    <div style={{padding:"0 8px 8px"}}>{trip.routeLabel && trip.routeLabel!==trip.title && <small>{trip.routeLabel}</small>}

    <div style={{
		fontSize: 18,
		fontWeight: 900,
		marginTop: 11
	}}>{publicBudgetLabel(trip)} <span style={{
		fontSize: 12,
		color: "#b7cde3",
		fontWeight: 500
	}}>на человека</span></div>
    <div style={{
		fontSize: 12,
		color: T.sub,
		marginTop: 6
	}}>{trip.freeSeats} свободных мест · {PUB_COST_LABEL[trip.publication?.costMode] || "Условия обсуждаются"}</div></div>
  </button>;
}
const PUBLIC_FILTER_DEFAULTS = {
	likedOnly: false,
	country: "",
	ageMin: "",
	ageMax: "",
	gender: "any",
	budgetMin: "",
	budgetMax: "",
	currency: "RUB",
	costMode: "any",
	sort: "recommended"
};
function publicTripScore(t, liked) {
	const p = t?.publication || {};
	return (liked ? 100 : 0) + (t.df ? 20 : 0) + (p.description ? 10 : 0) + (p.costMode && p.costMode !== "discuss" ? 5 : 0) + (Number(p.budgetMin) > 0 ? 5 : 0) + Math.min(5, Number(t.freeSeats) || 0);
}
function PublicFilters({ filters, setFilters, countries, onClose, onReset }) {
	const set = (k, v) => setFilters((x) => ({
		...x,
		[k]: v
	}));
	const chip = (k, v, label) => <span onClick={() => set(k, v)} className="press" style={{
		fontSize: 12,
		fontWeight: 800,
		color: filters[k] === v ? "#96dcff" : T.sub,
		border: `1px solid ${filters[k] === v ? "#96dcff" : T.line}`,
		background: filters[k] === v ? "#96dcff" + "18" : "#0a2947",
		borderRadius: 999,
		padding: "7px 10px",
		cursor: "pointer"
	}}>{label}</span>;
	const inp = {
		width: "100%",
		boxSizing: "border-box",
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 10,
		padding: "10px 11px",
		color: T.text,
		fontSize: 14,
		outline: "none"
	};
	return <Overlay journey zIndex={90} onClose={onClose}><SheetHead art="prep" title="Фильтры поездок" onClose={onClose} />
    <label style={{
		display: "flex",
		alignItems: "center",
		gap: 9,
		padding: "9px 0",
		fontSize: 13,
		color: T.text,
		fontWeight: 800
	}}><input type="checkbox" checked={filters.likedOnly} onChange={(e) => set("likedOnly", e.target.checked)} /> Только лайкнутые</label>
    <div style={{
		fontSize: 12,
		color: "#b7cde3",
		fontWeight: 800,
		margin: "11px 0 6px"
	}}>Страна</div><select value={filters.country} onChange={(e) => set("country", e.target.value)} style={inp}><option value="">Все страны</option>{countries.map((c) => <option key={c} value={c}>{c}</option>)}</select>
    <div style={{
		fontSize: 12,
		color: "#b7cde3",
		fontWeight: 800,
		margin: "12px 0 6px"
	}}>Возраст, который подходит организатору</div><div style={{
		display: "grid",
		gridTemplateColumns: "repeat(2,minmax(0,1fr))",
		gap: 8
	}}><input inputMode="numeric" placeholder="от" value={filters.ageMin} onChange={(e) => set("ageMin", e.target.value.replace(/\D/g, ""))} style={inp} /><input inputMode="numeric" placeholder="до" value={filters.ageMax} onChange={(e) => set("ageMax", e.target.value.replace(/\D/g, ""))} style={inp} /></div>
    <div style={{
		fontSize: 12,
		color: "#b7cde3",
		fontWeight: 800,
		margin: "12px 0 6px"
	}}>Пол</div><div style={{
		display: "flex",
		gap: 7,
		flexWrap: "wrap"
	}}>{chip("gender", "any", "Любой")}{chip("gender", "female", "Женщины")}{chip("gender", "male", "Мужчины")}</div>
    <div style={{
		fontSize: 12,
		color: "#b7cde3",
		fontWeight: 800,
		margin: "12px 0 6px"
	}}>Стоимость на человека · в выбранной валюте</div><select aria-label="Валюта бюджета" value={filters.currency} onChange={(e) => set("currency", e.target.value)} style={{
		...inp,
		marginBottom: 8
	}}>{[
		"RUB",
		"EUR",
		"USD"
	].map((c) => <option key={c}>{c}</option>)}</select><div style={{
		display: "grid",
		gridTemplateColumns: "repeat(2,minmax(0,1fr))",
		gap: 8
	}}><AmountInput inputMode="decimal" placeholder="от" value={filters.budgetMin} onChange={(e) => set("budgetMin", e.target.value.replace(/[^\d.,]/g, "").replace(",", "."))} style={inp} /><AmountInput inputMode="decimal" placeholder="до" value={filters.budgetMax} onChange={(e) => set("budgetMax", e.target.value.replace(/[^\d.,]/g, "").replace(",", "."))} style={inp} /></div>
    <div style={{
		fontSize: 12,
		color: "#b7cde3",
		fontWeight: 800,
		margin: "12px 0 6px"
	}}>Кто оплачивает</div><div style={{
		display: "flex",
		gap: 7,
		flexWrap: "wrap"
	}}>{chip("costMode", "any", "Любой")}{chip("costMode", "self", "Каждый за себя")}{chip("costMode", "split", "Делим вместе")}{chip("costMode", "covered", "Часть покрыта")}{chip("costMode", "discuss", "Обсуждается")}</div>
    <div style={{
		fontSize: 12,
		color: "#b7cde3",
		fontWeight: 800,
		margin: "12px 0 6px"
	}}>Сортировка</div><select value={filters.sort} onChange={(e) => set("sort", e.target.value)} style={inp}><option value="recommended">Рекомендованные</option><option value="date">Ближайшая дата</option><option value="price">Сначала дешевле</option><option value="seats">Больше свободных мест</option></select>
    <div style={{
		display: "flex",
		gap: 8,
		marginTop: 16
	}}><button type="button" onClick={onReset} style={{
		flex: 1,
		padding: 11,
		borderRadius: 12,
		border: `1px solid ${T.line}`,
		background: "#0a2947",
		color: T.sub,
		fontWeight: 800
	}}>Сбросить</button><button type="button" onClick={onClose} style={{
		flex: 1.3,
		padding: 11,
		borderRadius: 12,
		border: 0,
		background: GRAD.cta,
		color: "#fff",
		fontWeight: 800
	}}>Показать поездки</button></div>
  </Overlay>;
}
function PublicTripPreview({ trip, onClose, onOpenOwn, profile, setToast }) {
	const [detail, setDetail] = useState(trip), [myReq, setMyReq] = useState(null), [busy, setBusy] = useState(false), [loading, setLoading] = useState(true), [failed, setFailed] = useState(false), [apply, setApply] = useState(false);
	const [form, setForm] = useState({
		age: "",
		city: profile?.homeCity || "",
		message: "",
		datesOk: false,
		budgetOk: false,
		termsOk: false
	});
	const refresh = async () => {
		setLoading(true);
		const r = await sharedApi("get-public-trip", { tripId: trip.id }, 15e3);
		setLoading(false);
		setFailed(!r.ok);
		if (r.ok) {
			setDetail(r.trip);
			setMyReq(r.myRequest);
		}
	};
	useEffect(() => {
		refresh();
	}, [trip.id]);
	const send = async (e) => {
		e.preventDefault();
		if (busy) return;
		if (!Number.isInteger(Number(form.age)) || Number(form.age) < 18 || Number(form.age) > 90) {
			setToast("Укажите возраст от 18 до 90 лет");
			return;
		}
		setBusy(true);
		const r = await sharedApi("request-join-public", {
			tripId: trip.id,
			applicant: {
				...form,
				age: Number(form.age)
			},
			message: form.message
		}, 2e4);
		setBusy(false);
		if (r.ok) {
			setMyReq(r.request);
			setApply(false);
			trackGoal("application_submitted", { tripId: trip.id });
			setToast("Заявка сохранена");
		} else setToast(r.error === "trip full" ? "Свободных мест уже нет" : "Заявка не отправлена. Проверьте поля или повторите позже.");
	};
	const confirm = async () => {
		if (busy) return;
		setBusy(true);
		const r = await sharedApi("confirm-join-public", {
			tripId: trip.id,
			requestId: myReq.id
		});
		setBusy(false);
		if (r.ok) {
			trackGoal("public_membership_confirmed", { tripId: trip.id });
			onOpenOwn(trip.id);
		} else {
			setToast("Приглашение недоступно. Обновите заявку.");
			refresh();
		}
	};
	const p = detail.publication || {}, input = {
		width: "100%",
		boxSizing: "border-box",
		background: "#123655",
		border: `1px solid ${T.line}`,
		borderRadius: 11,
		padding: 12,
		color: T.text,
		fontSize: 16
	}, button = {
		width: "100%",
		padding: 13,
		borderRadius: 13,
		border: 0,
		background: GRAD.cta,
		color: "#fff",
		fontSize: 14,
		fontWeight: 800,
		cursor: "pointer"
	};
	return <FullScreenOverlay journey onClose={onClose}><div style={{ padding: "4px 0 40px" }}><div style={{
		display: "flex",
		justifyContent: "flex-end",
		marginBottom: 8
	}}>{!telegramBack()&&<button aria-label="Закрыть поездку" onClick={onClose}>×</button>}</div>
    <TripCover trip={detail}/>{detail.routeLabel && detail.routeLabel!==detail.title && <p style={{marginTop:8,color:T.sub}}>{detail.routeLabel}</p>}

    <div style={{
		fontWeight: 900,
		fontSize: 21,
		color: T.text,
		margin: "17px 0 5px"
	}}>{publicBudgetLabel(detail)} <span style={{
		fontSize: 12,
		fontWeight: 500,
		color: "#b7cde3"
	}}>на человека</span></div>
    <p style={{
		color: T.sub,
		fontSize: 12
	}}>{PUB_COST_LABEL[p.costMode] || "Условия обсуждаются"} · {detail.freeSeats} свободных мест</p>
    <p style={{
		color: T.sub,
		fontSize: 13,
		lineHeight: 1.6,
		whiteSpace: "pre-wrap"
	}}>{p.description}</p>
    <div style={{
		background: "#0a2947",
		border: `1px solid ${T.line}`,
		borderRadius: 14,
		padding: 14,
		color: T.text
	}}>Организатор: <b>{detail.creator?.name || "Путешественник"}</b><div style={{
		fontSize: 12,
		color: "#b7cde3",
		marginTop: 5
	}}>В поездке {detail.travelerCount} чел. {publicPreferenceLabel(p)}</div></div>
    <p style={{
		fontSize: 12,
		color: "#b7cde3",
		lineHeight: 1.5
	}}>Заявка → обсуждение в Telegram → приглашение организатора → ваше подтверждение. После подтверждения откроется общий план поездки.</p>
    {loading ? <p style={{ color: "#b7cde3" }}>Проверяем доступность…</p> : failed ? <button style={button} onClick={refresh}>Не удалось загрузить. Повторить</button> : detail.alreadyMember || myReq?.status === "accepted" ? <button style={button} onClick={() => onOpenOwn(detail.id)}>Открыть поездку</button> : myReq?.status === "invited" ? <div style={{ color: T.text }}><p>Вас пригласили. Подтвердите участие после обсуждения условий. Место ожидает подтверждения 72 часа.</p><button style={button} disabled={busy} onClick={confirm}>{busy ? "Подтверждаем…" : "Подтвердить участие"}</button></div> : myReq ? <div style={{
		color: T.sub,
		background: "#0a2947",
		padding: 14,
		borderRadius: 14
	}}>{myReq.status === "pending" ? "Заявка отправлена. Решение придёт в Telegram." : "Заявка обработана: участие не подтверждено."}<button style={{
		...button,
		marginTop: 12,
		background: "#123655"
	}} onClick={refresh}>Обновить статус</button></div> : !apply ? <button style={button} onClick={() => {
		setApply(true);
		trackGoal("application_started", { tripId: trip.id });
	}}>Оставить заявку</button> : <form onSubmit={send} style={{
		display: "grid",
		gap: 12
	}}>
      <label style={{
		color: T.sub,
		fontSize: 12
	}}>Возраст<input required type="number" min="18" max="90" step="1" value={form.age} onChange={(e) => setForm({
		...form,
		age: e.target.value
	})} style={input} /></label>
      <label style={{
		color: T.sub,
		fontSize: 12
	}}>Ваш город<input required maxLength={100} value={form.city} onChange={(e) => setForm({
		...form,
		city: e.target.value
	})} style={input} /></label>
      <label style={{
		color: T.sub,
		fontSize: 12
	}}>Пару слов о себе<textarea required minLength={10} maxLength={500} rows={4} value={form.message} onChange={(e) => setForm({
		...form,
		message: e.target.value
	})} style={input} /></label>
      {[
		["datesOk", "Даты подходят"],
		["budgetOk", "Бюджет подходит"],
		["termsOk", "Условия расходов понятны"]
	].map(([key, text]) => <label key={key} style={{
		display: "flex",
		gap: 8,
		color: T.sub,
		fontSize: 13
	}}><input type="checkbox" required checked={form[key]} onChange={(e) => setForm({
		...form,
		[key]: e.target.checked
	})} />{text}</label>)}
      <button type="submit" disabled={busy} style={{
		...button,
		opacity: busy ? .6 : 1
	}}>{busy ? "Сохраняем…" : "Отправить заявку"}</button>
    </form>}
  </div></FullScreenOverlay>;
}
function tripLists(trips){
  const rows=trips.map(t=>({t,key:tripPhase(t,tripClock(t).today).key}));
  const live=rows.filter(x=>x.key==="in_trip");
  const upcoming=rows.filter(x=>!["completed","cancelled","draft","in_trip"].includes(x.key)).sort((a,b)=>a.t.df.localeCompare(b.t.df));
  const drafts=rows.filter(x=>x.key==="draft");
  const past=rows.filter(x=>["completed","cancelled"].includes(x.key)).sort((a,b)=>(b.t.dt||"").localeCompare(a.t.dt||""));
  return {live,upcoming,drafts,past};
}
function useTripArtwork(trips){
  const cached=useRef(new Map());
  useEffect(()=>{
    const {live,upcoming}=tripLists(trips);
    const paths=new Set([journeyArt("bag"),journeyArt("friends")]);
    for(const {t} of [...live,...upcoming].slice(0,2))paths.add(journeyView(t).img);
    if(live.length+upcoming.length){
      for(const key of ["docs","prep","budget","calendar","star","bell"])paths.add(planArt(key));
    }
    for(const src of cached.current.keys())if(!paths.has(src))cached.current.delete(src);
    for(const src of paths){
      if(cached.current.has(src))continue;
      const img=new Image();
      cached.current.set(src,img);
      img.onerror=()=>cached.current.delete(src);
      img.src=src;
      img.decode?.().catch(()=>{});
    }
  },[trips]);
}
function RoutesScreen({ trips, publicTrips, publicLoading, reloadPublic, publicMore, loadMorePublic, profile, setToast, onOpenTrip, onNewTrip, onSearch, saved, onUnlike, onOpenSaved, recent, onClearRecent, onRunRecent }) {
	const [catalog, setCatalog] = useState(false), [pubOpen, setPubOpen] = useState(null), [history, setHistory] = useState(false), [filterOpen, setFilterOpen] = useState(false), [publicFilters, setPublicFilters] = useState(PUBLIC_FILTER_DEFAULTS), [likedPublic, setLikedPublic] = useState(() => {
		const x = store.get("public_likes", []);
		return Array.isArray(x) ? x : [];
	});

  const {live,upcoming,drafts,past}=tripLists(trips);
  const groups=[["live","Сейчас",live],["soon","Предстоящие",upcoming],["draft","Черновики",drafts],["past","Архив",past]].filter(g=>g[2].length);
  const stats=[
    live.length && "Сейчас в пути",
    upcoming.length && upcoming.length+" "+plural(upcoming.length,"предстоящая поездка","предстоящие поездки","предстоящих поездок"),
    drafts.length && drafts.length+" "+plural(drafts.length,"черновик","черновика","черновиков"),
    past.length && "В архиве · "+past.length
  ].filter(Boolean);
  const list=groups.flatMap(g=>g[2]);


	const countries = [...new Set((publicTrips || []).map((t) => String(t.country || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru"));
	const pub = (publicTrips || []).filter((t) => {
		const p = t.publication || {}, country = String(t.country || "");
		const minAge = Number(p.ageMin) || 18, maxAge = Number(p.ageMax) || 90, reqMin = Number(publicFilters.ageMin) || 0, reqMax = Number(publicFilters.ageMax) || 90;
		const low = Number(p.budgetMin) || 0, high = Number(p.budgetMax) || low || Infinity, bMin = Number(String(publicFilters.budgetMin || "").replace(",", ".")) || 0, bMax = Number(String(publicFilters.budgetMax || "").replace(",", ".")) || Infinity;
		return (!publicFilters.likedOnly || likedPublic.includes(t.id)) && (!publicFilters.country || country === publicFilters.country) && (!reqMin || maxAge >= reqMin) && (!publicFilters.ageMax || minAge <= reqMax) && (!publicFilters.gender || publicFilters.gender === "any" || p.preferredGender === publicFilters.gender || p.preferredGender === "any") && (!(publicFilters.budgetMin || publicFilters.budgetMax || publicFilters.sort === "price") || (p.currency || "RUB") === publicFilters.currency && (Number(p.budgetMin) > 0 || Number(p.budgetMax) > 0)) && high >= bMin && low <= bMax && (!publicFilters.costMode || publicFilters.costMode === "any" || p.costMode === publicFilters.costMode);
	}).sort((a, b) => {
		if (publicFilters.sort === "date") return String(a.df || "9999").localeCompare(String(b.df || "9999"));
		if (publicFilters.sort === "price") return (Number(a.publication?.budgetMin) || Number.MAX_SAFE_INTEGER) - (Number(b.publication?.budgetMin) || Number.MAX_SAFE_INTEGER);
		if (publicFilters.sort === "seats") return (Number(b.freeSeats) || 0) - (Number(a.freeSeats) || 0);
		return publicTripScore(b, likedPublic.includes(b.id)) - publicTripScore(a, likedPublic.includes(a.id));
	});

	const link = {
		background: "none",
		border: 0,
		color: T.violet,
		fontSize: 13,
		fontWeight: 800,
		cursor: "pointer",
		padding: 8
	};
	const openCatalog = () => {
		setCatalog(true);
		trackGoal("public_catalog_open");
		reloadPublic?.();
	};
	const toggleLike = (id) => setLikedPublic((prev) => {
		const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
		store.set("public_likes", next);
		setToast(prev.includes(id) ? "Лайк убран" : "Поездка сохранена в понравившиеся");
		return next;
	});
	const resetFilters = () => setPublicFilters(PUBLIC_FILTER_DEFAULTS);
	const activeFilterCount = [
		publicFilters.likedOnly,
		publicFilters.country,
		publicFilters.ageMin,
		publicFilters.ageMax,
		publicFilters.gender !== "any",
		publicFilters.budgetMin,
		publicFilters.budgetMax,
		publicFilters.costMode !== "any"
	].filter(Boolean).length;
  const catalogLink=<button className="jr-public" aria-label="Открыть каталог поездок" onClick={openCatalog}>
    <span><b>Публичные поездки</b><small>{publicLoading?"Обновляем каталог…":"Найти компанию для путешествия"}</small></span>
    <img alt="" src={journeyArt("friends")}/><Icon d={I.chevR} color="#fff" size={16}/>
  </button>;
  const featured=live[0]||upcoming[0];
  const renderCard=({t})=><TripCard key={t.id} t={t} onOpen={onOpenTrip}/>;
  const remaining=[...live,...upcoming].filter(x=>x!==featured);
  return <div style={{paddingBottom:20}}><div className="jr jr-list">
    <header className="jr-hero"><div><h1>Мои<br/><span>путешествия</span></h1>
    <p>{groups.length?stats.slice(0,2).join(" · "):"Соберите маршрут и пригласите друзей"}</p></div>
    <img src={journeyArt("bag")} fetchPriority="high" alt=""/></header>
    <button className="jr-main" onClick={onNewTrip}>＋ Создать путешествие</button>

      {!list.length&&<p className="jr-empty">Начните с направления. Даты и участников можно добавить позже.</p>}
      {featured&&<TripCard featured t={featured.t} onOpen={onOpenTrip}/>}
      {catalogLink}
      {!!remaining.length&&<><h2>Другие поездки</h2>{remaining.map(renderCard)}</>}
      {!!drafts.length&&<details className="jr-archive"><summary>Черновики · {drafts.length}</summary>{drafts.map(renderCard)}</details>}
      {!!past.length&&<details className="jr-archive"><summary>Завершённые · {past.length}</summary>{past.map(renderCard)}</details>}


    <div className="jr-links"><button onClick={onSearch}>Найти билеты</button><button aria-expanded={history} onClick={()=>setHistory(!history)}>Сохранённое · {saved.length}</button></div>

    {history && <div>{saved.map((x) => <div key={x.id} style={{
		display: "flex",
		alignItems: "center",
		background: T.card,
		borderRadius: 12,
		marginTop: 8,
		padding: 10
	}}><button onClick={() => onOpenSaved(x)} style={{
		...link,
		flex: 1,
		textAlign: "left",
		color: T.text
	}}>{x.name}<div style={{
		fontSize: 12,
		color: T.subd
	}}>{x.dates}</div></button><button aria-label="Убрать из сохранённого" onClick={() => onUnlike(x.id)} style={link}>×</button></div>)}<div style={{
		color: T.subd,
		fontSize: 12,
		marginTop: 16
	}}>Последние поиски <button style={link} onClick={onClearRecent}>Очистить</button></div>{recent.map((x, i) => <button key={i} style={{
		...link,
		display: "block"
	}} onClick={() => onRunRecent(x)}>{x.name} · {x.dates}</button>)}</div>}
  </div>
  {catalog && <FullScreenOverlay journey onClose={() => setCatalog(false)}><div style={{paddingBottom:40}}>
    <div className="jr jr-catalog">
      <div className="jr-title"><button onClick={()=>setFilterOpen(true)} aria-label="Открыть фильтры публичных поездок"><Icon d={I.filter} color="#afe3ff" size={18}/>Фильтры {activeFilterCount||""}</button>
        {!telegramBack()&&<button aria-label="Закрыть каталог" onClick={()=>setCatalog(false)}>Закрыть ×</button>}</div>
      <header className="jr-hero"><div><h1>Публичные<br/><span>поездки</span></h1><p>Обсудите планы и подтвердите участие</p></div><img alt="" src={journeyArt("friends")}/></header>
    </div>
    <div style={{
		display: "grid",
		gap: 12
	}}>{pub.map((x) => <PublicTripCard key={x.id} trip={x} liked={likedPublic.includes(x.id)} onLike={() => toggleLike(x.id)} onClick={() => setPubOpen(x)} />)}</div>
    {publicLoading ? <p style={{ color: T.subd }}>Загружаем поездки…</p> : !pub.length ? <div style={{
		padding: 20,
		color: T.subd,
		background: T.card,
		borderRadius: 14
	}}>Подходящих поездок пока нет. Можно опубликовать свою из настроек поездки.<button style={link} onClick={reloadPublic}>Обновить</button></div> : null}
    {publicMore != null && <button disabled={publicLoading} style={link} onClick={loadMorePublic}>Показать ещё</button>}
  </div></FullScreenOverlay>}
  {filterOpen && <PublicFilters filters={publicFilters} setFilters={setPublicFilters} countries={countries} onClose={() => setFilterOpen(false)} onReset={resetFilters} />} 
  {pubOpen && <PublicTripPreview trip={pubOpen} profile={profile} setToast={setToast} onClose={() => setPubOpen(null)} onOpenOwn={(id) => {
		setPubOpen(null);
		setCatalog(false);
		onOpenTrip(id);
	}} />}
  </div>;
}
const DEST_BASE = [
	{
		country: "Таиланд",
		cc: "TH",
		cities: [
			{
				city: "Бангкок",
				zones: [
					"Сукхумвит",
					"Силом",
					"Каосан"
				]
			},
			{
				city: "Пхукет",
				zones: [
					"Патонг",
					"Карон",
					"Ката",
					"Банг Тао"
				]
			},
			{
				city: "Паттайя",
				zones: ["Джомтьен", "Наклуа"]
			},
			{
				city: "Самуи",
				zones: [
					"Чавенг",
					"Ламай",
					"Бопхут"
				]
			},
			{
				city: "Краби",
				zones: ["Ао Нанг", "Railay"]
			}
		]
	},
	{
		country: "Индонезия",
		cc: "ID",
		cities: [{
			city: "Бали",
			zones: [
				"Кута",
				"Семиньяк",
				"Убуд",
				"Нуса-Дуа",
				"Чангу",
				"Джимбаран",
				"Улувату"
			]
		}, {
			city: "Джакарта",
			zones: []
		}]
	},
	{
		country: "Вьетнам",
		cc: "VN",
		cities: [
			{
				city: "Нячанг",
				zones: []
			},
			{
				city: "Фукуок",
				zones: []
			},
			{
				city: "Дананг",
				zones: ["Хойан"]
			},
			{
				city: "Хошимин",
				zones: []
			}
		]
	},
	{
		country: "Турция",
		cc: "TR",
		cities: [
			{
				city: "Стамбул",
				zones: [
					"Султанахмет",
					"Таксим",
					"Бешикташ"
				]
			},
			{
				city: "Анталья",
				zones: [
					"Кемер",
					"Белек",
					"Сиде",
					"Аланья",
					"Лара"
				]
			},
			{
				city: "Бодрум",
				zones: []
			},
			{
				city: "Мармарис",
				zones: []
			}
		]
	},
	{
		country: "ОАЭ",
		cc: "AE",
		cities: [
			{
				city: "Дубай",
				zones: [
					"Марина",
					"Джумейра",
					"Дейра",
					"Даунтаун",
					"Пальма",
					"JBR"
				]
			},
			{
				city: "Абу-Даби",
				zones: ["Яс", "Саадият"]
			},
			{
				city: "Шарджа",
				zones: []
			}
		]
	},
	{
		country: "Египет",
		cc: "EG",
		cities: [
			{
				city: "Хургада",
				zones: [
					"Сахль-Хашиш",
					"Эль-Гуна",
					"Макади"
				]
			},
			{
				city: "Шарм-эль-Шейх",
				zones: [
					"Наама-Бей",
					"Набк",
					"Шаркс-Бей"
				]
			},
			{
				city: "Каир",
				zones: []
			}
		]
	},
	{
		country: "Мальдивы",
		cc: "MV",
		cities: [{
			city: "Мале",
			zones: [
				"Атолл Ари",
				"Атолл Баа",
				"Северный Мале"
			]
		}]
	},
	{
		country: "Грузия",
		cc: "GE",
		cities: [
			{
				city: "Тбилиси",
				zones: [
					"Старый город",
					"Ваке",
					"Сабуртало"
				]
			},
			{
				city: "Батуми",
				zones: []
			},
			{
				city: "Кутаиси",
				zones: []
			}
		]
	},
	{
		country: "Армения",
		cc: "AM",
		cities: [{
			city: "Ереван",
			zones: ["Кентрон", "Каскад"]
		}, {
			city: "Дилижан",
			zones: []
		}]
	},
	{
		country: "Казахстан",
		cc: "KZ",
		cities: [
			{
				city: "Алматы",
				zones: []
			},
			{
				city: "Астана",
				zones: []
			},
			{
				city: "Шымкент",
				zones: []
			}
		]
	},
	{
		country: "Шри-Ланка",
		cc: "LK",
		cities: [
			{
				city: "Коломбо",
				zones: []
			},
			{
				city: "Галле",
				zones: ["Унаватуна"]
			},
			{
				city: "Канди",
				zones: []
			}
		]
	},
	{
		country: "Индия",
		cc: "IN",
		cities: [{
			city: "Гоа",
			zones: [
				"Северный Гоа",
				"Южный Гоа",
				"Кандолим",
				"Морджим"
			]
		}, {
			city: "Дели",
			zones: []
		}]
	},
	{
		country: "Китай",
		cc: "CN",
		cities: [
			{
				city: "Санья",
				zones: ["Ялонг Бэй", "Дадунхай"]
			},
			{
				city: "Пекин",
				zones: []
			},
			{
				city: "Шанхай",
				zones: []
			}
		]
	},
	{
		country: "Куба",
		cc: "CU",
		cities: [{
			city: "Гавана",
			zones: []
		}, {
			city: "Варадеро",
			zones: []
		}]
	},
	{
		country: "Россия",
		cc: "RU",
		cities: [
			{
				city: "Сочи",
				zones: [
					"Адлер",
					"Красная Поляна",
					"Роза Хутор"
				]
			},
			{
				city: "Санкт-Петербург",
				zones: []
			},
			{
				city: "Москва",
				zones: []
			},
			{
				city: "Калининград",
				zones: []
			},
			{
				city: "Казань",
				zones: []
			}
		]
	}
];
function resolveDestination(query) {
	const q = String(query || "").trim().toLowerCase();
	if (!q) return null;
	for (const d of DEST_BASE) {
		if (d.country.toLowerCase() === q) return {
			country: d.country,
			city: null
		};
		for (const c of d.cities) {
			if (c.city.toLowerCase() === q) return {
				country: d.country,
				city: c.city
			};
			if ((c.zones || []).some((z) => z.toLowerCase() === q)) return {
				country: d.country,
				city: c.city
			};
		}
	}
	for (const d of DEST_BASE) {
		if (d.country.toLowerCase().includes(q)) return {
			country: d.country,
			city: null
		};
		for (const c of d.cities) {
			if (c.city.toLowerCase().includes(q) || q.includes(c.city.toLowerCase())) return {
				country: d.country,
				city: c.city
			};
			if ((c.zones || []).some((z) => q.includes(z.toLowerCase()) || z.toLowerCase().includes(q))) return {
				country: d.country,
				city: c.city
			};
		}
	}
	return null;
}
const PACK_SUGGEST = [
	["Техника", [
		"Повербанк",
		"Зарядки и кабели",
		"Переходник для розеток",
		"Наушники",
		"Ноутбук"
	]],
	["Финансы", [
		"Обменять валюту",
		"Наличные $",
		"Предупредить банк о поездке"
	]],
	["Здоровье", [
		"Аптечка",
		"Личные лекарства",
		"Солнцезащитный крем",
		"Репеллент"
	]],
	["Разное", [
		"Офлайн-карты",
		"Копии документов",
		"Очки или линзы",
		"Зонт/дождевик",
		"Бутылка для воды"
	]]
];
const EXTRA_SERVICES = [
	{
		id: "insurance",
		title: "Страхование",
		sub: "медицина · рейс · багаж",
		from: 200,
		icon: "shield",
		color: "#7c5cff",
		refUrl: ""
	},
	{
		id: "lounge",
		title: "Бизнес-залы",
		sub: "комфорт в ожидании рейса",
		from: 1500,
		icon: "armchair",
		color: "#48dcdc",
		refUrl: ""
	},
	{
		id: "esim",
		title: "eSIM",
		sub: "интернет в любой стране",
		from: 99,
		icon: "sim",
		color: "#f59640",
		refUrl: ""
	},
	{
		id: "transfer",
		title: "Трансфер",
		sub: "из аэропорта до отеля",
		from: 700,
		icon: "car",
		color: "#39d98a",
		refUrl: ""
	}
];
function ServiceGrid({ setToast }) {
	const go = (s) => {
		trackGoal("service_partner_click", {
			service: s.id,
			partner: s.id,
			country: ""
		});
		if (isReferralUrl(s.refUrl)) {
			try {
				window.open(s.refUrl, "_blank");
			} catch (e) {}
			setToast(`Открываем: ${s.title}…`);
		} else setToast("Реферальная ссылка партнёра ещё не настроена");
	};
	const byId = (id) => EXTRA_SERVICES.find((s) => s.id === id);
	const small = [byId("insurance"), byId("esim")].filter(Boolean);
	const lounge = byId("lounge");
	return <>
    <div style={{
		display: "grid",
		gridTemplateColumns: "repeat(2,minmax(0,1fr))",
		gap: 10
	}}>
      {small.map((s) => <div key={s.id} onClick={() => go(s)} className="press" style={{
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 16,
		padding: 12,
		cursor: "pointer",
		display: "flex",
		flexDirection: "column",
		minHeight: 118
	}}>
          <div style={{
		width: 38,
		height: 38,
		borderRadius: 12,
		background: s.color + "22",
		border: `1px solid ${s.color}55`,
		display: "grid",
		placeItems: "center"
	}}><Icon d={I[s.icon]} size={19} color={s.color} /></div>
          <div style={{
		fontSize: 13.5,
		fontWeight: 700,
		color: T.text,
		marginTop: 8,
		fontFamily: "Sora,sans-serif"
	}}>{s.title}</div>
          <div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 2,
		flex: 1,
		lineHeight: 1.3
	}}>{s.sub}</div>
          <div style={{
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: 8
	}}>
            <span style={{
		fontSize: 12,
		fontWeight: 800,
		color: s.color,
		background: s.color + "1a",
		border: `1px solid ${s.color}44`,
		borderRadius: 999,
		padding: "4px 9px"
	}}>от {s.from} ₽</span>
            <div style={{
		width: 26,
		height: 26,
		borderRadius: 999,
		background: "rgba(255,255,255,.06)",
		border: `1px solid ${T.line}`,
		display: "grid",
		placeItems: "center"
	}}><Icon d={I.arrow} size={12} color={T.sub} /></div>
          </div>
        </div>)}
    </div>
    {lounge && <div onClick={() => go(lounge)} className="press" style={{
		marginTop: 10,
		display: "flex",
		alignItems: "center",
		gap: 12,
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 16,
		padding: "13px 14px",
		cursor: "pointer"
	}}>
      <div style={{
		width: 42,
		height: 42,
		borderRadius: 13,
		background: lounge.color + "22",
		border: `1px solid ${lounge.color}55`,
		display: "grid",
		placeItems: "center",
		flexShrink: 0
	}}><Icon d={I[lounge.icon]} size={20} color={lounge.color} /></div>
      <div style={{ flex: 1 }}><div style={{
		fontSize: 14,
		fontWeight: 700,
		color: T.text,
		fontFamily: "Sora,sans-serif"
	}}>{lounge.title}</div><div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 2
	}}>{lounge.sub}</div></div>
      <span style={{
		fontSize: 12,
		fontWeight: 800,
		color: lounge.color,
		background: lounge.color + "1a",
		border: `1px solid ${lounge.color}44`,
		borderRadius: 999,
		padding: "4px 9px",
		flexShrink: 0
	}}>от {lounge.from} ₽</span>
      <div style={{
		width: 26,
		height: 26,
		borderRadius: 999,
		background: "rgba(255,255,255,.06)",
		border: `1px solid ${T.line}`,
		display: "grid",
		placeItems: "center",
		flexShrink: 0
	}}><Icon d={I.arrow} size={12} color={T.sub} /></div>
    </div>}
    <div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 8,
		textAlign: "center"
	}}>Услуги оказывают партнёры — переход по кнопке</div>
  </>;
}
const schemaKey = key => ({jvisa:"jp_form",tz_evisa:"tz_visa"}[key] || key);
const templateDocs = [
 ...Object.entries(DOC_CONFIGS).map(([id,c])=>({id,name:c.title,country:c.country,kw:DOC_KW[id]||""})),
 ...Object.values(REQUEST_DOCS)
];
function DownloadTemplates({id}) {
 const key=schemaKey(id);
 if(!Object.hasOwn(DOC_CONFIGS,key) && !REQUEST_DOCS[key]?.template)return null;
 return <div className="doc-files">
  <span>{REQUEST_DOCS[key]?"Скачать образец":"Скачать пустой лист для подготовки"}</span>
  {["pdf","docx"].map(ext=><a key={ext} href={"/forms/"+key+"."+ext} download target="_blank" rel="noopener noreferrer" onClick={()=>trackGoal("document_template_click",{format:ext})}>{ext==="pdf"?"PDF ↓":"Word ↓"}</a>)}
 </div>;
}
function docTripContext(t,d){
 if(!t)return null;
 const stop=itinerary(t).find(p=>d?.pointId ? p.id===d.pointId : p.kind==="main");
 return {...t,country:stop?.country||d?.country||t.country,df:d?.entry||stop?.from||t.df,dt:stop?.to||(d?.pointId||d?.entry&&airPlan(t).points.some(p=>p.from>d.entry&&p.country!==t.country)?"":t.dt)};
}
function Docs({ pending=false,trips=[], onOpenTrip, onCreateTrip, onAddDocToTrip, preOpenDoc, onPreDone, setToast, initialTrip }) {
 const [mode,setMode]=useState("home"), [country,setCountry]=useState(null);
 useModalBack(()=>setMode(mode==="kit"?"pick":"home"),40,mode==="kit"||mode==="pick");
 const [adults,setAdults]=useState(1),[kidsAges,setKidsAges]=useState([]),kids=kidsAges.length>0;
 const [df,setDf]=useState(""),[kitSel,setKitSel]=useState([]);
 const [q,setQ]=useState(""), [doc,setDoc]=useState(null), [addOpen,setAddOpen]=useState(false);
 const [wiz,setWiz]=useState(null),[resumeId,setResumeId]=useState(null),[,forceRefresh]=useState(0);
 const [tripId,chooseTrip]=useState(initialTrip?.id||""),[library,setLibrary]=useState(false);
 const [showHistory,setHistory]=useState(false);
 const [citizen,setCitizen]=useState("");
 const root=useRef(null);
 useEffect(()=>{root.current?.parentElement?.scrollTo?.(0,0);},[mode]);
 const {live,upcoming,drafts}=tripLists(trips.filter(t=>!t.deletedAt&&!t.archivedAt&&t.status!=="archived"&&!t.archived));
 const available=[...live,...upcoming,...drafts].map(row=>row.t);
 const linkedTrip=available.find(t=>String(t.id)===String(tripId));
 const countries=visaCountries().filter(c=>c!=="Европа (Шенген)").sort((a,b)=>a.localeCompare(b,"ru"));
 const cCfg=country?countryCfg(country):null;
 const mine=pending?[]:[...store.get("mydocs",[])].sort((a,b)=>b.updatedAt-a.updatedAt);
 const byId=id=>templateDocs.find(x=>x.id===schemaKey(id))||ALL_DOCS.find(x=>x.id===id);
 const openItem=(item,t=null,record=null)=>{
  if(pending)return setToast("Оформление будет доступно после подключения");
  const id=item.sourceId||item.id, key=item.recordKey||item.id;
  if(!docConfig(id)&&!REQUEST_DOCS[id]){setDoc({...item,_fromTrip:!!t,entry:item.entry||t?.df});return;}
  const last=record||localDocRecord(t?.id,key);
  const ctx=docTripContext(t,item)||(mode==="kit"&&df?{df,country}:null);
  trackGoal("document_form_open",{resume:!!last,trip:!!t});
  setResumeId(last?.id||null);
  setWiz({...item,id,recordKey:key,country:ctx?.country||item.country,context:ctx});
  setDoc(null);
 };
 useEffect(()=>{
  if(!preOpenDoc)return;
  if(preOpenDoc.resumeId){
   const record=mine.find(d=>d.id===preOpenDoc.resumeId);
   if(record)resume(record);
   onPreDone?.();
   return;
  }
  const item=(initialTrip&&tripDocs(initialTrip).find(d=>d.id===preOpenDoc))||byId(preOpenDoc);
  if(item)openItem({...item,_fromTrip:true},initialTrip);
  onPreDone?.();
 },[preOpenDoc]);
 const resume=d=>{
  const t=trips.find(x=>x.id===d.tripId);
  const item=(t&&tripDocs(t).find(x=>x.id===d.docKey))||byId(d.schemaId||d.docKey)||{id:d.docKey};
  openItem({...item,name:d.name,country:d.country,recordKey:d.docKey},t,d);
 };
 
 const kitIds=[...new Set([...kitSel,...(cCfg?.items||[]).filter(it=>docConfig(it.id)||REQUEST_DOCS[it.id]).map(it=>it.id)])];
 const matching=available.filter(t=>t.country===(doc?doc.country:country));
 const query=q.trim().toLowerCase();
 const catalog=[...templateDocs,...ALL_DOCS.filter(d=>!byTemplate(d.id))];
 function byTemplate(id){return templateDocs.some(x=>x.id===schemaKey(id));}
 const filtered=(query?catalog:templateDocs).filter(x=>[x.name,x.id,x.kw,x.country,DOC_KW[x.id]].join(" ").toLowerCase().includes(query));
 const tripItems=linkedTrip?tripDocs(linkedTrip):[];
 const selectedDocs=tripItems.filter(d=>d.required!==false||docConfig(d.sourceId||d.id)||REQUEST_DOCS[d.sourceId||d.id]);
 const libraryRow=d=>{
  const matched=tripItems.filter(td=>schemaKey(td.sourceId||td.id)===schemaKey(d.id));
  if(matched.length===1)return row(matched[0],linkedTrip);
  return row(d);
 };
 const row=(d,t=null)=>{
  const id=d.sourceId||d.id, record=localDocRecord(t?.id,d.id);
  const time=t&&(d.entry||t.df)&&(d.E<9999||d.P>0)?docStatus(d,d.entry||t.df).label:"";
  const type=REQUEST_DOCS[id]?.template?"Образец · PDF и Word":docConfig(id)?"Анкета · PDF и Word":"Инструкция";
  return <button type="button" className="doc-row" key={d.id} onClick={()=>openItem(d,t)}>
   <span>{d.name}<small>{[d.country||t?.country,record?(record.status==="ready"?"Открыть результат":"Продолжить"):type,!record&&time].filter(Boolean).join(" · ")}</small></span>
   <Icon d={I.chevR} color="#9cddee" size={17}/>
  </button>;
 };
const createTripFromKit = (c) => {
		const cc = c || country;
		if (!cc) return;
		const dep = df ? new Date(df) : null;
		onCreateTrip({
			id: "t" + Date.now(),
			title: `${cc}${dep ? " · " + MONTHS_S[dep.getMonth()] : ""}`,
			dcName: cc,
			dc: "",
			country: cc,
			oc: "",
			ocName: "",
			df: df || "",
			dt: "",
			adults,
			children: kidsAges,
			route: null,
			checks: {
				tickets: false,
				lodgeMain: false,
				lodgeStop: false,
				docs: {},
				services: {}
			},
			servicesAdded: [],
			docsExtra: doc ? [doc.id] : kitIds,
			custom: [],
			lodgingOff: false,
			blocksOn: {
				tickets: false,
				lodging: false,
				docs: true
			},
			createdAt: Date.now()
		});
		setAddOpen(false);
	};
	 return <div className="docs-shell" ref={root}>
  {mode==="home" && <>
   <header><h1>Документы<br/><span>для поездки</span></h1><span className="kit-art kit-pass" aria-hidden="true"/></header>
   {available.length>0 && <section className="doc-trip">
    <label htmlFor="docs-trip">Мои поездки</label>
    <select id="docs-trip" value={linkedTrip?.id||""} onChange={e=>chooseTrip(e.target.value)}>
     <option value="">Выберите поездку</option>
     {available.map(t=><option value={t.id} key={t.id}>{t.title||t.country}{t.df?" · "+ddmm(t.df):" · черновик"}</option>)}
    </select>
    {linkedTrip && <>
     <p>Проверьте даты въезда и выезда из маршрута. Черновики хранятся на этом устройстве.</p>
     <div className="doc-list">{selectedDocs.map(d=>row(d,linkedTrip))}</div>
     <button className="doc-cta" onClick={()=>onOpenTrip(linkedTrip.id,"docs")}>К отметкам в поездке →</button>
    </>}
   </section>}
   <button className="doc-start" onClick={()=>{setMode("pick");setCountry(null);setKitSel([]);setDf("");setKidsAges([]);setAdults(1);}}>
    <span className="kit-art kit-check" aria-hidden="true"/><span>Подобрать документы<small>По стране и дате въезда</small></span><Icon d={I.chevR} color="currentColor" size={18}/>
   </button>
   {mine.length>0 && <><h2>Мои документы</h2>
    <div className="doc-list">{mine.slice(0,showHistory?mine.length:3).map(d=><button className="doc-row" key={d.id} onClick={()=>resume(d)}>
     <span>{d.name}<small>{[trips.find(t=>t.id===d.tripId)?.title||d.country,d.status==="ready"?(d.kind==="request"?"Получен":"Ответы подготовлены"):"Продолжить заполнение"].filter(Boolean).join(" · ")}</small></span>
     <Icon d={I.chevR} color="#9cddee" size={17}/>
    </button>)}</div>
    {mine.length>3 && <button className="doc-more" onClick={()=>setHistory(!showHistory)}>{showHistory?"Свернуть":"Все документы · "+mine.length}</button>}</>}
   <h2>Анкеты и шаблоны</h2>
   <input type="search" aria-label="Найти документ" placeholder="Страна, TDAC, справка…" value={q} onChange={e=>setQ(e.target.value)}/>
   <div className="doc-list">{(query||library?filtered:["tdac","jp_form","work_ref","sponsor"].map(byId)).map(libraryRow)}</div>
   {query&&!filtered.length&&<p>Совпадений нет. Попробуйте название страны или часть названия документа.</p>}
   {!query&&<button className="doc-more" onClick={()=>setLibrary(!library)}>{library?"Свернуть":"Все анкеты и шаблоны"}</button>}
   <p>Бланки для подготовки и инструкции не подтверждают подачу. Требования зависят от паспорта и маршрута.</p>
  </>}
  {mode==="pick" && <>
   {!telegramBack()&&<button className="doc-more" onClick={()=>setMode("home")}>‹ Документы</button>}
   <h2>Подобрать документы</h2>
   <div className="doc-trip">
    <label>Паспорт для поездки<select value={citizen} onChange={e=>setCitizen(e.target.value)}>
     <option value="">Выберите паспорт</option><option value="RU">Россия</option><option value="other">Другая страна</option>
    </select></label>
    <label>Куда едете<select value={country||""} onChange={e=>{setCountry(e.target.value);setKitSel([]);}}>
     <option value="">Выберите страну</option>{countries.map(c=><option key={c}>{c}</option>)}
    </select></label>
    {citizen==="other"?<>
     <p>Правила въезда в справочнике рассчитаны на российский паспорт. Для другого паспорта доступны шаблоны и инструкции. Уточните требования в консульстве.</p>
     <button className="doc-cta" disabled={!country} onClick={()=>{setQ(country);setMode("home")}}>Документы по стране</button>
    </>:<>
     <label>Дата въезда · необязательно<input aria-label="Дата въезда" type="date" min={localDay()} value={df} onChange={e=>setDf(e.target.value)}/></label>
     <label>Взрослые<select value={adults} onChange={e=>setAdults(Number(e.target.value))}>{Array.from({length:9},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
     <div className="doc-family">
       <div><span>Дети{kids?" · "+kidsAges.length:""}</span><button type="button" onClick={()=>setKidsAges(a=>[...a,null])}>＋ Добавить ребёнка</button></div>
       {kidsAges.map((age,i)=><div key={i}>
        <label>Ребёнок {i+1}<select aria-label={"Возраст ребёнка "+(i+1)} value={age??""} onChange={e=>setKidsAges(list=>list.map((v,k)=>k===i?Number(e.target.value):v))}>
          <option value="" disabled>Укажите возраст</option>
          {Array.from({length:18},(_,a)=><option value={a} key={a}>{a?a+" "+plural(a,"год","года","лет"):"До года"}</option>)}
         </select></label>
        <button type="button" aria-label={"Убрать ребёнка "+(i+1)} onClick={()=>setKidsAges(xs=>xs.filter((_,k)=>k!==i))}>×</button>
       </div>)}
     </div>
     <button className="doc-cta" disabled={!country||!citizen||kidsAges.includes(null)||!!(df&&df<localDay())} onClick={()=>{setKitSel(kids?["kid_birth"]:[]);setMode("kit")}}>Показать комплект</button>
    </>}
   </div>
  </>}
  <div>
      {mode === "kit" && country && <>
        <div style={{
		display: "flex",
		alignItems: "center",
		gap: 10,
		marginBottom: 4
	}}>
          {!telegramBack()&&<button aria-label="Назад" onClick={() => setMode("pick")}><Icon d={I.back} size={20} color={T.text} /></button>}
          <div style={{ flex: 1 }}><div style={{
		fontFamily: "Sora,sans-serif",
		fontWeight: 800,
		fontSize: 18,
		color: T.text
	}}>{country}</div><div style={{
		fontSize: 12,
		color: T.subd
	}}>Российский паспорт{df?" · "+ddmm(df):""}</div></div>
        </div>
        {}
        {(() => {
		const sl = SUPPORT_LABEL[cCfg.supportLevel] || SUPPORT_LABEL.information_only;
		const noVisa = cCfg.entryMode === "none";
		return <>
            <div style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			margin: "12px 0 10px"
		}}>
              <span style={{
			fontSize: 12,
			fontWeight: 800,
			color: noVisa ? T.green : T.violet,
			background: (noVisa ? T.green : T.violet) + "1e",
			border: `1px solid ${noVisa ? T.green : T.violet}55`,
			borderRadius: 999,
			padding: "4px 10px"
		}}>{(ENTRY_MODE_LABEL[cCfg.entryMode] || "").toUpperCase()}</span>
              <span style={{
			fontSize: 12,
			fontWeight: 800,
			color: sl.col,
			background: sl.col + "1a",
			border: `1px solid ${sl.col}44`,
			borderRadius: 999,
			padding: "3px 8px",
			marginLeft: "auto"
		}}>{sl.txt}</span>
            </div>
            {cCfg.note && <div style={{
			fontSize: 12,
			color: T.subd,
			marginBottom: 10,
			lineHeight: 1.45
		}}>💡 {cCfg.note}</div>}
            <div style={{fontSize:16,fontWeight:750,marginBottom:10}}>{noVisa ? "Что нужно перед поездкой" : "Что нужно оформить"}</div>
            <div style={{
			display: "flex",
			flexDirection: "column",
			gap: 9,
			marginBottom: 18
		}}>
              {(cCfg.items || []).map((it) => {
			const d = ITEM_DESC[it.id] || {};
			const mine = localDocRecord(null,it.id);
			const st = mine ? mine.status === "ready" ? "ready" : "draft" : "todo";
			const meta = st === "ready" ? {
				txt: mine.kind==="request"?"Получен":"Ответы готовы",
				col: T.green
			} : st === "draft" ? {
				txt: "Заполняется",
				col: "#e0a53a"
			} : {
				txt: it.kind === "request" ? "Запросить" : it.kind === "form" || docConfig(it.id, it.name, country) ? "Заполнить" : it.kind === "external" ? "На сайте" : "Проверить",
				col: T.violet
			};
			const timing=(DOC_MATRIX[country]||[]).find(x=>schemaKey(x.id)===schemaKey(it.id));
			const dd = {...it,...timing,...byId(it.id),id:it.id,country};
			return <div key={it.id} onClick={()=>openItem({...dd,country})} className="press" style={{
				background: T.card,
				border: `1px solid ${st === "ready" ? T.green + "44" : T.line}`,
				borderRadius: 14,
				padding: 13,
				cursor: "pointer"
			}}>
                  <div style={{
				display: "flex",
				alignItems: "flex-start",
				gap: 10
			}}>
                    <div style={{
				flex: 1,
				minWidth: 0
			}}>
                      <div style={{
				fontSize: 13.5,
				fontWeight: 700,
				color: T.text,
				lineHeight: 1.3
			}}>{d.what || it.name}</div>{df && timing && <TimeBadge st={docStatus(timing,df)}/>}
                      {d.why && <div style={{
				fontSize: 12,
				color: T.subd,
				lineHeight: 1.45,
				marginTop: 4
			}}>{d.why}</div>}
                    </div>
                    <span style={{
				flexShrink: 0,
				fontSize: 12,
				fontWeight: 800,
				color: meta.col,
				background: meta.col + "1a",
				border: `1px solid ${meta.col}44`,
				borderRadius: 999,
				padding: "3px 8px"
			}}>{meta.txt}</span>
                  </div>
                  {(d.cost || d.days) && <div style={{
				display: "flex",
				flexWrap: "wrap",
				gap: 6,
				marginTop: 9
			}}>
                    {d.cost && <span style={{
				fontSize: 12,
				color: T.sub,
				background: T.card2,
				border: `1px solid ${T.line}`,
				borderRadius: 8,
				padding: "4px 8px"
			}}>💳 {d.cost}</span>}
                    {d.days && <span style={{
				fontSize: 12,
				color: T.sub,
				background: T.card2,
				border: `1px solid ${T.line}`,
				borderRadius: 8,
				padding: "4px 8px"
			}}>⏱ {d.days}</span>}
                  </div>}
                </div>;
		})}
            </div>
            {cCfg.supportLevel === "information_only" && <div style={{
			fontSize: 12,
			color: "#e0a53a",
			marginBottom: 14,
			lineHeight: 1.45
		}}>Для этой страны доступна только справка — заполнение форм в приложении не поддерживается.</div>}
          </>;
	})()}
        <div style={{
		fontFamily: "Sora,sans-serif",
		fontWeight: 800,
		fontSize: 15,
		color: T.text,
		marginBottom: 10
	}}>Правила въезда</div>
        {(() => {
		const vi = visaInfoFor(country);
		if (!vi || typeof vi.status!=="string") return <p>Сведения о въезде нужно уточнить в консульстве.</p>;
		const col = vi.status === "Виза обязательна" ? "#e0a53a" : vi.status.indexOf("Безвиз") === 0 ? T.green : T.cyan;
		return <div style={{
			background: T.card,
			border: `1px solid ${col}44`,
			borderRadius: 16,
			padding: 14,
			marginBottom: 14
		}}>
            <div style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			marginBottom: 8
		}}>
              <span style={{
			fontSize: 12,
			fontWeight: 800,
			letterSpacing: .3,
			color: col,
			background: col + "1e",
			border: `1px solid ${col}55`,
			borderRadius: 999,
			padding: "3px 10px"
		}}>{vi.status.toUpperCase()}</span>
              {vi.days ? <span style={{
			fontSize: 12,
			color: T.subd
		}}>до {vi.days} {plural(vi.days, "дня", "дней", "дней")}</span> : null}
              {vi.visaType ? <span style={{
			fontSize: 12,
			color: T.subd,
			marginLeft: "auto"
		}}>{vi.visaType}</span> : null}
            </div>
            <div style={{
			fontSize: 12.5,
			color: T.sub,
			lineHeight: 1.5,
			marginBottom: 10
		}}>{vi.summary}</div>
            {(vi.processing || vi.center) && <div style={{
			display: "flex",
			flexWrap: "wrap",
			gap: 6,
			marginBottom: 10
		}}>
              {vi.processing && <span style={{
			fontSize: 12,
			color: T.sub,
			background: T.card2,
			border: `1px solid ${T.line}`,
			borderRadius: 8,
			padding: "5px 9px"
		}}>⏱ {vi.processing}</span>}
              {vi.center && <span style={{
			fontSize: 12,
			color: T.sub,
			background: T.card2,
			border: `1px solid ${T.line}`,
			borderRadius: 8,
			padding: "5px 9px"
		}}>📍 {vi.center}</span>}
            </div>}
            {vi.schengen && <div style={{
			background: T.card2,
			border: `1px solid ${T.line}`,
			borderRadius: 12,
			padding: 11,
			marginBottom: 10
		}}>
              <div style={{
			fontSize: 12,
			fontWeight: 800,
			color: T.violet,
			marginBottom: 6
		}}>ОБЩИЕ ПРАВИЛА ШЕНГЕНА</div>
              {[
			SCHENGEN_RULES.single,
			SCHENGEN_RULES.first,
			SCHENGEN_RULES.rule,
			SCHENGEN_RULES.when,
			"Сбор: " + SCHENGEN_RULES.fee
		].map((r, i) => <div key={i} style={{
			display: "flex",
			gap: 7,
			alignItems: "flex-start",
			marginBottom: 5
		}}>
                <span style={{
			width: 4,
			height: 4,
			borderRadius: 999,
			background: T.violet,
			marginTop: 6,
			flexShrink: 0
		}} />
                <span style={{
			fontSize: 12,
			color: T.subd,
			lineHeight: 1.4
		}}>{r}</span></div>)}
            </div>}
            {vi.warn && <div style={{
			display: "flex",
			gap: 7,
			alignItems: "flex-start",
			background: "#e0a53a14",
			border: "1px solid #e0a53a44",
			borderRadius: 10,
			padding: "9px 11px",
			marginBottom: 8
		}}>
              <span style={{ fontSize: 12 }}>⚠️</span><span style={{
			fontSize: 12,
			color: T.sub,
			lineHeight: 1.45
		}}>{vi.warn}</span></div>}
            {vi.tip && <div style={{
			display: "flex",
			gap: 7,
			alignItems: "flex-start",
			marginBottom: 8
		}}>
              <span style={{ fontSize: 12 }}>💡</span><span style={{
			fontSize: 12,
			color: T.subd,
			lineHeight: 1.45
		}}>{vi.tip}</span></div>}
            {(vi.must && vi.must.length ? vi.must : vi.schengen ? SCHENGEN_RULES.docs : []).length > 0 && <div style={{ marginTop: 4 }}>
              {(vi.must && vi.must.length ? vi.must : vi.schengen ? SCHENGEN_RULES.docs : []).map((m, i) => <div key={i} style={{
			display: "flex",
			gap: 8,
			alignItems: "flex-start",
			marginBottom: 5
		}}>
                <span style={{
			width: 4,
			height: 4,
			borderRadius: 999,
			background: T.subd,
			marginTop: 6,
			flexShrink: 0
		}} />
                <span style={{
			fontSize: 12,
			color: T.subd,
			lineHeight: 1.4
		}}>{m}</span></div>)}
            </div>}
            {(vi.money || (vi.schengen ? SCHENGEN_RULES.money : null)) && <div style={{
			fontSize: 12,
			color: T.subd,
			lineHeight: 1.45,
			marginTop: 8
		}}>💳 {vi.money || SCHENGEN_RULES.money}</div>}
            <div style={{
			display: "flex",
			flexWrap: "wrap",
			gap: 7,
			marginTop: 10
		}}>
              {(vi.src || []).map((s, i) => <span key={i} onClick={() => {
			try {
				window.open(s.url, "_blank");
			} catch (e) {}
		}} className="press" style={{
			fontSize: 12,
			color: T.violet,
			fontWeight: 700,
			border: `1px solid ${T.violet}44`,
			background: T.violet + "12",
			borderRadius: 999,
			padding: "5px 11px",
			cursor: "pointer"
		}}>{s.label} →</span>)}
            </div>
            <div style={{
			fontSize: 12,
			color: checkIsStale(vi.checked) ? T.gold : T.subd,
			marginTop: 9
		}}>{checkIsStale(vi.checked) ? "Проверка старше 30 дней" : `Сведения от ${vi.checked}`} · актуальность перед поездкой проверьте в официальном источнике</div>
          </div>;
	})()}
        {kids && <>
          <div style={{
		fontSize: 12.5,
		fontWeight: 800,
		color: T.subd,
		margin: "14px 0 2px",
		fontFamily: "Sora,sans-serif"
	}}>По ситуации <span style={{ fontWeight: 400 }}>— добавьте нужное</span></div>
          {KID_DOCS.filter((x) => x.id !== "kid_birth").map((dd) => {
		const sel = kitSel.includes(dd.id);
		return <div key={dd.id} style={{
			display: "flex",
			alignItems: "center",
			gap: 10,
			padding: "11px 0",
			borderTop: `1px solid ${T.line}`
		}}>
              <div onClick={() => setDoc(dd)} className="press" style={{
			display: "flex",
			alignItems: "center",
			gap: 10,
			flex: 1,
			minWidth: 0,
			cursor: "pointer"
		}}>
                <div style={{
			width: 32,
			height: 32,
			borderRadius: 10,
			background: T.violet + "1a",
			display: "grid",
			placeItems: "center",
			flexShrink: 0
		}}><Icon d={I.doc} size={15} color={sel ? T.violet : T.subd} /></div>
                <div style={{
			fontSize: 13,
			fontWeight: 600,
			color: sel ? T.text : T.subd,
			lineHeight: 1.25
		}}>{dd.name}</div>
              </div>
              <span onClick={() => setKitSel(sel ? kitSel.filter((x) => x !== dd.id) : [...kitSel, dd.id])} className="press" style={{
			flexShrink: 0,
			fontSize: 12,
			fontWeight: 700,
			color: sel ? T.green : T.violet,
			border: `1px solid ${sel ? T.green : T.violet}55`,
			background: (sel ? T.green : T.violet) + "14",
			borderRadius: 999,
			padding: "4px 10px",
			cursor: "pointer"
		}}>{sel ? "✓ В комплекте" : "＋ Добавить"}</span>
            </div>;
	})}
        </>}
        <div onClick={() => pending?setToast("Дождитесь подключения к поездкам"):setAddOpen(true)} className="press" style={{
		marginTop: 14,
		textAlign: "center",
		background: GRAD.cta,
		borderRadius: 14,
		padding: 13,
		color: "#fff",
		fontSize: 14,
		fontWeight: 800,
		cursor: "pointer"
	}}>Добавить комплект в путешествие</div>
        <div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 8,
		textAlign: "center"
	}}>Сроки ориентировочные — проверяйте официальные источники</div>
      </>}
    </div>
    {wiz && <DocWizard doc={wiz} fullScreen tripContext={wiz.context} savedId={resumeId} onSaved={() => forceRefresh((n) => n + 1)} onClose={() => {
		setWiz(null);
		setResumeId(null);
		forceRefresh((n) => n + 1);
	}} setToast={setToast} />}
    {}
    {doc && (() => {
		const info = docInfoFor(doc);
		const guide=ITEM_DESC[doc.sourceId||doc.id]||{};
		const links=(info.links||[]).filter(l=>l.url);
		return <Overlay journey onClose={() => setDoc(null)}>
        <SheetHead title={doc.name} onClose={() => setDoc(null)} />
        {!info.desc && <p>{guide.why||guide.what||"Сверьте требования для вашего паспорта и маршрута на сайте консульства."}</p>}
        <div style={{
			display: "flex",
			gap: 6,
			flexWrap: "wrap",
			marginBottom: 10
		}}>
          <Badge label={DOC_TYPE_LABEL[info.type] || "документ"} color={T.cyan} />
          <Badge label={doc.country} color={T.subd} />
          {(doc.entry || (mode==="kit"&&df)) && <TimeBadge st={docStatus(doc, doc.entry||df)} />}
        </div>
        {info.desc && <div style={{
			fontSize: 13,
			color: T.text,
			lineHeight: 1.45,
			marginBottom: 12
		}}>{info.desc}</div>}
        {(doc.E < 9999 || doc.P > 0) && <div style={{
			fontSize: 12,
			color: T.subd,
			marginBottom: 12
		}}>Когда заниматься: {doc.E < 9999 ? `не раньше чем за ${doc.E} дн. до вылета` : "в любое время"}{doc.P > 0 ? ` · оформляется ~${doc.P} дн.` : ""}</div>}
        {(info.req || []).length > 0 && <>
          <div style={{
			fontSize: 12.5,
			fontWeight: 800,
			color: T.text,
			marginBottom: 6,
			fontFamily: "Sora,sans-serif"
		}}>Что потребуется</div>
          {(info.req || []).map((rq) => <div key={rq} style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			padding: "5px 0"
		}}><span style={{
			width: 5,
			height: 5,
			borderRadius: 999,
			background: T.violet
		}} /><span style={{
			fontSize: 12.5,
			color: T.sub
		}}>{rq}</span></div>)}
        </>}
        {links.length > 0 && <>
          <div style={{
			fontSize: 12.5,
			fontWeight: 800,
			color: T.text,
			margin: "14px 0 6px",
			fontFamily: "Sora,sans-serif"
		}}>Официальные ссылки</div>
          {links.map((l) => <div key={l.label} onClick={() => {
			try {
				window.open(l.url, "_blank");
			} catch (e) {}
		}} className="press" style={{
			display: "flex",
			alignItems: "center",
			gap: 8,
			padding: "9px 0",
			borderTop: `1px solid ${T.line}`,
			cursor: "pointer"
		}}><span style={{
			fontSize: 13,
			color: T.violet,
			fontWeight: 600,
			flex: 1
		}}>{l.label}</span><Icon d={I.chevR} size={14} color={T.subd} /></div>)}
        </>}
        {!doc._fromTrip && DOC_MATRIX[doc.country] && <div onClick={() => pending?setToast("Дождитесь подключения к поездкам"):setAddOpen(true)} className="press" style={{
			marginTop: 12,
			textAlign: "center",
			background: T.violet + "1a",
			border: `1px solid ${T.violet}55`,
			borderRadius: 12,
			padding: 11,
			color: T.violet,
			fontSize: 13,
			fontWeight: 700,
			cursor: "pointer"
		}}>Добавить в путешествие</div>}
      </Overlay>;
	})()}
    {}
    {addOpen && <Overlay journey onClose={() => setAddOpen(false)}>
      <SheetHead title="В какое путешествие?" onClose={() => setAddOpen(false)} />
      {matching.map((t) => <div key={t.id} onClick={() => {
		const ids = doc ? [doc.id] : kitIds;
		setAddOpen(false);
		setDoc(null);
		onAddDocToTrip(t.id, ids);
	}} className="press" style={{
		display: "flex",
		alignItems: "center",
		gap: 10,
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 14,
		padding: 12,
		marginBottom: 8,
		cursor: "pointer"
	}}>
        <div style={{
		width: 38,
		height: 38,
		borderRadius: 10,
		background: gradFor(t.dc),
		display: "grid",
		placeItems: "center",
		fontSize: 16
	}}>✈️</div>
        <div style={{ flex: 1 }}><div style={{
		fontSize: 13.5,
		fontWeight: 700,
		color: T.text
	}}>{t.title}</div><div style={{
		fontSize: 12,
		color: T.subd
	}}>документы уже внутри — отметьте готовые</div></div>
        <Icon d={I.chevR} size={15} color={T.subd} />
      </div>)}
      {(doc ? DOC_MATRIX[doc.country] : country) && <div onClick={() => {
		createTripFromKit(doc ? doc.country : country);
		setDoc(null);
	}} className="press" style={{
		textAlign: "center",
		background: GRAD.cta,
		borderRadius: 14,
		padding: 13,
		color: "#fff",
		fontSize: 14,
		fontWeight: 800,
		cursor: "pointer"
	}}>＋ Создать новое путешествие</div>}
    </Overlay>}
  </div>;
}
const ddmm = (s) => {
	if (!s) return "";
	const p = String(s).split("-");
	return p.length === 3 ? `${p[2]}/${p[1]}` : s;
};
function Hotels({ setToast, preOpen, onPreDone, trip = null, onBack, onAddStay }) {
	const [bookingOpen,setBookingOpen]=useState(false);
	const today=localDay(), scoped=!!trip?.id, travelers=scoped ? activeTravelers(trip) : [];
	const [country,setCountry]=useState(trip?.country || ""), [city,setCity]=useState(trip?.dcName!==trip?.country ? trip?.dcName || "" : "");
	const [pFrom,setPFrom]=useState(trip?.df || ""), [pTo,setPTo]=useState(trip?.dt || "");
	const [searched,setSearched]=useState(false), [dateErr,setDateErr]=useState(""), [amount,setAmount]=useState("");
	const results=useRef(null);
	const [provider,pickProvider]=useState(preOpen&&Object.hasOwn(providers,preOpen)?preOpen:"");
	const reset=()=>{setSearched(false);pickProvider("");setDateErr("");};
	const names=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ru"));
	const countries=names([...DEST_BASE,...AIRPORTS,trip].map(d=>d?.country));
	const locations=names([city,...AIRPORTS.filter(a=>a.country===country).map(a=>a.city),
		...(DEST_BASE.find(d=>d.country===country)?.cities || []).map(c=>c.city),
		...({"Россия":["Красная Поляна"],"Китай":["Санья"],"Таиланд":["Паттайя"]}[country]||[])]);
	const matches=provider?providerOffers(provider,today):hotelOffers({country,city,from:pFrom,to:pTo,today,amount:Number(amount)});
	const [stay, setStay] = useState(() => ({
		name: "",
		startDate: scoped ? trip.df || "" : "",
		endDate: scoped ? trip.dt || "" : "",
		priceAmount: "",
		currency: trip && trip.baseCurrency || "EUR",
		pricingMode: "total"
	}));
	useEffect(()=>{if(preOpen) onPreDone?.();},[preOpen]);
	const changePromoDates = (from, to) => {
		if (from && to && to <= from) {
			setDateErr("Выезд должен быть позже заезда");
			return;
		}
		setDateErr("");
		setPFrom(from);
		setPTo(to);
		reset();
	};
	const copy = async (p) => {
		try {
			await navigator.clipboard.writeText(p.code);
			setToast("Промокод скопирован");
		} catch (e) {
			setToast("Не удалось скопировать");
		}
	};
	const search = () => {
		if(!country || !pFrom || !pTo || pFrom<today || pTo<=pFrom) {
			setDateErr(!country ? "Выберите страну" : "Выберите актуальные даты заезда и выезда");
			return;
		}
		setDateErr("");
		pickProvider("");setSearched(true);
		trackGoal("hotel_promo_search",{matched:matches.length,resolved:true});
		requestAnimationFrame(()=>results.current?.scrollIntoView({block:"start"}));
	};
	const addStay = () => {
		if (!stay.name.trim()) {
			setToast("Укажите отель или жильё");
			return;
		}
		if (stay.startDate && stay.endDate && stay.endDate <= stay.startDate) {
			setToast("Выезд должен быть позже заезда");
			return;
		}
		const item = {
			id: "s" + Date.now(),
			name: stay.name.trim(),
			done: true,
			status: "confirmed",
			startDate: stay.startDate || pFrom || "",
			endDate: stay.endDate || pTo || "",
			priceAmount: Number(stay.priceAmount) || null,
			currency: stay.currency || "EUR",
			pricingMode: stay.pricingMode || "total",
			splitTravelerIds: travelers.map((x) => x.id),
			payments: [],
			createdAt: new Date().toISOString()
		};
		onAddStay && onAddStay(item);
		setBookingOpen(false);
		setToast(scoped ? `Жильё добавлено в «${trip.title}»` : "Жильё сохранено");
	};
	const dInput = {
		width: "100%",
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		padding: "10px 11px",
		color: T.text,
		outline: "none",
		colorScheme: "dark"
	};
	const [hotelsOpen, setHotelsOpen] = useState(!!preOpen);
	const categories = [
		["Отели", atlasArt("hotel")],
		["Развлечения", journeyArt("activities")],
		["eSIM", null],
		["Бизнес-залы", atlasArt("seat")]
	];
	return <div className="tw-benefits">
		{scoped && <button className="benefits-back" onClick={onBack}><Icon d={I.back} size={16} color="currentColor"/>К поездке · {trip.title}</button>}
		<header>
			<h1>Скидки<br/><span>и промокоды</span></h1>
			<span aria-hidden="true" className="deal-icon deal-wallet"/>
		</header>
		<div className="benefits-grid" role="group" aria-label="Категории скидок">
			{categories.map(([name, art], i) => {
				const enabled = i === 0;
				return <button type="button" key={name} disabled={!enabled}
					aria-controls={enabled ? "hotel-deals" : undefined}
					aria-expanded={enabled ? hotelsOpen : undefined}
					onClick={enabled ? () => setHotelsOpen(value => !value) : undefined}>
					{enabled?<span className="kit-art kit-hotel" aria-hidden="true"/>:art ? <img alt="" src={art}/> : <span className="benefits-sim" aria-hidden="true"/>}
					<span>{name}<small>{enabled ? (hotelsOpen ? "Свернуть ↑" : "Открыть ↓") : "Скоро"}</small></span>
				</button>;
			})}
		</div>
		<section id="hotel-deals" hidden={!hotelsOpen}>
			<h2>Скидки на отели</h2>
			<form className="benefits-form" onSubmit={e=>{e.preventDefault(); search();}}>
				<select aria-label="Страна" value={country} onChange={e=>{setCountry(e.target.value);setCity("");reset();}}>
					<option value="">Выберите страну</option>
					{countries.map(name=><option key={name}>{name}</option>)}
				</select>
				{country && locations.length>0 && <select aria-label="Город" value={city} onChange={e=>{setCity(e.target.value);reset();}}>
					<option value="">Все города</option>
					{locations.map(name=><option key={name}>{name}</option>)}
				</select>}
				<DateRangeField journey from={pFrom} to={pTo} title="Даты проживания" placeholder="Заезд и выезд" minDate={today} onChange={changePromoDates} style={{minHeight:48,fontSize:15}}/>
				<AmountInput inputMode="numeric" aria-label="Стоимость проживания в рублях" placeholder="Сумма брони, ₽ · необязательно" value={amount} onChange={e=>setAmount(e.target.value.replace(/\D/g,"").slice(0,9))}/>
				{dateErr && <span role="alert">{dateErr}</span>}
				<button type="submit">Найти скидки</button>
			</form>
			<h3>Все акции по сервисам</h3>
			<div className="deal-partners">{Object.entries(providers).map(([id,name])=><button type="button" key={id} aria-pressed={provider===id} onClick={()=>{
				pickProvider(provider===id?"":id);
				if(provider!==id)trackGoal("hotel_provider_browse",{provider:id});
				if(provider!==id)requestAnimationFrame(()=>results.current?.scrollIntoView({block:"nearest"}));
			}}><ServiceLogo id={id} name={name}/>{name}</button>)}</div>
			<div ref={results} aria-live="polite">
				{(searched||provider) && <><h3>{provider?providers[provider]:(city||country)+" · "+ddmm(pFrom)+" — "+ddmm(pTo)}</h3>
					{provider && <p>Все направления и даты · из каталога TripWiseAI</p>}
					{!matches.some(o=>o.code) && <p>{provider?"Общедоступных кодов пока нет.":"Проверенных промокодов на эти даты пока нет."}</p>}
					{[true,false].map(direct=>{
						const list=matches.filter(o=>!!o.code===direct);
						return list.length>0 && <div key={String(direct)}>
							{!direct && <h3>С дополнительными условиями</h3>}
							{list.map(o=><article key={o.title} className="deal-result">
								<div><ServiceLogo id={o.id} name={providers[o.id]}/><span>{providers[o.id]}<strong>{o.title}</strong></span></div>
								{!!o.saving && <b>Возможная экономия ≈ {rub(o.saving)}</b>}
								<p>{o.terms}</p>
								{o.code && <button type="button" onClick={()=>copy(o)}>{o.code}<span>Скопировать</span></button>}
								<a href={o.url} target="_blank" rel="noopener noreferrer">Условия на сайте ↗</a>
							</article>)}
						</div>;
					})}
				</>}
			</div>
			{scoped && <button className="benefits-book" onClick={()=>{
				setStay(x=>({...x,startDate:pFrom || x.startDate,endDate:pTo || x.endDate}));
				setBookingOpen(true);
			}}>+ Добавить бронь в поездку</button>}
			</section>
    {bookingOpen && <Overlay journey onClose={() => setBookingOpen(false)}><SheetHead title="Добавить жильё" onClose={() => setBookingOpen(false)} /><input value={stay.name} onChange={(e) => setStay((x) => ({
		...x,
		name: e.target.value
	}))} placeholder="Отель / апартаменты" style={{
		...dInput,
		marginBottom: 8
	}} /><DateRangeField journey from={stay.startDate || ""} to={stay.endDate || ""} title="Период проживания" minDate={today} onChange={(a, b) => setStay((x) => ({
		...x,
		startDate: a,
		endDate: b
	}))} /><div style={{
		display: "grid",
		gridTemplateColumns: "1fr 90px",
		gap: 8,
		marginTop: 8
	}}><AmountInput inputMode="decimal" value={stay.priceAmount} onChange={(e) => setStay((x) => ({
		...x,
		priceAmount: e.target.value.replace(",", ".")
	}))} placeholder="Цена" style={dInput} /><select value={stay.currency} onChange={(e) => setStay((x) => ({
		...x,
		currency: e.target.value
	}))} style={dInput}>{COST_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div><div style={{
		display: "flex",
		gap: 7,
		marginTop: 8
	}}>{[["total", "За всех"], ["per_person", "За человека"]].map(([v, l]) => <div key={v} onClick={() => setStay((x) => ({
		...x,
		pricingMode: v
	}))} className="press" style={{
		flex: 1,
		textAlign: "center",
		border: `1px solid ${stay.pricingMode === v ? T.cyan : T.line}`,
		background: stay.pricingMode === v ? T.cyan + "16" : T.card,
		borderRadius: 10,
		padding: 9,
		color: stay.pricingMode === v ? T.cyan : T.subd,
		fontSize: 12,
		fontWeight: 800,
		cursor: "pointer"
	}}>{l}</div>)}</div><div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 9
	}}>По умолчанию расход разделится на всех текущих путешественников. Плательщика можно уточнить в бюджете поездки.</div><div onClick={addStay} className="press" style={{
		marginTop: 12,
		textAlign: "center",
		background: GRAD.cta,
		borderRadius: 13,
		padding: 12,
		color: "#fff",
		fontSize: 13,
		fontWeight: 900,
		cursor: "pointer"
	}}>Добавить в {trip && trip.title || "поездку"}</div></Overlay>}
  </div>;
}
function LegacyRestore({ onRestore }) {
	const [stage, setStage] = useState(0), [error, setError] = useState(""), available = (() => {
		try {
			return !!localStorage.getItem("tw_mydocs") || !!localStorage.getItem("tw_profile") || !!localStorage.getItem("tw_trips");
		} catch {
			return false;
		}
	})();
	if (!available || store.get("legacy_restored", false)) return null;
	const restore = async () => {
		if (stage === 2) return;
		setStage(2);
		setError("");
		try {
			const data = {};
			for (const k of [
				"profile",
				"name",
				"mydocs",
				"trips"
			]) {
				try {
					data[k] = JSON.parse(localStorage.getItem("tw_" + k) || "null");
				} catch {}
			}
			if (Array.isArray(data.mydocs)) {
				const stored = store.get("mydocs", []), existing = Array.isArray(stored) ? stored : [];
				if (!store.set("mydocs", [...existing, ...data.mydocs.filter((x) => x?.id && !existing.some((y) => y?.id === x.id))])) throw new Error();
			}
			if (await onRestore(data) === false || !store.set("legacy_restored", true)) throw new Error();
		} catch {
			setError("Не удалось завершить восстановление. Исходные данные сохранены; освободите память и повторите.");
		} finally {
			setStage(1);
		}
	};
	return <div style={{
		margin: "12px 20px",
		padding: 16,
		border: `1px solid ${T.line}`,
		borderRadius: 14,
		color: T.sub,
		fontSize: 13
	}}>{stage === 0 ? <button onClick={() => setStage(1)} style={{
		background: "none",
		border: 0,
		color: T.violet
	}}>Восстановить данные предыдущей версии</button> : <><p>На этом устройстве остались старые анкеты и черновики без привязки к аккаунту. Восстанавливайте их только если это ваши данные. Анкеты останутся на этом устройстве.</p><button disabled={stage === 2} onClick={restore} style={{
		padding: 11,
		borderRadius: 12
	}}>Это мои данные — восстановить</button>{error && <p role="alert">{error}</p>}</>}</div>;
}
function App() {
	useEffect(() => {
		if (!YM_ID) return;
		const script = document.createElement("script");
		script.src = "https://mc.yandex.ru/metrika/tag.js";
		script.async = true;
		script.onload = () => window.ym?.(YM_ID, "init", {
			webvisor: false,
			clickmap: false,
			trackLinks: false,
			accurateTrackBounce: true
		});
		document.head.appendChild(script);
		return () => script.remove();
	}, []);
	const [tab, setTab] = useState("home");
	const [stack, setStack] = useState([]);
	const [sheet, setSheet] = useState(false);
	const [traveler, setTraveler] = useState(false);
	const [svcOpen, setSvcOpen] = useState(false);
	const [attempt,retrySession]=useState(0);
  const [sessionReady, setSessionReady] = useState(() => !tgInitData()), [sessionError, setSessionError] = useState(false);
	const [trips, setTrips] = useState(() => tgInitData() ? [] : store.get("trips", []));
  useTripArtwork(trips);
	const cacheAuthorized = useRef(!tgInitData()), syncAttempts = useRef({}), syncBlocked = useRef({}), searchSequence = useRef(0);
	const syncTimers = useRef({}), mutationQueues = useRef({}), runningMutations = useRef({}), syncRunning = useRef({}), tripsRef = useRef([]);
	const [syncStates, setSyncStates] = useState({});
  const [syncIssues,setSyncIssues]=useState({});
	const dirtyRead = () => store.get("dirty_trips", {}) || {};
	const dirtyWrite = (v) => store.set("dirty_trips", v || {});
	const dirtyMark = (id, base, local) => {
		if (!id || !base || !local) return;
		const all = dirtyRead(), prev = all[id];
		all[id] = {
			base: prev && prev.base || base,
			local,
			updatedAt: Date.now()
		};
		dirtyWrite(all);
	};
	const dirtyClear = (id) => {
		const all = dirtyRead();
		if (all[id]) {
			delete all[id];
			dirtyWrite(all);
		}
	};
	const [notifyPrefs, setNotifyPrefs] = useState(() => ({
		deadlines: true,
		group: true,
		changes: true,
		...store.get("notifyPrefs", {})
	}));
	const changeNotifyPrefs = async next=>{
    if(!tgInitData())return {ok:false,error:"Откройте приложение в Telegram для настройки уведомлений."};
    const clean={...next};
    const result=await sharedApi("notify-prefs",{prefs:clean},12000);
    if(!result?.ok)return {ok:false,error:"Бот не подтвердил изменения. Попробуйте ещё раз."};
    setNotifyPrefs(clean);
    if(!store.set("notifyPrefs",clean))return {ok:false,error:"Настройки бота изменены, но на устройстве их сохранить не удалось."};
    return {ok:true};
  };
	useEffect(() => {
		if (cacheAuthorized.current) store.set("trips", trips);
		tripsRef.current = trips;
	}, [trips]);
	useEffect(() => {
		let dead = false;
		const hydrate = async () => {
			if (!tgInitData()) {if(!sessionReady)setSessionError("Откройте приложение заново из Telegram.");return;}
			const cached = store.get("trips", []);
      const local = Array.isArray(cached) ? cached.filter(x=>x?.id) : [];
      const r=await loadTrips();
      if(dead)return;
      if(!r?.ok||!Array.isArray(r.trips)){
        setSessionError(r?.status===401||r?.status===403||r?.error==="invalid initData"
          ?"Telegram не подтвердил вход. Закройте миниапп и откройте его заново из бота."
          :"Не удалось загрузить поездки. Проверьте соединение и повторите попытку.");
        return;
      }
      if(r.trips.some(x=>!x?.id)){
        setSessionError("Сервер прислал неполный список поездок. Повторите попытку.");
        return;
      }
			if (!dead && r.ok && Array.isArray(r.trips)) {
				const deletions = store.get("pending_deletes", {});
				r.trips = r.trips.filter((x) => !deletions[x.id]);
				const serverIds = new Set(r.trips.map((x) => x.id)), dirty = dirtyRead(), recover = [];
				const serverRows = r.trips.map((srv) => {
					const d = dirty[srv.id];
					if (!d || !d.base || !d.local) return srv;
					const merged = mergeTripRecovery(d.base, d.local, srv);
					recover.push({
						id: srv.id,
						base: srv,
						local: merged
					});
					return merged;
				});
				const unsynced = local.filter((x) => !serverIds.has(x.id) && !x.creatorId);
        cacheAuthorized.current=true;
        setSessionReady(true);
				setTrips((current) => [
					...serverRows.map((t) => {
						let x = t;
						for (const fn of pendingFns(t.id)) {
							try {
								x = fn(x);
							} catch {}
						}
						return x;
					}),
					...unsynced,
					...current.filter((x) => !serverIds.has(x.id) && !local.some((l) => l.id === x.id) && !deletions[x.id])
				]);
				for (const x of unsynced) {
					if (!mutationQueues.current[x.id]?.length) {
						mutationQueues.current[x.id] = [() => x];
						scheduleTripFlush(x.id, 600);
					}
				}
				for (const x of recover) {
					if ((mutationQueues.current[x.id] || []).length || (runningMutations.current[x.id] || []).length) continue;
					const fn = (latest) => mergeTripRecovery(x.base, x.local, latest);
					mutationQueues.current[x.id] = [fn];
					setSyncStatus(x.id, "syncing");
					scheduleTripFlush(x.id, 450);
				}
			}
		};
		const tm = setTimeout(()=>hydrate().catch(()=>{
      if(!dead)setSessionError("Не удалось открыть список поездок. Повторите попытку.");
    }), 0);
    return ()=>{dead=true;clearTimeout(tm)};
  }, [attempt]);
  useEffect(()=>{
    if(sessionReady||!sessionError)return;
    const resume=()=>{
      if(document.visibilityState==="hidden"||navigator.onLine===false)return;
      setSessionError(false);
      retrySession(n=>n+1);
    };
    window.addEventListener("online",resume);
    document.addEventListener("visibilitychange",resume);
    return ()=>{
      window.removeEventListener("online",resume);
      document.removeEventListener("visibilitychange",resume);
    };
  },[sessionReady,sessionError]);
	const [tripOpen, setTripOpen] = useState(null);
	const [tripSection, setTripSection] = useState(null);
	const [newTrip, setNewTrip] = useState(false);
	const [confirmTrip, setConfirmTrip] = useState(null);
	const [replaceRoute,setReplaceRoute]=useState(null);
	const [kb, setKb] = useState(false);
	useEffect(() => {
		let tm = null;
		const check = () => {
			const el = document.activeElement, focused = el?.isConnected && ["INPUT", "TEXTAREA"].includes(el.tagName) && ![
				"checkbox",
				"radio",
				"button"
			].includes(el.type);
			const vv = window.visualViewport;
      const cropped=vv&&window.innerHeight-vv.height>100&&vv.scale===1;
      document.documentElement.style.setProperty("--tw-crop",cropped?Math.max(0,window.innerHeight-vv.height-vv.offsetTop)+"px":"0px");
      document.documentElement.style.setProperty("--tw-offset",cropped?Math.max(0,vv.offsetTop)+"px":"0px");
      setKb(!!focused && (!vv || window.innerHeight - vv.height > 100));
		};
		const defer = () => {
			clearTimeout(tm);
			tm = setTimeout(check, 80);
		};
		const observer = new MutationObserver(defer);
		observer.observe(document.body, {
			childList: true,
			subtree: true
		});
		document.addEventListener("focusin", defer);
		document.addEventListener("focusout", defer);
		window.visualViewport?.addEventListener("resize", defer);
    window.visualViewport?.addEventListener("scroll",defer);
		return () => {
			observer.disconnect();
			document.removeEventListener("focusin", defer);
			document.removeEventListener("focusout", defer);
			window.visualViewport?.removeEventListener("resize", defer);
      window.visualViewport?.removeEventListener("scroll",defer);
			clearTimeout(tm);
		};
	}, []);
	const [hotelsPre, setHotelsPre] = useState(null);
	const [docsPre, setDocsPre] = useState(null);
	const [flow, setFlow] = useState(null);
	const [joining,setJoining]=useState(false);
 const [invitePreview, setInvitePreview] = useState(null), [inviteJoined, setInviteJoined] = useState(null);
	const [editName, setEditName] = useState(false);
	const [name, setName] = useState(() => (store.get("name","")||"").replace(/^TripWise tester$/,"")||"Путешественник");
	useEffect(() => {
		store.set("name", name);
	}, [name]);
	const [profile, setProfile] = useState(() => store.get("profile", {})||{});
	const saveProfile = async (v) => {
		const next = { ...v || {} };
		const saved = store.set("profile", next);
		if(saved)setProfile(next);
		return {
			ok: saved,
			local: true,
			error: saved ? null : "storage unavailable"
		};
	};
	const [visaRulesRev, setVisaRulesRev] = useState(0);
  useEffect(() => {
    if(!sessionReady)return;
    if(tgInitData())trackAppOpenBackend();
		let dead = false;
		(async () => {
			const r = await sharedApi("visa-rules", {}, 12e3);
			if (!dead && r.ok && r.rules && Object.keys(r.rules).length) {
				store.set("visa_rules", r.rules);
				setVisaRulesRev((x) => x + 1);
			}
		})();
		return () => {
			dead = true;
		};
	}, [sessionReady]);
	const [inset, setInset] = useState({
		top: 0,
		bottomStr: "env(safe-area-inset-bottom)",
		logoTop: null
	});
	const safeTop = inset.top;
	const [toast, setToastRaw] = useState(null);
	const toastTimer = useRef(null);
	const setToast = (m) => {
		setToastRaw(m);
		clearTimeout(toastTimer.current);
		toastTimer.current = setTimeout(() => setToastRaw(null), 2200);
	};
	const [actionToast, setActionToast] = useState(null);
	const actionToastTimer = useRef(null), deleteTimers = useRef({}), runningDeletes = useRef(false);
	useEffect(() => {
		try {
			let mv = document.querySelector("meta[name=\"viewport\"]");
			if (!mv) {
				mv = document.createElement("meta");
				mv.name = "viewport";
				document.head.appendChild(mv);
			}
			mv.content = "width=device-width, initial-scale=1, viewport-fit=cover";
		} catch (e) {}
		const tg = typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp;
		if (!tg) return;
		const recalc = () => {
			const sa = tg.safeAreaInset || {}, ci = tg.contentSafeAreaInset || {};
			const sum = (sa.top || 0) + (ci.top || 0);
			const top = sum > 0 ? Math.max(sum, (sa.top||0)+(tg.isFullscreen?44:0),48) : "calc(env(safe-area-inset-top) + 52px)";
			const bottomStr = (sa.bottom || 0) > 0 ? `${sa.bottom}px` : "env(safe-area-inset-bottom)";
			const logoTop = sum > 0 ? Math.round((sa.top || 0) + Math.max(ci.top || 0, 44) / 2 - 13) : null;
			setInset({
				top,
				bottomStr,
				logoTop
			});
		};
		try {
			tg.ready();
			tg.expand();
			const noSwipe = () => {
				try {
					if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
				} catch (e) {}
			};
			const goFullscreen = () => {
				try {
					if (tg.requestFullscreen && !tg.isFullscreen) tg.requestFullscreen();
				} catch (e) {}
			};
			goFullscreen();
			noSwipe();
			try {
				tg.setBackgroundColor && tg.setBackgroundColor("#001831");
			} catch (e) {}
			trackGoal("app_open");
			
			trackPage("/home", "Главная");
			try {
				tg.setHeaderColor && tg.setHeaderColor("#001831");
			} catch (e) {}
			try {
				tg.setBottomBarColor && tg.setBottomBarColor("#001831");
			} catch (e) {}
			const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
			if (u && u.first_name && !store.get("customName",false)) setName([u.first_name, u.last_name].filter(Boolean).join(" "));
			recalc();
			[
				"viewportChanged",
				"safeAreaChanged",
				"contentSafeAreaChanged",
				"fullscreenChanged"
			].forEach((ev) => tg.onEvent && tg.onEvent(ev, recalc));
			[
				150,
				500,
				1200
			].forEach((ms) => setTimeout(() => {
				recalc();
				goFullscreen();
				noSwipe();
			}, ms));
		} catch (e) {}
		return () => {
			try {
				[
					"viewportChanged",
					"safeAreaChanged",
					"contentSafeAreaChanged",
					"fullscreenChanged"
				].forEach((ev) => tg.offEvent && tg.offEvent(ev, recalc));
			} catch (e) {}
		};
	}, []);
	const [form, setForm] = useState({
		origin: null,
		dest: null,
		round: true,
		dep: null,
		ret: null,
		adults: 1,
		children: []
	});
	const prevDefault=useRef(null);
  useEffect(()=>{
    const previous=prevDefault.current;
    if(!sessionReady)return;
    const next=defaultAirport(profile,AIRPORTS);
    prevDefault.current=next;
    setForm(f=>changeDefault(f,previous,next));
  }, [sessionReady,profile.homeAirport, profile.homeCity]);
	const [query, setQuery] = useState({
		origin: "",
		destName: "",
		destinationId: "",
		adults: 1,
		datesLabel: ""
	});
	const [routes, setRoutes] = useState([]);
  const [explore,setExplore]=useState({}),[flightView,setFlightView]=useState({});
  const [readFare]=useState(()=>fareReader(apiSearch));
  const plannerJob=useRef(null);
  useEffect(()=>()=>plannerJob.current?.abort(),[]);
	const submittedForm=useRef(null);
	const [loading, setLoading] = useState(false);
	const [selected, setSelected] = useState(null);
	const resultsSeenRef = useRef("");
	useEffect(() => {
		const top = stack[stack.length - 1];
		if (top === "results" && !loading && routes.length) {
			const sig = (query.origin || "") + ">" + (query.destCode || "") + ":" + routes.length;
			if (resultsSeenRef.current !== sig) {
				resultsSeenRef.current = sig;
				trackGoal("flight_results_viewed", { count: routes.length });
			}
		}
	}, [
		stack,
		loading,
		routes
	]);
	const [searchError, setSearchError] = useState(false);
	const [saved, setSaved] = useState(() => store.get("saved", []));
	useEffect(() => {
		store.set("saved", saved);
	}, [saved]);
	const [recent, setRecent] = useState(() => store.get("recent", []));
	useEffect(() => {
		store.set("recent", recent);
	}, [recent]);
	const [publicTrips, setPublicTrips] = useState([]);
	const [publicLoading, setPublicLoading] = useState(true);
	const [publicMore, setPublicMore] = useState(null);
	const loadPublicTrips = async (offset = 0) => {
		if (typeof offset !== "number") offset = 0;
		setPublicLoading(true);
		const r = await sharedApi("list-public-trips", {
			offset,
			limit: 30
		}, 25e3);
		if (r.ok) {
			setPublicTrips((old) => offset ? [...old, ...r.trips.filter((x) => !old.some((t) => t.id === x.id))] : r.trips || []);
			setPublicMore(r.nextOffset);
		} else setToast("Каталог сейчас недоступен. Повторите загрузку.");
		setPublicLoading(false);
	};
	useEffect(() => {
		if(sessionReady)loadPublicTrips();
	}, [sessionReady]);
	const pendingOpenId = useRef(null);
	const lastSearchRef = useRef(null), openedFromSaved = useRef(false);
	const b64urlEnc = (s) => btoa(unescape(encodeURIComponent(s))).split("+").join("-").split("/").join("_").replace(/=+$/, "");
	const b64urlDec = (s) => decodeURIComponent(escape(atob(s.split("-").join("+").split("_").join("/"))));
	const deepLinkDone = useRef(false);
	useEffect(() => {
		const tryOpen = async () => {
			if (deepLinkDone.current) return;
			try {
				const tg = typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp;
				const sp = tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param || "";
				const h = typeof location !== "undefined" && location.hash || "";
				const m = h.match(/[#&]r=([^&]+)/);
				const raw = sp || m && m[1] || "";
				if (!raw) return;
				if (raw === "open_trips") {
					deepLinkDone.current = true;
					setFlow(null);
					setTab("home");
					setStack([]);
					try {
						history.replaceState(null, "", location.pathname);
					} catch (e) {}
					return;
				}
				if (raw.indexOf("join_") === 0) {
					const mj = raw.match(/^join_([A-Za-z0-9_-]+)_([a-fA-F0-9]+)$/);
					if (mj) {
						deepLinkDone.current = true;
						const pr = await sharedApi("invite-preview", {
							tripId: mj[1],
							code: mj[2]
						});
						if (pr.ok && pr.preview) {
							if (pr.preview.alreadyMember) {
								const gr = await sharedApi("get-trip", { tripId: mj[1] });
								if (gr.ok && gr.trip) {
									setTrips((p) => p.some((x) => x.id === gr.trip.id) ? p.map((x) => x.id === gr.trip.id ? gr.trip : x) : [gr.trip, ...p]);
									setTripSection("overview");
									setTripOpen(gr.trip.id);
									setTab("routes");
									setStack(["trip"]);
								}
							} else setInvitePreview({...pr.preview,tripId:mj[1],code:mj[2]});
						} else setToast("Ссылка приглашения недействительна или устарела");
					}
					try {
						history.replaceState(null, "", location.pathname);
					} catch (e) {}
					return;
				}
				if (raw.indexOf("trip_") === 0) {
					const mt = raw.match(/^trip_([^_]+)(?:_section_([a-z]+))?(?:_document_([\w-]+))?$/);
					if (mt) {
						deepLinkDone.current = true;
						const tripId = mt[1], section = mt[2] || null, docId = mt[3] || null;
						let trip = (store.get("trips", []) || []).find((x) => x.id === tripId) || null;
						if (!trip && tgInitData()) {
							const gr = await sharedApi("get-trip", { tripId });
							if (gr.ok && gr.trip) {
								trip = gr.trip;
								setTrips((p) => p.some((x) => x.id === tripId) ? p.map((x) => x.id === tripId ? gr.trip : x) : [gr.trip, ...p]);
							}
						}
						if (!trip) return;
						setTripSection(docId ? `document:${docId}` : section || "overview");
						setTripOpen(tripId);
						setTab("routes");
						setStack(["trip"]);
					}
					try {
						history.replaceState(null, "", location.pathname);
					} catch (e) {}
					return;
				}
				const d = JSON.parse(b64urlDec(raw));
				const o = AIRPORTS.find((a) => a.code === d.oc), ds = AIRPORTS.find((a) => a.code === d.dc);
				if (o && ds && d.df) {
					deepLinkDone.current = true;
					const f = {
						origin: o,
						dest: ds,
						round: !!d.dt,
						dep: parseDay(d.df),
						ret: parseDay(d.dt),
						adults: d.a || 1,via:cities[d.via]?{code:d.via,hub:flightHubName(d.via)}:null,stay:["short","day","long"].includes(d.stay)?d.stay:"any",
						children: Array.isArray(d.ch) ? d.ch : []
					};
					setForm(f);
					pendingOpenId.current = d.id || null;
					setTimeout(() => runSearch(f), 0);
				}
				try {
					history.replaceState(null, "", location.pathname);
				} catch (e) {}
			} catch (e) {}
		};
		tryOpen();
		const t = setTimeout(tryOpen, 700);
		return () => clearTimeout(t);
	}, []);
	const top = stack[stack.length - 1];
	const datesLabel = (f) => f.dep ? f.round && f.ret ? `${fmtShort(f.dep)} — ${fmtShort(f.ret)}` : fmtShort(f.dep) : "";
	const runSearch = async (f) => {
		const ff = {...(f||form)};
    if(!ff.round){ff.returnVia=null;ff.sameHub=false;ff.minimum=0}
    if(ff.sameHub)ff.returnVia=null;
    if(!pilot(ff).length){ff.via=null;ff.returnVia=null;ff.sameHub=false;ff.goal="best"}
		openedFromSaved.current = false;
		if (!ff.origin || !ff.dest || !ff.dep || ff.round && !ff.ret || ff.round && ff.ret < ff.dep) {
			setSheet(true);
			setToast("Заполните откуда, куда и дату");
			return;
		}
		trackGoal("flight_search_started", {
			from: ff.origin && (ff.origin.code || ff.origin.city) || "",
			to: ff.dest && (ff.dest.code || ff.dest.city) || "",
			departDate: ff.dep ? localDay(ff.dep) : "",
			returnDate: ff.ret ? localDay(ff.ret) : "",
			passengers: (ff.adults || 1) + (ff.children ? ff.children.length : 0)
		});
		submittedForm.current=ff;
		const nq = {
			originCode: ff.origin.code, destCode: ff.dest.code,
			origin: ff.origin.city,
			destName: ff.dest.city,
			destCountry: ff.dest.country,
			destinationId: ff.dest.destId || ff.dest.code,
			adults: ff.adults,
			datesLabel: datesLabel(ff),
			depISO: iso(ff.dep),
			retISO: ff.round && ff.ret ? iso(ff.ret) : "",
			children: ff.children || []
		};
		lastSearchRef.current = {
			oc: ff.origin.code,
			dc: ff.dest.code,
			df: iso(ff.dep),
			dt: ff.round && ff.ret ? iso(ff.ret) : "",
			a: ff.adults || 1,
			ch: ff.children || []
		};
		setQuery({
			...nq,
			priceNotice: ff.children?.length ? "Сумма только за взрослых. Детские тарифы и итог — у продавца." : "Цены из прошлых поисков. Наличие и итог — у продавца."
		});
		setSheet(false);
		setTab("routes");
		setStack(["results"]);
		setLoading(true);
    plannerJob.current?.abort();
    const job=new AbortController();plannerJob.current=job;
    setRoutes([]);setExplore({});setFlightView({trips:!!ff.via||!!ff.returnVia||!!ff.sameHub||ff.goal==="country",sort:["price","time"].includes(ff.goal)?ff.goal:"best"});
    setSearchError(false);
		const recForm = {
			goal: ff.goal, via: ff.via, returnVia:ff.returnVia, stay:ff.stay, noChange:ff.noChange,noSplit:ff.noSplit,minimum:ff.minimum,sameHub:ff.sameHub,
            origin: ff.origin,
			dest: ff.dest,
			round: ff.round,
			dep: iso(ff.dep),
			ret: ff.ret ? iso(ff.ret) : null,
			adults: ff.adults,
			children: ff.children || []
		};
		setRecent((p) => [{
			name: `${nq.origin} — ${nq.destName}`,
			dates: nq.datesLabel,
			form: recForm
		}, ...p.filter((x) => x.name !== `${nq.origin} — ${nq.destName}`)].slice(0, 7));
		const seq = ++searchSequence.current;
		try {
			const request = {planner:1,noSplit:!!ff.noSplit,directCalendar:!!pilot(ff).length,stay:ff.stay||"any",
				origin: ff.origin.city,
				originCode: ff.origin.code,
				destinationId: ff.dest.destId || undefined,
				destCode: ff.dest.code,
				destName: ff.dest.city,
				dateFrom: iso(ff.dep),
				dateTo: ff.round && ff.ret ? iso(ff.ret) : undefined,
				style: "stopover",
				tier: "free",
				roundTrip: !!(ff.round && ff.ret),
				passengers: {
					adults: ff.adults,
					children: ff.children || []
				}
			};
      await exploreFares(ff,request,readFare,job.signal,state=>{
        if(seq!==searchSequence.current||job.signal.aborted)return;
        const {base,baseChanged,error,...progress}=state;
        if(baseChanged){
          setRoutes(base.routes);
          trackGoal("flight_results",{count:base.routes.length,hasStop:base.routes.some(r=>r.stopover)});
          if(base.priceNotice)setQuery(q=>({...q,priceNotice:base.priceNotice}));
        }
        setExplore(progress);
        setSearchError(error||false);
        if(base.routes.length||progress.rows.length||!progress.pending)setLoading(false);
        const match=pendingOpenId.current&&[...base.routes,...progress.rows].find(x=>x.id===pendingOpenId.current);
        if(match){pendingOpenId.current=null;setSelected(match);setStack(["results","detail"])}
        if(!progress.pending){
          const offers=pilot(ff).length?selectOffers(ff,base.routes,progress.rows).tickets:base.routes.filter(x=>!incompleteFare(x));
          const fare=previousFare(offers,ff,AIRPORTS);
          if(fare){
            const at=Date.now();
            setRecent(items=>items.map(x=>x.form===recForm?{...x,fare,at}:x));
          }
        }
      });
      if(seq===searchSequence.current&&!job.signal.aborted)pendingOpenId.current=null;
		} catch (error) {
			if (seq !== searchSequence.current) return;
			setSearchError(error.status||true);
			setRoutes([]);
		}
		if (seq === searchSequence.current) setLoading(false);
	};
	const pendingFns = (id) => [...runningMutations.current[id] || [], ...mutationQueues.current[id] || []];
	const replaceSharedTrip = (trip, applyPending = true) => {
		if (!trip || !trip.id) return;
		let next = trip;
		if (applyPending) {
			for (const fn of pendingFns(trip.id)) {
				try {
					next = fn(next);
				} catch (e) {}
			}
		}
		setTrips((p) => p.some((x) => x.id === trip.id) ? p.map((x) => x.id === trip.id ? (Number(x.revision||0)>Number(next.revision||0)?x:next) : x) : [next, ...p]);
	};
	const setSyncStatus = (id, v) => setSyncStates((x) => ({
		...x,
		[id]: v
	}));
	const scheduleTripFlush = (id, delay) => {
		clearTimeout(syncTimers.current[id]);
		syncTimers.current[id] = setTimeout(() => {
			delete syncTimers.current[id];
			flushTripMutations(id);
		}, delay);
	};
	const flushTripMutations = async (id) => {
		if (syncRunning.current[id] || syncBlocked.current[id] || store.get("pending_deletes", {})[id]) return;
		const ops = (mutationQueues.current[id] || []).splice(0);
		if (!ops.length) return;
		if (!tgInitData()) {
			setSyncStatus(id, "local");
			return;
		}
		syncRunning.current[id] = true;
		runningMutations.current[id] = ops;
		setSyncStatus(id, "syncing");
		try {
			const gr = await sharedApi("get-trip", { tripId: id }, 12e3), local = tripsRef.current.find((x) => x.id === id) || dirtyRead()[id]?.local;
			if (!gr.ok && !(gr.status === 404 && local && !local.creatorId)) throw Object.assign(new Error(gr.error), {
				status: gr.status,
				stage: "read"
			});
			let base = gr.ok ? gr.trip : local;
			if (!base) throw Object.assign(new Error("trip not found"), { status: 404 });
			let candidate = ops.reduce((x, fn) => fn(x), base), r = await syncTripToServer(candidate, base.revision || 0);
			if (!r.ok && r.status === 409 && r.trip) {
				base = r.trip;
				candidate = ops.reduce((x, fn) => fn(x), base);
				r = await syncTripToServer(candidate, base.revision || 0);
			}
      if(!r.ok&&r.status===503&&r.error==="index update pending"&&r.trip?.id===id)r={ok:true,trip:r.trip};
			if (!r.ok || !r.trip) throw Object.assign(new Error(r.error || "save failed"), { status: r.status });
			runningMutations.current[id] = [];
			syncAttempts.current[id] = 0;
			const newer = mutationQueues.current[id] || [];
			let visible = r.trip;
			for (const fn of newer) visible = fn(visible);
			if (newer.length) {
				const all = dirtyRead();
				all[id] = {
					base: r.trip,
					local: visible,
					updatedAt: Date.now()
				};
				dirtyWrite(all);
			} else dirtyClear(id);
			replaceSharedTrip(visible, false);
			setSyncStatus(id, newer.length ? "syncing" : "saved");
			if (!base.creatorId) trackGoal("trip_created", { tripId: id });
		} catch (e) {
			const newer = mutationQueues.current[id] || [];
			mutationQueues.current[id] = [...ops, ...newer];
			if ([404, 410].includes(e.status) || e.status === 403 && e.stage === "read") {
				mutationQueues.current[id] = [];
				dirtyClear(id);
				setTrips((p) => p.filter((x) => x.id !== id));
				setToast("Доступ к поездке прекращён или поездка удалена");
				syncBlocked.current[id] = true;
			} else {
				const n = (syncAttempts.current[id] || 0) + 1;
				syncAttempts.current[id] = n;
				const permanent = [
					400,
					401,
					403,
					413,
					422
				].includes(e.status) || n >= 6;
				setSyncStatus(id, permanent ? "blocked" : "error");
        if(permanent)setSyncIssues(x=>({...x,[id]:syncProblem(e.status)+(e.status?" · "+e.status:"")}));
				if (permanent) {
					syncBlocked.current[id] = true;
					setToast(e.status === 401 ? "Откройте приложение заново через Telegram" : "Изменения не сохранены. Проверьте данные и повторите сохранение.");
				} else scheduleTripFlush(id, Math.min(3e4, 1e3 * 2 ** n));
			}
		} finally {
			syncRunning.current[id] = false;
			runningMutations.current[id] = [];
			if (mutationQueues.current[id]?.length && !syncTimers.current[id] && !syncBlocked.current[id]) scheduleTripFlush(id, 400);
		}
	};
	const retryTrip = (id) => {
		syncBlocked.current[id] = false;
		syncAttempts.current[id] = 0;
		scheduleTripFlush(id, 50);
	};
	const updateTrip = (id, fn) => {
		syncBlocked.current[id] = false;
		syncAttempts.current[id] = 0;
		mutationQueues.current[id] = [...mutationQueues.current[id] || [], fn];
		setTrips((p) => p.map((t) => {
			if (t.id !== id) return t;
			const next = fn(t);
			dirtyMark(id, t, next);
			return next;
		}));
		setSyncStatus(id, "syncing");
		scheduleTripFlush(id, 350);
	};
	const createTrip = (t) => {
    if(!t.travelers?.length)t={...t,travelers:activeTravelers(t).map((x,i)=>({...x,name:"Путешественник "+(i+1)}))};
		cacheAuthorized.current = true;
		setTrips((p) => [t, ...p]);
		dirtyMark(t.id, t, t);
		mutationQueues.current[t.id] = [() => t];
		setSyncStatus(t.id, "syncing");
		scheduleTripFlush(t.id, 350);
		trackGoal("trip_draft_created", { tripId: t.id });
	};
	const drainDeletes = async () => {
		if (runningDeletes.current) return;
		runningDeletes.current = true;
		try {
			const all = store.get("pending_deletes", {});
			for (const [id, job] of Object.entries(all)) {
				if (job.notBefore > Date.now()) continue;
				const r = await deleteTripOnServer(id);
				const latest = store.get("pending_deletes", {});
				if (!latest[id]) continue;
				const outcome = deleteOutcome(r);
				if (outcome === "done") {
					delete latest[id];
					dirtyClear(id);
					setTrips((p) => p.filter((x) => x.id !== id));
				} else if (outcome === "rejected") {
					delete latest[id];
					dirtyClear(id);
					const fresh = await sharedApi("get-trip", { tripId: id });
					if (fresh.ok && fresh.trip) setTrips((p) => p.some((x) => x.id === id) ? p : [fresh.trip, ...p]);
					setToast(r.status === 401 ? "Сессия истекла. Откройте приложение заново через Telegram." : "Сервер отклонил удаление. Автоматические повторы остановлены.");
				} else {
					const attempts = (job.attempts || 0) + 1;
					latest[id] = {
						...job,
						sending: false,
						attempts,
						notBefore: Date.now() + Math.min(3e5, 3e4 * 2 ** Math.min(attempts - 1, 4))
					};
					setToast("Удаление пока не подтверждено. Повторим при подключении.");
				}
				store.set("pending_deletes", latest);
			}
		} finally {
			runningDeletes.current = false;
		}
	};
	const scheduleTripDelete = (id) => {
		const gone = tripsRef.current.find((x) => x.id === id);
		if (!gone) return;
		const all = store.get("pending_deletes", {});
		all[id] = {
			notBefore: Date.now() + 5e3,
			trip: gone
		};
		if (!store.set("pending_deletes", all)) {
			setToast("Не удалось сохранить операцию удаления");
			return;
		}
		clearTimeout(syncTimers.current[id]);
		delete syncTimers.current[id];
		mutationQueues.current[id] = [];
		setTrips((p) => p.filter((x) => x.id !== id));
		setStack([]);
		setTripOpen(null);
		setTab("routes");
		setFlow(null);
		deleteTimers.current[id] = setTimeout(drainDeletes, 5100);
		clearTimeout(actionToastTimer.current);
		setActionToast({
			text: "Удаление запланировано",
			action: "Отменить",
			onAction: () => {
				const jobs = store.get("pending_deletes", {});
				if (!jobs[id] || jobs[id].notBefore <= Date.now()) return;
				delete jobs[id];
				store.set("pending_deletes", jobs);
				clearTimeout(deleteTimers.current[id]);
				setTrips((p) => p.some((x) => x.id === id) ? p : [gone, ...p]);
				setActionToast(null);
				setToast("Удаление отменено");
			}
		});
		actionToastTimer.current = setTimeout(() => setActionToast(null), 4800);
	};
	useEffect(() => {
		const tm = setTimeout(drainDeletes, 5200), iv = setInterval(drainDeletes, 3e4);
		const online = () => {
			drainDeletes();
			for (const id of Object.keys(mutationQueues.current)) retryTrip(id);
		};
		window.addEventListener("online", online);
		return () => {
			clearTimeout(tm);
			clearInterval(iv);
			window.removeEventListener("online", online);
		};
	}, []);
	useEffect(() => {
		const scope = storageScope(), iv = setInterval(() => {
			if (storageScope() !== scope) window.location.reload();
		}, 2e3);
		const failed = () => setToast("Память устройства заполнена: локальное восстановление недоступно");
		window.addEventListener("tripwise-storage-error", failed);
		return () => {
			clearInterval(iv);
			window.removeEventListener("tripwise-storage-error", failed);
		};
	}, []);
	const showUndoable = (text, undo) => {
		clearTimeout(actionToastTimer.current);
		setActionToast({
			text,
			action: "Отменить",
			onAction: () => {
				try {
					undo && undo();
				} finally {
					setActionToast(null);
					setToast("Изменение отменено");
				}
			}
		});
		actionToastTimer.current = setTimeout(() => setActionToast(null), 4800);
	};
	const closeTripScreen = () => {
		setTripOpen(null);
		setTripSection(null);
		setFlow(null);
		setStack([]);
		setTab("routes");
	};
	const openTripScreen = (id,section=null) => {
		setFlow(null);
		setTripSection(section);
		setTripOpen(id);
		setTab("routes");
		setStack(["trip"]);
	};
	useEffect(() => {
		if (!tripOpen || !tgInitData()) return;
		let dead = false;
		const refresh = async () => {
			if (dead || syncRunning.current[tripOpen] || (mutationQueues.current[tripOpen] || []).length) return;
			const r = await sharedApi("get-trip", { tripId: tripOpen }, 12e3);
			if (!dead && r.ok && r.trip) {
				replaceSharedTrip(r.trip, false);
				setSyncStatus(tripOpen, "saved");
			} else if (!dead && [
				403,
				404,
				410
			].includes(r.status)) {
				dirtyClear(tripOpen);
				setTrips((p) => p.filter((x) => x.id !== tripOpen));
				setTripOpen(null);
				setStack([]);
				setToast("Доступ к поездке прекращён");
			}
		};
		refresh();
		const iv = setInterval(refresh, 12e3), vis = () => document.visibilityState === "visible" && refresh();
		document.addEventListener("visibilitychange", vis);
		window.addEventListener("focus", refresh);
		return () => {
			dead = true;
			clearInterval(iv);
			document.removeEventListener("visibilitychange", vis);
			window.removeEventListener("focus", refresh);
		};
	}, [tripOpen]);
	const returnTripFlow = (section) => {
		const id = flow && flow.tripId;
		if (!id) return;
		setTripSection(section || flow.section || "overview");
		setTripOpen(id);
		setFlow(null);
		setTab("routes");
		setStack(["trip"]);
	};
	const routeForTrip = (r) => ({
		...r,
		rid: r.id || r.rid || "",
		searchReturn:lastSearchRef.current?.dt||"",searchAdults:lastSearchRef.current?.a||1, searchChildren:lastSearchRef.current?.ch||[],
		total: r.total,
		codes: tripCodes(r),
		stopover: r.stopover ? { ...r.stopover } : null
	});
	const applyRouteToTrip = (r, tripId, confirmed=false) => {
		const id = tripId || flow && flow.tripId;
		const current=trips.find(t=>t.id===id), search=lastSearchRef.current;
		if (!current || !search) return false;
		if (tripMatchesRoute(current,r,search)) {
			setFlow(null);
			openTripScreen(id);
			return true;
		}
		if (!search.dt && current.dt && search.df>current.dt) {
			setToast("Вылет позже окончания поездки. Проверьте даты.");
			return false;
		}
		const changes=routeChanges(current,{...search,dt:r.roundTrip&&r.endDate||search.dt});
    if(!r.strategy&&stopError(itinerary(current),search.df,search.dt||current.dt)){
      setToast("Проверьте даты остановок в настройках поездки");return false;
    }
    if(itinerary(current).length&&r.strategy)changes.push("остановки из текущего маршрута");
		if (!confirmed && changes.length) {
			setReplaceRoute({r,id,changes,title:current.title});
			return false;
		}
		updateTrip(id, (x) => ({
			...x,
			route: routeForTrip(r),
			ocName: query.origin||x.ocName, dcName: query.destName||x.dcName,
			country: query.destCountry||x.country,
			domestic: undefined,
			oc: lastSearchRef.current && lastSearchRef.current.oc || x.oc,
			dc: lastSearchRef.current && lastSearchRef.current.dc || x.dc,
			destinationCountry: query.destCountry || x.destinationCountry || x.country,
			originCountry: submittedForm.current?.origin?.country || x.originCountry || profile.homeCountry || "",
			df: lastSearchRef.current && lastSearchRef.current.df || x.df,
			dt: r.roundTrip&&r.endDate || lastSearchRef.current && lastSearchRef.current.dt || x.dt,
			blocksOn: {
				...tripBlocks(x),
				tickets: true
			},
			checks: {
				...x.checks || {},
				...(r.strategy||!itinerary(x).length?searchStops(r,query.destName||x.dcName,query.destCountry||x.country):{}),
                routeBought: false, tickets: false
			}
		}));
		setTripSection("tickets");
		setTripOpen(id);
		setFlow(null);
		setTab("routes");
		setStack(["trip"]);
		setToast("Билеты добавлены в поездку");
		return true;
	};
	const askTakeTrip = (r) => {
		if (flow && flow.kind === "tickets" && flow.tripId) {
			applyRouteToTrip(r, flow.tripId);
			return;
		}
		const ls = lastSearchRef.current || {};
		const dup = trips.find(t=>tripMatchesRoute(t,r,ls));
		if (dup) {
			openTripScreen(dup.id);
			return;
		}
		setConfirmTrip(r);
	};
	const takeTrip = (r) => {
		const ls = lastSearchRef.current || {};
		const dup = trips.find(t=>tripMatchesRoute(t,r,ls));
		if (dup) {
			openTripScreen(dup.id);
			return;
		}
		const dep = parseDay(ls.df);
		const t = {
			id: "t" + Date.now(),
			title: `${query.destName || ls.dc || "Поездка"}${dep ? " · " + MONTHS_S[dep.getMonth()] : ""}`,
			dcName: query.destName || "",
			dc: ls.dc || "",
			country: query.destCountry || "",
			destinationCountry: query.destCountry || "",
			oc: ls.oc || "",
			ocName: query.origin || "",
			originCountry: form.origin && form.origin.country || profile.homeCountry || "",
			domestic: !!((form.origin && form.origin.country || profile.homeCountry) && query.destCountry && String(form.origin && form.origin.country || profile.homeCountry).toLowerCase() === String(query.destCountry).toLowerCase()),
			df: ls.df || "",
			dt: r.roundTrip&&r.endDate || ls.dt || "",
			adults: ls.a || 1,
			route: routeForTrip(r),
			blocksOn: {
				tickets: true,
				lodging: true,
				transport: true,
				activities: true,
				docs: true,
				prep: true
			},
			checks: {
				...searchStops(r,query.destName,query.destCountry),
                tickets: false,
				lodgeMain: false,
				lodgeStop: false,
				docs: {},
				services: {}
			},
			servicesAdded: [],
			custom: [],
			docsExtra: [],
			lodgingOff: false,
			children: ls.ch || [],
			travelerTarget: (ls.a || 1) + (ls.ch || []).length,
			baseCurrency: profile.defaultCurrency || "EUR",
			createdAt: Date.now()
		};
		createTrip(t);
		setToast("Поездка создана");
		openTripScreen(t.id);
	};
	const findTicketsForTrip = (t) => {
		const o = AIRPORTS.find((a) => a.code === t.oc) || null, ds = AIRPORTS.find((a) => a.code === t.dc) || null;
		const f = {
			origin: o,
			dest: ds,
			round: !!t.dt,
			dep: parseDay(t.df),
			ret: parseDay(t.dt),
			adults: t.adults || 1,
			children: t.children || []
		};
		setFlow({
			kind: "tickets",
			tripId: t.id,
			section: "tickets"
		});
		setForm(f);
		if (o && ds && t.df) runSearch(f);
		else setSheet(true);
	};
	const openHotelsForTrip = (t) => {
		setHotelsPre(null);
		setFlow({
			kind: "hotels",
			tripId: t.id,
			section: "lodging"
		});
		setTab("hotels");
		setStack([]);
	};
	const openSheetWithDest = (id,via,goal="best") => {
		setFlow(null);
		const a = byDest(id);
		setForm((f) => ({
			...f,
			goal, noSplit:false,via: f.origin?.code===via?.code ? null : via,
            dest: a
		}));
		setSheet(true);
	};
	useEffect(() => {
		const tg = typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp;
		
		const canBack = stack.length > 0 || sheet || traveler || editName || svcOpen || newTrip || confirmTrip || !!(flow && flow.tripId);
		let fired = false;
		const onBack = () => {
			if (fired) return;
			fired = true;
			setTimeout(() => {
				fired = false;
			}, 300);
			if (typeof window !== "undefined" && window.__tripwiseModalBack) {
				const close = window.__tripwiseModalBack;
				try {
					close();
				} catch (e) {}
				return;
			}
			if (confirmTrip) return setConfirmTrip(null);
			if (newTrip) return setNewTrip(false);
			if (svcOpen) return setSvcOpen(false);
			if (editName) return setEditName(false);
			if (traveler) return setTraveler(false);
			if (sheet) return setSheet(false);
			if (flow && flow.tripId) {
				const closing = stack[stack.length - 1];
				if (tab === "routes" && closing === "detail") {
					setStack(["results"]);
					return;
				}
				if (tab === "routes" && closing === "results") {
					returnTripFlow(flow.section || "tickets");
					return;
				}
				returnTripFlow(flow.section || "overview");
				return;
			}
			if (stack.length > 0 && tab !== "routes") {
				setTab("routes");
				return;
			}
			const closing = stack[stack.length - 1];
			if (closing==="results")plannerJob.current?.abort();
      if (closing==="detail"&&openedFromSaved.current){setStack([]);return}
      if (closing === "trip") {
        closeTripScreen();
				return;
			}
			if (closing === "results" && stack.length === 1) {
				setStack([]);
				setTab("home");
				setSheet(true);
				return;
			}
			setStack((p) => p.slice(0, -1));
		};
		try {
			window.__tripwiseAppCanBack = !!canBack;
			syncModalBack();
			tg?.BackButton?.onClick?.(onBack);
		} catch (e) {}
		const detach=attachBackSwipe(()=>{
      if(window.__tripwiseModalBack||canBack)onBack();
      else if(tab!=="home")setTab("home");
    });
    return () => {
      detach();
      try {
        if (tg?.BackButton?.offClick) tg.BackButton.offClick(onBack);
			} catch (e) {}
		};
	}, [
		stack,
		sheet,
		traveler,
		editName,
		svcOpen,
		newTrip,
		confirmTrip,
		flow,
		tab
	]);
	const viewedSearch = (r) => routeSearch(r, query, lastSearchRef.current);
	const isLiked = (r) => saved.some(x => matchesSaved(x, r, viewedSearch(r)));
	const likeRoute = (r) => {
		try {
			trackGoal("route_saved");
		} catch (e) {}
		const search = viewedSearch(r);
		const id = "route:" + routeKey(r, search);
		if (saved.some(x => matchesSaved(x, r, search))) {
			setSaved(p => p.filter(x => !matchesSaved(x, r, search)));
			setToast("Удалено из маршрутов");
		} else {
			setSaved((p) => [{
				id,
				name: `${query.origin} — ${query.destName}`,
				dates: query.datesLabel,
				price: r.total,
				emoji: "🛫",
				route: r,
				search,
				query
			}, ...p]);
			setToast("Добавлено в «Маршруты»");
		}
	};
	const shareRoute = (r) => {
		let weblink = "https://t.me/TripWiseAI_bot/app";
		try {
			const ls = lastSearchRef.current || {
				oc: form.origin && form.origin.code || "",
				dc: form.dest && form.dest.code || "",
				df: form.dep ? iso(form.dep) : "",
				dt: form.round && form.ret ? iso(form.ret) : "",
				a: form.adults || 1
			};
			if (ls.oc && ls.dc && ls.df) weblink = `https://t.me/TripWiseAI_bot/app?startapp=${b64urlEnc(JSON.stringify({
				...ls,
				id: r.id,via:r.outbound?.stopover?.hubCode,stay:submittedForm.current?.stay
			}))}`;
		} catch (e) {}
		const text = `${query.origin} → ${query.destName} за ${rub(r.total)} — нашёл в TripWiseAI ✈️`;
		const tg = typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp;
		const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(weblink)}&text=${encodeURIComponent(text)}`;
		try {
			if (tg && tg.openTelegramLink) {
				tg.openTelegramLink(shareUrl);
				return;
			}
			if (typeof navigator !== "undefined" && navigator.share) {
				navigator.share({
					title: "TripWiseAI",
					text,
					url: weblink
				});
				return;
			}
			window.open(shareUrl, "_blank");
			setToast("Открываю Telegram…");
		} catch (e) {
			try {
				navigator.clipboard.writeText(text + " " + weblink);
				setToast("Ссылка скопирована");
			} catch (_) {
				setToast("Поделиться недоступно");
			}
		}
	};
	const openSaved = (s) => {
		if (!s?.route) return;
		const search = routeSearch(s.route, s.query, s.search);
		openedFromSaved.current = true;
		lastSearchRef.current = search;
		submittedForm.current={ origin: AIRPORTS.find(a => a.code === search.oc) || null, dest: AIRPORTS.find(a => a.code === search.dc) || null, dep: parseDay(search.df), ret: parseDay(search.dt), round: !!search.dt, adults: search.a, children: search.ch };
		setForm(submittedForm.current);
		setFlow(null);
		++searchSequence.current;
		setLoading(false);
		setSelected(s.route);
		setQuery({
			...s.query,
			datesLabel: s.dates
		});
		setTab("routes");
		setStack(["results", "detail"]);
	};
	const scopedTrip = flow && flow.tripId ? trips.find((x) => x.id === flow.tripId) : null;
	let main = null;
	if (tab === "routes") {
		const curTrip = trips.find((t) => t.id === tripOpen);
		if (top === "trip" && curTrip) main = <SharedTripScreen t={curTrip} initialBlk={tripSection} onBack={closeTripScreen} onUpdate={updateTrip} onReplaceTrip={replaceSharedTrip} onUndoable={showUndoable} syncIssue={syncIssues[curTrip.id]} syncState={syncStates[curTrip.id] || "saved"} onRetrySync={() => retryTrip(curTrip.id)} bottomStr={inset.bottomStr} onLeaveTrip={(id) => {
			dirtyClear(id);
			setTrips((p) => p.filter((x) => x.id !== id));
			closeTripScreen();
		}} onDelete={(id) => scheduleTripDelete(id)} onFindTickets={findTicketsForTrip} goHotels={() => openHotelsForTrip(curTrip)} goDocs={(docId) => {
			setDocsPre(typeof docId === "string" ? docId : null);
			setFlow({
				kind: "docs",
				tripId: curTrip.id,
				section: "docs"
			});
			setTab("docs");
			setStack([]);
		}} setToast={setToast} />;
		else if (top === "trip") main = <RoutesScreen trips={trips} publicTrips={publicTrips} publicLoading={publicLoading} reloadPublic={() => loadPublicTrips(0)} publicMore={publicMore} loadMorePublic={() => loadPublicTrips(publicMore)} profile={profile} setToast={setToast} onOpenTrip={openTripScreen} onNewTrip={() => setNewTrip(true)} onPickDest={openSheetWithDest} onSearch={() => setSheet(true)} saved={saved} onUnlike={(id) => setSaved((p) => p.filter((x) => x.id !== id))} onOpenSaved={openSaved} recent={recent} onClearRecent={() => setRecent([])} onRunRecent={(s) => {
			const f = {
				...s.form,
				dep: parseDay(s.form.dep),
				ret: parseDay(s.form.ret)
			};
			setForm(f);
			runSearch(f);
		}} />;
		else if (top === "detail") main = <Detail r={selected} query={query} onBack={() => setStack(openedFromSaved.current ? [] : ["results"])} onEdit={() => {
			if (!(flow && flow.tripId)) setTab("home");
			setSheet(true);
		}} liked={isLiked(selected)} onLike={likeRoute} onShare={shareRoute} goHotels={(svc) => {
			setHotelsPre(svc || null);
			if (flow && flow.tripId) setFlow({
				...flow,
				kind: "hotels",
				section: "lodging"
			});
			else setFlow(null);
			setTab("hotels");
			setStack([]);
		}} onTakeTrip={askTakeTrip} takeLabel={flow && flow.kind === "tickets" && scopedTrip ? `Добавить в ${scopedTrip.title}` : null} inTrip={!!(selected && trips.some(t=>tripMatchesRoute(t,selected,lastSearchRef.current)))} />;
		else if (top === "results") {
			main = <Results explore={explore} view={flightView} setView={setFlightView} key={searchSequence.current} query={query} form={submittedForm.current || form} onShift={next=>{
        setForm(next);
        trackGoal("flight_dates_shifted",{direction:localDay(next.dep)<query.depISO?"earlier":"later"});
        runSearch(next);
      }} routes={routes} loading={loading} error={searchError} onRetry={() => runSearch(submittedForm.current || form)} onEdit={() => {
				if(submittedForm.current) setForm(submittedForm.current);
				setSheet(true);
			}} onBack={() => {plannerJob.current?.abort();flow && flow.tripId ? returnTripFlow(flow.section || "tickets") : setStack([])}} onOpen={(r) => {
				setSelected(r);
				setStack(["results", "detail"]);
			}} isLiked={isLiked} onLike={likeRoute} />;
		} else main = <RoutesScreen trips={trips} publicTrips={publicTrips} publicLoading={publicLoading} reloadPublic={() => loadPublicTrips(0)} publicMore={publicMore} loadMorePublic={() => loadPublicTrips(publicMore)} profile={profile} setToast={setToast} onOpenTrip={openTripScreen} onNewTrip={() => setNewTrip(true)} onPickDest={openSheetWithDest} onSearch={() => setSheet(true)} saved={saved} onUnlike={(id) => setSaved((p) => p.filter((x) => x.id !== id))} onOpenSaved={openSaved} recent={recent} onClearRecent={() => setRecent([])} onRunRecent={(s) => {
			const f = {
				...s.form,
				dep: parseDay(s.form.dep),
				ret: parseDay(s.form.ret)
			};
			setForm(f);
			runSearch(f);
		}} />;
  } else if (tab === "home") main = <Home recent={recent} saved={saved} origin={form.origin} trips={trips} onOpenTrip={openTripScreen} onNewTrip={()=>setNewTrip(true)} onSearch={(goal="best",previous) => {
    setForm(f=>previous?{...previous,goal,dep:parseDay(previous.dep),ret:parseDay(previous.ret)}:{...f,goal,via:null});
    setFlow(null);
		setSheet(true);
	}} onPickDest={openSheetWithDest} goTab={(k) => {
		setFlow(null);
		setTab(k);
	}} openServices={() => (trackGoal("services_opened"), setSvcOpen(true))} />;
	else if (tab === "hotels") main = <Hotels key={flow?.kind==="hotels" ? scopedTrip?.id : "all"} setToast={setToast} preOpen={hotelsPre} onPreDone={() => setHotelsPre(null)} trip={flow && flow.kind === "hotels" ? scopedTrip : null} onBack={() => returnTripFlow("lodging")} onAddStay={(item) => {
		if (!scopedTrip) return;
		updateTrip(scopedTrip.id, (x) => ({
			...x,
			stays: [...x.stays || [], item],
			blocksOn: {
				...tripBlocks(x),
				lodging: true
			}
		}));
		setTimeout(() => returnTripFlow("lodging"), 80);
	}} />;
	else if (tab === "docs") main = <Docs pending={!sessionReady} initialTrip={flow?.kind==="docs"?scopedTrip:null} trips={trips} preOpenDoc={docsPre} onPreDone={() => setDocsPre(null)} onOpenTrip={openTripScreen} onAddDocToTrip={(tripId, ids) => {
		updateTrip(tripId, (x) => {
			const cur = x.docsExtra || [];
			const base = tripDocs(x).map(dd=>schemaKey(dd.id));
			const add = (ids || []).filter((id) => !cur.includes(id) && !base.includes(schemaKey(id)));
			return {
				...x,
				docsExtra: [...cur, ...add],
				blocksOn: {
					...tripBlocks(x),
					docs: true
				}
			};
		});
		openTripScreen(tripId,"docs");
	}} onCreateTrip={(t) => {
		createTrip(t);
		setToast("Поездка создана");
		openTripScreen(t.id,"docs");
	}} setToast={setToast} />;
	else if (tab === "profile") main = <Profile saved={saved} onOpenSaved={openSaved} name={name} onTraveler={() => setTraveler(true)} onEditName={() => setEditName(true)} onOpenDocs={id => {
    setDocsPre(id?{resumeId:id}:null);
		setFlow(null);
		setTab("docs");
		setStack([]);
	}} setToast={setToast} notifyPrefs={notifyPrefs} onNotifyChange={changeNotifyPrefs} profile={profile} onProfileSave={saveProfile} trips={trips} />;
	const pending=!sessionReady&&<section className="tw-connect" role={sessionError?"alert":"status"}>
    <img alt="" src="/graphics/trips/bag.webp" width="46" height="46"/>
    <div><strong>{sessionError?"Поездки недоступны · S4":"Загружаем поездки"}</strong>
    <p>{sessionError||"Можно выбрать маршрут, посмотреть скидки и подобрать документы."}</p></div>
    {sessionError&&<button type="button" onClick={()=>{setSessionError(false);retrySession(n=>n+1)}}>Повторить подключение</button>}
  </section>;
  if(!sessionReady){
    if(tab==="home")main=<Home pending={pending} trips={[]} saved={[]} recent={[]}
      goTab={setTab} openServices={()=>setSvcOpen(true)} onPickDest={openSheetWithDest} onSearch={()=>setSheet(true)}/>;
    else if(tab!=="hotels"&&tab!=="docs")main=<main className="tw-home">
      <h1>{tab==="profile"?"Профиль":"Поездки"}</h1>{pending}
      <button className="tw-plan" onClick={()=>setTab("home")}>На главную</button>
    </main>;
  }
  return <div style={{
		minHeight: "100vh",
		background: T.bg,
		display: "flex",
		justifyContent: "center"
	}}>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&display=swap');

input:not([type=checkbox]):not([type=radio]),textarea,select{min-width:0;max-width:100%;font-size:16px!important}button{font:inherit;color:inherit;cursor:pointer;min-height:44px;border-radius:10px;background:#091a2c;border:1px solid rgba(129,156,204,.3);padding:8px 10px}button[aria-label]{min-width:44px}button:disabled{opacity:.5;cursor:default}.press{touch-action:manipulation}.press:focus-visible,button:focus-visible{outline:2px solid #31c7f3;outline-offset:2px}img{max-width:100%}[data-tripwise-modal]{isolation:isolate}.budget-summary{min-width:0}


      *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      @keyframes sh{0%{background-position:200% 0}100%{background-position:-200% 0}}
      @keyframes fadeUp{from{opacity:0;transform:translate3d(0,6px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
      @keyframes slideIn{from{opacity:0;transform:translate3d(10px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}
      @keyframes slideUp{from{transform:translateY(100%)}to{transform:none}}
      @keyframes fade{from{opacity:0}to{opacity:1}}
      .card-in{opacity:0;animation:fadeUp .4s ease forwards}
      .press{transition:transform .12s ease, opacity .12s ease}
      .press:active{transform:scale(.97);opacity:.9}
      .carousel{scrollbar-width:none}
      ::-webkit-scrollbar{display:none}
      input::placeholder{color:${T.subd}}
      input,select,textarea{font-size:16px}
      html,body,#root{width:100%;max-width:100%;margin:0;overflow-x:hidden}
      html,body{touch-action:auto;background:#0a0a18;overscroll-behavior-x:none}
      img,svg,video,canvas{max-width:100%}
      button,input,select,textarea{max-width:100%}
      .app-root{height:100vh;height:100dvh;min-width:0;overflow-x:hidden}
      @media(max-width:370px){
        .home-compact-title{font-size:27px!important}
      }
    `}</style>
    <div className="app-root" style={{
		width: "100%",
		maxWidth: 420,
		minWidth: 0,
		paddingTop: safeTop,
    "--journey-safe":typeof safeTop==="number"?safeTop+"px":safeTop,
    "--tw-bottom":inset.bottomStr,
		background: (tab==="home" || tab==="routes" || tab==="docs" || tab==="hotels" || tab==="profile") ? "linear-gradient(#001831,#00182f 60%,#00152b)" : `radial-gradient(105% 54% at 78% 0%, #0d1830 0%, ${HOME_T.bg} 48%, ${HOME_T.bgDeep} 100%)`,
		color: tab === "home" ? HOME_T.text : T.text,
		fontFamily: "Manrope,sans-serif",
		display: "flex",
		flexDirection: "column",
		overflow: "hidden"
	}}>
      <div style={{
		position: "fixed",
		left: "50%",
		transform: "translateX(-50%)",
		top: inset.logoTop != null ? inset.logoTop + "px" : "calc(env(safe-area-inset-top, 0px) + 14px)",
		zIndex: 30,
		pointerEvents: "none"
	}}><Logo home={tab === "home" || tab === "routes" || tab === "docs" || tab === "hotels" || tab === "profile"} /></div>
      <div className="tw-main-scroll" key={top==="detail"?"flight-details":top==="results"?"results"+searchSequence.current:tab+(top==="trip"?"-trip":"-main")} style={{
		flex: 1,
		overflowY: "auto",
		overscrollBehavior: "contain",
		background: "transparent",
		paddingTop: 10,
		paddingBottom: top==="detail"? "env(safe-area-inset-bottom)" : top === "trip" ? 150 : flow && flow.tripId ? 28 : 108
	}}>{main}{sessionReady&&tab === "profile" && <LegacyRestore onRestore={async (data) => {
		if (data.profile && typeof data.profile === "object" && !Array.isArray(data.profile) && !(await saveProfile(data.profile)).ok) return false;
		if (typeof data.name === "string") {
			if (!store.set("name", data.name)) return false;
			setName(data.name);
		}
		for (const t of Array.isArray(data.trips) ? data.trips : []) if (t && /^[a-zA-Z0-9_-]{1,64}$/.test(t.id) && !tripsRef.current.some((x) => x.id === t.id) && !t.creatorId) createTrip(t);
		setToast("Данные восстановлены; черновики отправлены на синхронизацию");
		return true;
	}} />}</div>
      {!kb && top!=="detail" && (top !== "trip" || tab !== "routes") && !(flow && flow.tripId && tab === "routes") && <BottomNav tab={tab} setTab={(k) => {
		setFlow(null);
		if (k === tab && (k === "routes" || k === "profile" || k === "hotels" || k === "docs")) setStack([]);
		if (k === "routes" && tab === "routes") setStack([]);
		setTab(k);
	}} bottomStr={inset.bottomStr} />}
      {sheet && <SearchSheet pending={pending} form={form} setForm={setForm} onClose={() => setSheet(false)} onSubmit={() => runSearch()} setToast={setToast} />}
      {svcOpen && <Overlay onClose={() => setSvcOpen(false)}><SheetHead title="Сервисы для поездки" onClose={() => setSvcOpen(false)} /><ServiceGrid setToast={setToast} /></Overlay>}
      <Toast msg={toast} />
      {sessionReady&&<>
      {traveler && <Traveler safeTop={safeTop} bottomStr={inset.bottomStr} onBack={() => setTraveler(false)} />}
      {replaceRoute && <Overlay onClose={()=>setReplaceRoute(null)}>
        <SheetHead title="Обновить поездку?" onClose={()=>setReplaceRoute(null)} />
        <p style={{color:T.text,overflowWrap:"anywhere"}}>{replaceRoute.title}: изменятся данные — {replaceRoute.changes.join(", ")}.</p>
        <p style={{color:T.sub,lineHeight:1.5}}>{query.origin} → {query.destName} · {query.datesLabel}. Брони остаются без изменений. Покупку билетов нужно будет подтвердить заново.</p>
        <Btn onClick={()=>{applyRouteToTrip(replaceRoute.r,replaceRoute.id,true);setReplaceRoute(null);}}>Обновить план</Btn>
        <button style={{width:"100%",minHeight:44,color:T.text,background:"transparent",border:0}} onClick={()=>setReplaceRoute(null)}>Отмена</button>
      </Overlay>}
      {confirmTrip && <Overlay onClose={() => setConfirmTrip(null)}>
        <SheetHead title="Куда добавить маршрут?" onClose={() => setConfirmTrip(null)} />
        <div style={{ padding: "0 2px 12px" }}>{trips.filter((t) => !["completed", "cancelled"].includes(tripPhase(t).key)).map((t) => <button key={t.id} onClick={() => {
		applyRouteToTrip(confirmTrip, t.id);
		setConfirmTrip(null);
	}} style={{
		display: "block",
		width: "100%",
		textAlign: "left",
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 12,
		color: T.text,
		padding: 12,
		marginBottom: 8
	}}>{t.df ? ddmm(t.df) : "Без дат"} · {t.title} — добавить сюда</button>)}</div><div style={{
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 16,
		padding: 14,
		marginBottom: 14
	}}>
          <div style={{
		fontSize: 15,
		fontWeight: 800,
		color: T.text,
		fontFamily: "Sora,sans-serif"
	}}>{query.origin} → {query.destName}</div>
          <div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 3
	}}>{query.datesLabel}{confirmTrip.stopover ? ` · ${stopoverText(confirmTrip.stopover)}` : ""} · {rub(confirmTrip.total)}</div>
          <div style={{
		fontSize: 12,
		color: T.subd,
		marginTop: 8,
		lineHeight: 1.4
	}}>TripWise создаст карточку поездки: соберёт документы по стране, подскажет сроки, подберёт жильё со скидкой и напомнит о важном.</div>
        </div>
        <div style={{
		display: "flex",
		gap: 10
	}}>
          <div onClick={() => setConfirmTrip(null)} className="press" style={{
		flex: 1,
		textAlign: "center",
		background: T.card,
		border: `1px solid ${T.line}`,
		borderRadius: 14,
		padding: 13,
		color: T.subd,
		fontSize: 14,
		fontWeight: 700,
		cursor: "pointer"
	}}>Отмена</div>
          <div onClick={() => {
		const r = confirmTrip;
		setConfirmTrip(null);
		takeTrip(r);
	}} className="press" style={{
		flex: 1.4,
		textAlign: "center",
		background: GRAD.cta,
		borderRadius: 14,
		padding: 13,
		color: "#fff",
		fontSize: 14,
		fontWeight: 800,
		cursor: "pointer"
	}}>✈ Создать</div>
        </div>
      </Overlay>}
      {newTrip && <NewTripSheet profile={profile} onClose={() => setNewTrip(false)} onCreate={(t) => {
		createTrip(t);
		setNewTrip(false);
		setToast(t.df?"Поездка создана":"Черновик сохранён");
		openTripScreen(t.id);
	}} />}
    {invitePreview&&<Overlay journey centered zIndex={104} onClose={()=>{if(!joining)setInvitePreview(null)}}>
      <SheetHead art="friends" title="Приглашение в поездку" onClose={()=>{if(!joining)setInvitePreview(null)}}/>
      <InviteCard guest trip={{...invitePreview,dcName:invitePreview.dcName||invitePreview.destination?.split(",")[0],country:invitePreview.country||invitePreview.destination?.split(",")[1]?.trim()}}/>
      <div className="jr-invite"><b>{invitePreview.creatorName||"Организатор"} приглашает вас</b>
      <p>{invitePreview.description||invitePreview.shortDescription||"Планируйте маршрут вместе, голосуйте за идеи и делите расходы."}</p>
      {(invitePreview.memberCount||invitePreview.participants?.some(x=>x.joined))?<small>Уже в группе · {invitePreview.memberCount??invitePreview.participants.filter(x=>x.joined).length}</small>:null}
      <button disabled={joining} className="jr-primary" onClick={async()=>{
    if(joining)return;setJoining(true);try{
		const p = invitePreview, r = await sharedApi("join-trip", {
			tripId: p.tripId,
			code: p.code
		});
		if (r.ok && r.trip) {
			setTrips((xs) => xs.some((x) => x.id === r.trip.id) ? xs.map((x) => x.id === r.trip.id ? r.trip : x) : [r.trip, ...xs]);
			setInvitePreview(null);
			setInviteJoined(r.trip);
		} else setToast(r.error === "trip full" ? "В поездке уже максимум участников" : "Не удалось присоединиться");
      }catch{setToast("Не удалось присоединиться. Попробуйте ещё раз")}finally{setJoining(false)}
      }}>{joining?"Присоединяемся…":"Присоединиться"}</button><button disabled={joining} onClick={()=>setInvitePreview(null)}>Не сейчас</button></div>
    </Overlay>}
    {inviteJoined&&<Overlay journey centered zIndex={106} onClose={()=>setInviteJoined(null)}>
      <SheetHead art="friends" title="Вы в группе!" onClose={()=>setInviteJoined(null)}/>
      <InviteCard trip={inviteJoined}/><div className="jr-invite"><button className="jr-primary" onClick={()=>{setInviteJoined(null);openTripScreen(inviteJoined.id)}}>Открыть поездку</button></div>
    </Overlay>}

      {editName && <NameEdit name={name} onClose={() => setEditName(false)} onSave={(n) => {
		if(!store.set("name",n)||!store.set("customName",true))return setToast("Не удалось сохранить имя");
		setName(n);
		setEditName(false);
		setToast("Имя сохранено");
	}} />}
      <ActionToast data={actionToast} />

    </>}</div>
  </div>;
}

//#endregion
//#region TripWiseAI-v7-release/frontend/src/AppBoundary.jsx
var AppBoundary = class extends Component {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	componentDidCatch() {
		console.error("[TripWise] Screen render failed");
	}
	render() {
		if (!this.state.failed) return this.props.children;
		return <main style={{
			minHeight: "100dvh",
			display: "grid",
			placeContent: "center",
			padding: 28,
			color: "#eef0ff",
			background: "#0a0a18",
			fontFamily: "system-ui",
			textAlign: "center"
		}}>
      <h1 style={{
			fontSize: 22,
			marginBottom: 12
		}}>Не удалось открыть экран</h1>
      <p style={{
			maxWidth: 340,
			lineHeight: 1.5,
			marginBottom: 18
		}}>Обновите приложение. Если ошибка повторяется, сообщите в поддержку, какое действие её вызвало.</p>
      <button type="button" onClick={() => window.location.reload()} style={{
			padding: 14,
			border: 0,
			borderRadius: 12,
			background: "#7c5cff",
			color: "#fff",
			fontSize: 16
		}}>Обновить приложение</button>
    </main>;
	}
};

//#endregion
//#region minimal-pack.entry.jsx
function TripWiseMinimal() {
	return <AppBoundary><App /></AppBoundary>;
}

//#endregion
export { TripWiseMinimal as default };
