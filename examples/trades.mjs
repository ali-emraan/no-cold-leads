import {
  validateLead, scoreLead, followUpPlan, messageFor, messageForLocale, holidayPack,
} from "../src/index.js";

// Three trades, same logic. Run: node examples/trades.mjs

const year = new Date().getFullYear();
const scenarios = [
  {
    trade: "dentist",
    business: {
      timeZone: "Europe/London",
      hours: { mon: [[9, 17]], tue: [[9, 17]], wed: [[9, 17]], thu: [[9, 17]], fri: [[9, 16]], sat: [], sun: [] },
      holidays: holidayPack("GB-ENG", year),
    },
    lead: {
      name: "Emma Wilson", email: "emma@example.com", phone: "+44 7700 900456",
      service: "emergency appointment", message: "Broken tooth, in pain today, need an urgent appointment please.",
    },
    reply: (lead) => messageFor("acknowledgement", {
      firstName: lead.firstName, businessName: "BrightSmile Dental",
      service: lead.service, replyBy: "within the hour", businessPhone: "+44 20 7946 0000",
    }),
  },
  {
    trade: "salon",
    business: {
      timeZone: "Europe/Istanbul",
      hours: { mon: [[10, 19]], tue: [[10, 19]], wed: [[10, 19]], thu: [[10, 19]], fri: [[10, 19]], sat: [[10, 18]], sun: [] },
      holidays: [],
    },
    lead: {
      name: "Zeynep Kaya", phone: "+90 532 000 0000",
      service: "saç boyama", message: "Merhaba, bu hafta randevu almak istiyorum, fiyat alabilir miyim?",
    },
    reply: (lead) => messageForLocale("acknowledgement", "tr", {
      firstName: lead.firstName, businessName: "Studio Zeynep",
      service: lead.service, replyBy: "bugün 19:00", businessPhone: "+90 212 000 0000",
    }),
  },
  {
    trade: "plumber",
    business: {
      timeZone: "America/New_York",
      hours: { mon: [[8, 18]], tue: [[8, 18]], wed: [[8, 18]], thu: [[8, 18]], fri: [[8, 18]], sat: [[9, 14]], sun: [] },
      holidays: holidayPack("US", year),
    },
    lead: {
      name: "James Carter", email: "james@example.com", phone: "+1 212 555 0147",
      service: "water heater repair", message: "No hot water since this morning, emergency, ready to book today.",
      budget: 800,
    },
    reply: (lead) => messageFor("acknowledgement", {
      firstName: lead.firstName, businessName: "Carter Plumbing",
      service: lead.service, replyBy: "within 30 minutes", businessPhone: "+1 212 555 0100",
    }),
  },
];

for (const { trade, business, lead: input, reply } of scenarios) {
  const { valid, errors, lead } = validateLead(input);
  console.log(`\n=== ${trade} ===`);
  if (!valid) { console.log("Invalid:", errors); continue; }
  console.log("Score:", scoreLead(lead));
  console.log("First reply:", reply(lead));
  console.log("Next follow up:", followUpPlan({ receivedAt: new Date(), business })[2]);
}
