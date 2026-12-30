import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeLead, validateLead, findDuplicate, scoreLead,
  isBusinessOpen, nextBusinessOpening, clampToBusinessHours,
  followUpPlan, messageFor, contactLinks, responseSla,
  isOptOut, shouldStopSequence,
} from "../src/index.js";

const business = {
  timeZone: "Europe/London",
  hours: {
    mon: [[9, 17]], tue: [[9, 17]], wed: [[9, 17]],
    thu: [[9, 17]], fri: [[9, 17]], sat: [["10:00", "14:00"]], sun: [],
  },
  holidays: ["2026-12-25"],
};

test("normalizeLead cleans name, email and phone", () => {
  const lead = normalizeLead({ name: "  Sara   Khan ", email: " SARA@Example.COM ", phone: "0044 7700 900123" });
  assert.equal(lead.name, "Sara Khan");
  assert.equal(lead.firstName, "Sara");
  assert.equal(lead.email, "sara@example.com");
  assert.equal(lead.phone, "+447700900123");
});

test("validateLead requires a reachable contact", () => {
  assert.equal(validateLead({ name: "Sara" }).valid, false);
  assert.equal(validateLead({ name: "Sara", email: "sara@example.com" }).valid, true);
  assert.equal(validateLead({ name: "Sara", email: "not-an-email" }).valid, false);
});

test("findDuplicate matches email or phone inside the window only", () => {
  const existing = [{ name: "Sara", email: "sara@example.com", receivedAt: "2026-12-30T10:00:00Z" }];
  assert.equal(findDuplicate(existing, { email: "SARA@example.com", receivedAt: "2026-12-30T12:00:00Z" }).duplicate, true);
  assert.equal(findDuplicate(existing, { email: "sara@example.com", receivedAt: "2027-01-10T12:00:00Z" }).duplicate, false);
});

test("scoreLead rewards complete, urgent enquiries", () => {
  const hot = scoreLead({
    name: "Sara", email: "sara@example.com", phone: "+447700900123",
    service: "roof repair", message: "Urgent, the roof is leaking today and we are ready to book.",
    budget: 2000, preferredTime: "tomorrow morning",
  });
  assert.equal(hot.band, "hot");
  assert.ok(hot.score >= 70);
  assert.equal(scoreLead({ name: "Jo" }).band, "cold");
});

test("business hours respect timezone, weekends and holidays", () => {
  // Wednesday 30 Dec 2026, 10:00 London time.
  assert.equal(isBusinessOpen("2026-12-30T10:00:00Z", business), true);
  // Sunday 3 Jan 2027.
  assert.equal(isBusinessOpen("2027-01-03T10:00:00Z", business), false);
  // Christmas Day 2026 is a configured holiday, a Friday.
  assert.equal(isBusinessOpen("2026-12-25T10:00:00Z", business), false);
});

test("nextBusinessOpening rolls a Sunday enquiry to Monday 09:00 London", () => {
  const next = nextBusinessOpening("2027-01-03T10:00:00Z", business);
  assert.equal(next.toISOString(), "2027-01-04T09:00:00.000Z");
  assert.equal(clampToBusinessHours("2026-12-30T10:00:00Z", business).toISOString(), "2026-12-30T10:00:00.000Z");
});

test("followUpPlan acknowledges instantly and clamps later steps", () => {
  const plan = followUpPlan({ receivedAt: "2027-01-03T10:00:00Z", business });
  assert.equal(plan[0].dueAt, "2027-01-03T10:00:00.000Z");
  assert.equal(plan[0].purpose, "acknowledgement");
  for (const step of plan.slice(1)) {
    assert.equal(isBusinessOpen(step.dueAt, business), true, `${step.purpose} should land in business hours`);
  }
});

test("messageFor renders known templates and rejects unknown ones", () => {
  const text = messageFor("acknowledgement", {
    firstName: "Sara", businessName: "North Roofing", service: "roof repair",
    replyBy: "today by 5pm", businessPhone: "+44 7700 900123",
  });
  assert.match(text, /Hi Sara/);
  assert.match(text, /North Roofing/);
  assert.throws(() => messageFor("nope", {}), /unknown template/);
});

test("contactLinks builds WhatsApp, SMS, tel and mailto links", () => {
  const links = contactLinks({ phone: "+44 7700 900123", email: "sara@example.com", message: "Hi Sara", subject: "Your quote" });
  assert.equal(links.whatsapp, "https://wa.me/447700900123?text=Hi%20Sara");
  assert.equal(links.tel, "tel:+447700900123");
  assert.match(links.mailto, /^mailto:sara@example\.com\?/);
});

test("responseSla reports met and breached targets", () => {
  assert.equal(responseSla({ receivedAt: "2026-12-30T10:00:00Z", firstReplyAt: "2026-12-30T10:03:00Z" }).status, "met");
  assert.equal(responseSla({ receivedAt: "2026-12-30T10:00:00Z", firstReplyAt: "2026-12-30T11:00:00Z" }).status, "breached");
});

test("opt out stops the sequence", () => {
  assert.equal(isOptOut("STOP"), true);
  assert.equal(isOptOut("Please remove me from your list"), true);
  assert.equal(isOptOut("Sounds good, see you Tuesday"), false);
  assert.equal(shouldStopSequence({ lastMessage: "unsubscribe" }).stop, true);
  assert.equal(shouldStopSequence({ status: "won" }).stop, true);
  assert.equal(shouldStopSequence({ status: "quoted" }).stop, false);
});
