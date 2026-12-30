import {
  validateLead, scoreLead, followUpPlan, messageFor, contactLinks, responseSla,
} from "../src/index.js";

const business = {
  timeZone: "Europe/London",
  hours: {
    mon: [[9, 17]], tue: [[9, 17]], wed: [[9, 17]],
    thu: [[9, 17]], fri: [[9, 17]], sat: [["10:00", "14:00"]], sun: [],
  },
  holidays: ["2026-12-25", "2027-01-01"],
};

const receivedAt = new Date();
const { valid, errors, lead } = validateLead({
  name: "Sara Khan",
  email: "sara@example.com",
  phone: "+44 7700 900123",
  service: "roof repair",
  message: "Urgent, the roof is leaking today and we are ready to book.",
  budget: 2000,
  preferredTime: "tomorrow morning",
});

if (!valid) {
  console.error("Invalid lead:", errors);
  process.exit(1);
}

console.log("Lead:", lead);
console.log("Score:", scoreLead(lead, { highValueServices: ["roof"] }));
console.log("Follow up plan:");
for (const step of followUpPlan({ receivedAt, business })) {
  console.log(`  ${step.step}. ${step.dueAt}  ${step.purpose} (${step.channel})`);
}

const text = messageFor("acknowledgement", {
  firstName: lead.firstName,
  businessName: "North Roofing",
  service: lead.service,
  replyBy: "today by 5pm",
  businessPhone: "+44 7700 900123",
});
console.log("Acknowledgement:", text);
console.log("WhatsApp link:", contactLinks({ phone: lead.phone, message: text }).whatsapp);
console.log("SLA if replied in 3 minutes:",
  responseSla({ receivedAt, firstReplyAt: new Date(receivedAt.getTime() + 3 * 60_000) }));
