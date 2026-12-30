// No Cold Leads
// Zero dependency helpers for small service businesses that reply to
// enquiries fast, follow up politely, and stop when asked.
// This library never sends a message. It prepares the decision, the
// timing, and the wording. Your app owns sending and consent.

import { LOCALE_TEMPLATES, URGENCY_WORDS_BY_LOCALE, urgencyWordsFor } from "./locales.js";
import { holidayPack, holidayPacksForYears, usFederalHolidays, englandWalesBankHolidays, easterSunday } from "./holidays.js";

export { LOCALE_TEMPLATES, URGENCY_WORDS_BY_LOCALE, urgencyWordsFor };
export { holidayPack, holidayPacksForYears, usFederalHolidays, englandWalesBankHolidays, easterSunday };

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WEEKDAY_TO_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function clean(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

export function normalizePhone(phone) {
  const raw = clean(String(phone ?? ""));
  if (!raw) return "";
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
  const plus = digits.startsWith("+");
  digits = digits.replace(/\D/g, "");
  return digits ? `${plus ? "+" : ""}${digits}` : "";
}

export function normalizeLead(input = {}) {
  const name = clean(input.name);
  const email = clean(input.email).toLowerCase();
  const phone = normalizePhone(input.phone);
  return {
    name,
    firstName: name ? name.split(" ")[0] : "",
    email,
    phone,
    service: clean(input.service),
    message: clean(input.message),
    source: clean(input.source) || "website",
    budget: input.budget ?? null,
    preferredTime: clean(input.preferredTime),
    receivedAt: input.receivedAt ? new Date(input.receivedAt).toISOString() : null,
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLead(input = {}, options = {}) {
  const lead = normalizeLead(input);
  const errors = [];
  const warnings = [];
  if (!lead.name) errors.push("name is required");
  if (!lead.email && !lead.phone) errors.push("email or phone is required");
  if (lead.email && !EMAIL_RE.test(lead.email)) errors.push("email looks invalid");
  if (lead.phone) {
    const digits = lead.phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) errors.push("phone looks invalid");
    if (!lead.phone.startsWith("+")) {
      warnings.push("phone has no country code, add one before using WhatsApp or SMS links");
    }
  }
  if (!lead.message && options.requireMessage) errors.push("message is required");
  if (!lead.service) warnings.push("service is missing, scoring and templates work better with it");
  return { valid: errors.length === 0, errors, warnings, lead };
}

export function leadKey(input = {}) {
  const lead = normalizeLead(input);
  if (lead.email) return `email:${lead.email}`;
  if (lead.phone) return `phone:${lead.phone}`;
  return `name:${lead.name.toLowerCase()}`;
}

export function findDuplicate(existingLeads = [], candidate = {}, options = {}) {
  const windowHours = options.windowHours ?? 72;
  const next = normalizeLead(candidate);
  const nextTime = next.receivedAt ? Date.parse(next.receivedAt) : Date.now();
  for (const item of existingLeads) {
    const lead = normalizeLead(item);
    const sameEmail = Boolean(next.email && lead.email === next.email);
    const samePhone = Boolean(next.phone && lead.phone === next.phone);
    if (!sameEmail && !samePhone) continue;
    const leadTime = lead.receivedAt ? Date.parse(lead.receivedAt) : null;
    if (leadTime !== null && Math.abs(nextTime - leadTime) > windowHours * 3600_000) continue;
    return { duplicate: true, match: item, reason: sameEmail ? "same email" : "same phone" };
  }
  return { duplicate: false, match: null, reason: null };
}

const URGENCY_WORDS = urgencyWordsFor();

export function scoreLead(input = {}, options = {}) {
  const lead = normalizeLead(input);
  const reasons = [];
  let score = 0;
  const add = (points, reason) => { score += points; reasons.push(reason); };

  if (lead.phone) add(20, "phone provided");
  if (lead.email) add(15, "email provided");
  if (lead.service) add(15, "service named");
  if (lead.message.length >= 40) add(15, "detailed message");
  else if (lead.message.length >= 10) add(8, "message provided");
  if (lead.budget !== null && lead.budget !== "" && Number(lead.budget) > 0) add(10, "budget provided");
  if (lead.preferredTime) add(10, "preferred time provided");
  const haystack = `${lead.service} ${lead.message}`.toLowerCase();
  const words = options.locales ? urgencyWordsFor(options.locales) : URGENCY_WORDS;
  const urgency = words.filter((word) => haystack.includes(word.toLowerCase()));
  if (urgency.length) add(Math.min(15, urgency.length * 8), `urgency signal: ${urgency.join(", ")}`);
  if ((options.highValueServices ?? []).some((s) => haystack.includes(String(s).toLowerCase()))) {
    add(10, "high value service");
  }
  score = Math.max(0, Math.min(100, score));
  const band = score >= 70 ? "hot" : score >= 45 ? "warm" : "cold";
  return { score, band, reasons };
}

// Business hours, timezone aware through Intl. No dependencies.

function parseTime(value) {
  if (typeof value === "number") return Math.round(value * 60);
  const [h, m = "0"] = String(value).split(":");
  return Number(h) * 60 + Number(m);
}

function normalizeBusiness(business = {}) {
  const hours = business.hours ?? {
    mon: [[9, 17]], tue: [[9, 17]], wed: [[9, 17]],
    thu: [[9, 17]], fri: [[9, 17]], sat: [], sun: [],
  };
  return {
    timeZone: business.timeZone ?? "UTC",
    hours,
    holidays: new Set(business.holidays ?? []),
  };
}

function zonedParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, weekday: "short", year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return {
    weekday: WEEKDAY_TO_INDEX[get("weekday")],
    year: Number(get("year")), month: Number(get("month")), day: Number(get("day")),
    hour: Number(get("hour")) % 24, minute: Number(get("minute")), second: Number(get("second")),
  };
}

function zonedTimeToUtc(wall, timeZone) {
  let guess = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, wall.second ?? 0);
  for (let i = 0; i < 3; i += 1) {
    const parts = zonedParts(new Date(guess), timeZone);
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const diff = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, wall.second ?? 0) - asUtc;
    if (diff === 0) break;
    guess += diff;
  }
  return new Date(guess);
}

