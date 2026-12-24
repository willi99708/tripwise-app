import {vacant,ticketSummary,itinerary} from "./journey.js";
import {localDay} from './route-state.js';
export const tripBlocks = (t) => ({
	tickets: true,
	lodging: true,
	transport: true,
	activities: true,
	docs: true,
	prep: true,
	...t && t.blocksOn || {},
	...t && t.lodgingOff ? { lodging: false } : {}
});
export function stopoverNeedsHotel(stop) { return !!stop && stop.kind !== "layover" && Number(stop.nights) > 0; }
export function tripDocCompletion(t, doc) {
	const travelers = (t && t.travelers || []).filter((x) => x && x.active !== false && !vacant(x)), states = t && t.travelerStates || {}, general = !!(t && t.checks && t.checks.docs && t.checks.docs[doc.id]);
	if (!travelers.length) return {
		done: general ? 1 : 0,
		total: 1,
		all: general
	};
	const personalized = travelers.length > 1 || travelers.some((tr) => states[tr.id] && states[tr.id].docs && Object.prototype.hasOwnProperty.call(states[tr.id].docs, doc.id));
	let done = 0;
	for (const tr of travelers) {
		const ds = states[tr.id] && states[tr.id].docs;
		const v = personalized ? ds && Object.prototype.hasOwnProperty.call(ds, doc.id) ? !!ds[doc.id] : false : general;
		if (v) done++;
	}
	return {
		done,
		total: travelers.length,
		all: done === travelers.length
	};
}
// Hotel checkout is exclusive. Stop at the first uncovered interval.
export function lodgingGap(t) {
  if (!t.df || !t.dt || t.dt<=t.df) return null;
  const stops=itinerary(t);
  if(stops.length&&stops.every(x=>x.from&&x.to)){
    for(const x of stops){
      if(x.kind==='transit'||x.from===x.to)continue;
      const gap=lodgingGap({df:x.from,dt:x.to,stays:(t.stays||[]).filter(y=>!y.city||y.city.trim().toLowerCase()===x.city.trim().toLowerCase())});
      if(gap)return {...gap,city:x.city};
    }
    return null;
  }
  let from=t.df;
  const stays=(t.stays||[]).filter(x=>x.done)
    .map(x=>[x.startDate||x.checkIn,x.endDate||x.checkOut])
    .filter(([a,b])=>a && b && b>a && b>t.df && a<t.dt)
    .sort(([a],[b])=>a.localeCompare(b));
  for(const [a,b] of stays) {
    if (a>from) return {from,to:a};
    if (b>from) from=b;
    if (from>=t.dt) return null;
  }
  return {from,to:t.dt};
}
export function pendingTasks(t) {
  const b = tripBlocks(t);
  return {
    transport: b.transport && t.transport?.find(x=>!x.done),
    activity: b.activities && t.activities?.find(x=>x.required===true && !x.done),
    custom: b.prep && t.custom?.find(x=>!x.done && !x.budgetOnly && x.required!==false),
    service: b.prep && t.servicesAdded?.find(id=>!t.checks?.services?.[id])
  };
}
export function readinessGroups(t, requiredDocuments = []) {
	const b = tripBlocks(t), checks = t.checks || {}, svcChecks = checks.services || {};
	const docs = b.docs ? requiredDocuments : [], groups = [];
	const hasFlight = !!t.route || (t.flightJourneys || []).length > 0 || (t.manualFlights || []).length > 0;
	groups.push({key:"dates",
		w: 15,
		items: [["dates", !!t.df && !!t.dt && t.df <= t.dt]]
	});
	if (b.tickets) groups.push({key:"tickets",
		w: 25,
		items: [["tickets", hasFlight && ticketSummary(t).all]]
	});
	if (b.lodging && (!t.df || !t.dt || t.df !== t.dt)) {
		const stays = t.stays || [], xs = stays.length ? stays.map((x) => ["stay:" + x.id, !!x.done]) : [["lodging", false]];
		if (stays.length) xs.push(["lodgingCoverage", !lodgingGap(t)]);
		groups.push({key:"lodging",
			w: 25,
			items: xs
		});
	}
	const requiredDocs = docs.filter((d) => d.required !== false);
	if (b.docs && requiredDocs.length) {
		const docItems = [];
		for (const d of requiredDocs) {
			const c = tripDocCompletion(t, d);
			for (let i = 0; i < c.total; i++) docItems.push([`doc:${d.id}:${i}`, i < c.done]);
		}
		groups.push({key:"docs",
			w: 25,
			items: docItems
		});
	}
	if (b.transport && (t.transport || []).length) groups.push({key:"transport",
		w: 15,
		items: (t.transport || []).map((x) => ["transport:" + x.id, !!x.done])
	});
	const prep = [...(t.custom || []).filter((x) => !x.budgetOnly && x.required !== false).map((x) => ["c:" + x.id, !!x.done]), ...(t.servicesAdded || []).map((id) => ["svc:" + id, !!svcChecks[id]])];
	if (b.prep && prep.length) groups.push({key:"prep",
		w: 10,
		items: prep
	});
	const requiredActs = (t.activities || []).filter((x) => x.required === true);
	if (b.activities && requiredActs.length) groups.push({key:"activities",
		w: 10,
		items: requiredActs.map((x) => ["activity:" + x.id, !!x.done])
	});
	return groups;
}
export function calculateReadiness(t, requiredDocuments = []) {
 const groups=readinessGroups(t,requiredDocuments);
 if (!groups.length) return {
		done: 0,
		total: 0,
		pct: 0
	};
	let weight = 0, score = 0, done = 0, total = 0;
	for (const g of groups) {
		const n = g.items.length || 1, dn = g.items.filter(([, v]) => v).length;
		weight += g.w;
		score += g.w * (dn / n);
		done += dn;
		total += g.items.length;
	}
	return {
		done,
		total,
		pct: done===total ? 100 : Math.min(99,Math.round(score / weight * 100))
	};
}
export function tripPhase(t, today = localDay()) {
	if (t.status === "cancelled") return {
		key: "cancelled",
		label: "Отменена"
	};
	if (t.status === "completed" || t.dt && t.dt < today) return {
		key: "completed",
		label: "Завершена"
	};
	if (t.df && t.df <= today && (!t.dt || t.dt >= today)) return {
		key: "in_trip",
		label: "В путешествии"
	};
	if (!t.df || !t.dt) return {
		key: "draft",
		label: "Черновик"
	};
	if (t.status === "waiting") return {
		key: "waiting",
		label: "Ожидание"
	};
	return {
		key: "preparing",
		label: "Подготовка"
	};
}

// Ticket confirmations belong to the shared plan. Expense splits do not identify passengers.
export function roadChecks(t){
 const b=tripBlocks(t),rows=[],summary=ticketSummary(t);
 const add=(section,label,done)=>rows.push({kind:"road",section,label,done:!!done,id:"road:"+rows.length});
 if(b.tickets&&t.route)add("tickets","Билеты по маршруту",summary.routeDone);
 if(b.tickets)for(const x of [...t.flightJourneys||[],...t.manualFlights||[]]){
  add("tickets",x.name||x.legs?.map(l=>l.flightNumber).filter(Boolean).join(" → ")||x.flightNumber||"Перелёт",
   x.done??(x.status?x.status==="confirmed":t.checks?.tickets));
 }
 if(b.transport)for(const x of t.transport||[])add("transport",x.name||"Транспорт",x.done);
 const empty=!rows.length;
 if(!rows.length&&b.tickets)add("tickets","Добавить перелёт",false);
 if(!rows.length&&b.transport)add("transport","Добавить транспорт",false);
 if(empty&&rows.length)rows[0].empty=true;
 return rows;
}