function dateKey({ year, month, day }) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function intervalsFor(parts, business) {
  if (business.holidays.has(dateKey(parts))) return [];
  const raw = business.hours[DAY_KEYS[parts.weekday]] ?? business.hours[parts.weekday] ?? [];
  return raw.map(([start, end]) => [parseTime(start), parseTime(end)]);
}

export function isBusinessOpen(at = new Date(), businessInput = {}) {
  const business = normalizeBusiness(businessInput);
  const date = new Date(at);
  const parts = zonedParts(date, business.timeZone);
  const minutes = parts.hour * 60 + parts.minute;
  return intervalsFor(parts, business).some(([start, end]) => minutes >= start && minutes < end);
}

export function nextBusinessOpening(at = new Date(), businessInput = {}) {
  const business = normalizeBusiness(businessInput);
  const date = new Date(at);
  if (isBusinessOpen(date, businessInput)) return date;
  const startParts = zonedParts(date, business.timeZone);
  for (let offset = 0; offset < 21; offset += 1) {
    const dayDate = new Date(Date.UTC(startParts.year, startParts.month - 1, startParts.day + offset));
    const parts = {
      year: dayDate.getUTCFullYear(), month: dayDate.getUTCMonth() + 1,
      day: dayDate.getUTCDate(), weekday: dayDate.getUTCDay(),
    };
    for (const [start] of intervalsFor(parts, business)) {
      const candidate = zonedTimeToUtc(
        { ...parts, hour: Math.floor(start / 60), minute: start % 60, second: 0 },
        business.timeZone,
      );
      if (candidate > date) return candidate;
    }
  }
  throw new Error("no business opening found in the next 21 days, check the hours config");
}

export function clampToBusinessHours(at = new Date(), businessInput = {}) {
  const date = new Date(at);
  return isBusinessOpen(date, businessInput) ? date : nextBusinessOpening(date, businessInput);
}

export const DEFAULT_FOLLOW_UP_STEPS = [
  { afterMinutes: 0, purpose: "acknowledgement", channel: "auto", respectBusinessHours: false },
  { afterMinutes: 60, purpose: "owner reminder if still unanswered", channel: "owner", respectBusinessHours: true },
  { afterMinutes: 1440, purpose: "polite follow up", channel: "customer", respectBusinessHours: true },
  { afterMinutes: 4320, purpose: "second follow up with one clear next step", channel: "customer", respectBusinessHours: true },
  { afterMinutes: 10080, purpose: "final check in, then stop", channel: "customer", respectBusinessHours: true },
];

export function followUpPlan({ receivedAt = new Date(), business = {}, steps } = {}) {
  const received = new Date(receivedAt);
  const planSteps = steps ?? DEFAULT_FOLLOW_UP_STEPS;
  return planSteps.map((step, index) => {
    const config = typeof step === "number" ? { afterMinutes: step } : step;
    let due = new Date(received.getTime() + (config.afterMinutes ?? 0) * 60_000);
    if (config.respectBusinessHours !== false && index !== 0) {
      due = clampToBusinessHours(due, business);
    }
    return {
      step: index + 1,
      purpose: config.purpose ?? "follow up",
      channel: config.channel ?? "customer",
      dueAt: due.toISOString(),
    };
  });
}

export function renderTemplate(template, data = {}, options = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) => {
    const value = data[key];
    if (value === undefined || value === null || value === "") {
      if (options.strict) throw new Error(`missing template value: ${key}`);
      return "";
    }
    return String(value);
  }).replace(/[ \t]{2,}/g, " ").trim();
}

export const TEMPLATES = {
  acknowledgement:
    "Hi {firstName}, thanks for contacting {businessName}. We received your enquiry about {service} and will reply by {replyBy}. If it is urgent, call {businessPhone}.",
  missedCall:
    "Hi, this is {businessName}. Sorry we missed your call. Reply here with what you need and we will get back to you by {replyBy}.",
  followUp:
    "Hi {firstName}, just checking in about {service}. Would you like us to book a time, or send a quote first?",
  quoteReminder:
    "Hi {firstName}, your quote from {businessName} is ready when you are. Any questions before you decide?",
  reviewRequest:
    "Hi {firstName}, thanks for choosing {businessName}. If the work went well, a short review would mean a lot: {reviewUrl}",
};

export function messageFor(kind, data = {}) {
  const template = TEMPLATES[kind];
  if (!template) throw new Error(`unknown template: ${kind}. Known: ${Object.keys(TEMPLATES).join(", ")}`);
  return renderTemplate(template, data);
}

export function messageForLocale(kind, locale = "en", data = {}) {
  const pack = locale === "en" ? TEMPLATES : LOCALE_TEMPLATES[locale];
  if (!pack) {
    throw new Error(`unknown locale: ${locale}. Available: en, ${Object.keys(LOCALE_TEMPLATES).join(", ")}`);
  }
  const template = pack[kind];
  if (!template) throw new Error(`unknown template: ${kind}. Known: ${Object.keys(pack).join(", ")}`);
  return renderTemplate(template, data);
}

export function contactLinks({ phone = "", email = "", message = "", subject = "" } = {}) {
  const normalized = normalizePhone(phone);
  const digits = normalized.replace(/\D/g, "");
  const links = {};
  if (digits) {
    links.tel = `tel:${normalized}`;
    links.whatsapp = `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
    links.sms = `sms:${normalized}${message ? `?&body=${encodeURIComponent(message)}` : ""}`;
  }
  if (email) {
    const params = new URLSearchParams();
    if (subject) params.set("subject", subject);
    if (message) params.set("body", message);
    const query = params.toString();
    links.mailto = `mailto:${email}${query ? `?${query}` : ""}`;
  }
  return links;
}

export function responseSla({ receivedAt, firstReplyAt = null, targetMinutes = 5, now = new Date() } = {}) {
  const received = new Date(receivedAt);
  const end = firstReplyAt ? new Date(firstReplyAt) : new Date(now);
  const minutes = Math.max(0, Math.round((end - received) / 60_000));
  return {
    minutes,
    targetMinutes,
    status: firstReplyAt
      ? (minutes <= targetMinutes ? "met" : "breached")
      : (minutes <= targetMinutes ? "waiting within target" : "waiting past target"),
  };
}

const OPT_OUT_RE = /\b(stop|unsubscribe|remove me|do not contact|don't contact|no longer interested|wrong number)\b/i;

export function isOptOut(message = "") {
  return OPT_OUT_RE.test(String(message));
}

export function shouldStopSequence({ status = "", lastMessage = "" } = {}) {
  if (["won", "lost", "opted_out", "unsubscribed"].includes(String(status).toLowerCase())) {
    return { stop: true, reason: `status is ${status}` };
  }
  if (isOptOut(lastMessage)) return { stop: true, reason: "customer asked to stop" };
  return { stop: false, reason: null };
}
