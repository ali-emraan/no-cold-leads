# No Cold Leads

[![CI](https://github.com/ali-emraan/no-cold-leads/actions/workflows/ci.yml/badge.svg)](https://github.com/ali-emraan/no-cold-leads/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/no-cold-leads.svg)](https://www.npmjs.com/package/no-cold-leads)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Zero dependency helpers so small service businesses reply to enquiries fast, follow up politely, and stop when asked.

A roofing firm, a clinic, a kitchen fitter. The pattern is the same. An enquiry lands at 9pm, nobody replies until morning, and by then the customer has booked someone else. This library holds the small, testable logic behind a fast first reply:

- Clean and validate an enquiry from any form.
- Spot a duplicate before two people chase the same customer.
- Score how ready to buy the enquiry looks, with plain reasons.
- Know whether the business is open, in its own timezone, holidays included.
- Plan follow ups that land inside business hours, then stop.
- Render acknowledgement, missed call, follow up, quote reminder and review request messages.
- Build WhatsApp, SMS, phone and email links.
- Measure first reply speed against a target.
- Detect STOP and other opt outs, and end the sequence.

It never sends a message. Your app owns sending, consent, and the customer relationship. That split is deliberate. The logic is easy to test, and nobody's customers get messaged by a library.

## Install

```bash
npm install no-cold-leads
```

Node 18 or newer. Works in browsers too, it is plain ES modules with no dependencies.

## Quick start

```js
import {
  validateLead, scoreLead, followUpPlan, messageFor, contactLinks,
} from "no-cold-leads";

const business = {
  timeZone: "Europe/London",
  hours: {
    mon: [[9, 17]], tue: [[9, 17]], wed: [[9, 17]],
    thu: [[9, 17]], fri: [[9, 17]], sat: [["10:00", "14:00"]], sun: [],
  },
  holidays: ["2026-12-25"],
};

const { valid, errors, lead } = validateLead({
  name: "Sara Khan",
  email: "sara@example.com",
  phone: "+44 7700 900123",
  service: "roof repair",
  message: "Urgent, the roof is leaking today. Ready to book.",
});

if (valid) {
  console.log(scoreLead(lead));
  // { score: 80, band: "hot", reasons: [...] }

  console.log(followUpPlan({ receivedAt: new Date(), business }));
  // acknowledgement now, owner reminder in 1 hour,
  // follow ups at 1 day, 3 days and 7 days, inside business hours

  const text = messageFor("acknowledgement", {
    firstName: lead.firstName,
    businessName: "North Roofing",
    service: lead.service,
    replyBy: "today by 5pm",
    businessPhone: "+44 7700 900123",
  });

  console.log(contactLinks({ phone: lead.phone, message: text }).whatsapp);
}
```

Run the worked example:

```bash
npm run demo
```

## API

| Function | What it does |
| --- | --- |
| `normalizeLead(input)` | Trims fields, lowercases email, normalizes phone to digits with country code |
| `validateLead(input, options)` | Returns `valid`, `errors`, `warnings` and the cleaned lead |
| `leadKey(input)` | Stable key from email, phone or name |
| `findDuplicate(existing, candidate, options)` | Finds a recent enquiry from the same email or phone |
| `scoreLead(input, options)` | 0 to 100 score, hot/warm/cold band, and the reasons |
| `isBusinessOpen(at, business)` | Timezone and holiday aware open check |
| `nextBusinessOpening(at, business)` | Next moment the business opens |
| `clampToBusinessHours(at, business)` | Moves a time forward into business hours |
| `followUpPlan({ receivedAt, business, steps })` | Timed acknowledgement, reminders and follow ups |
| `messageFor(kind, data)` | Renders a built in English template |
| `messageForLocale(kind, locale, data)` | Renders a template in `en`, `ur` (Roman Urdu) or `tr` (Turkish) |
| `holidayPack(country, year)` | Holiday dates for `US` federal or `GB-ENG` England and Wales, computed from the official rules |
| `holidayPacksForYears(country, years)` | Several years of holidays in one list for business hours |
| `renderTemplate(template, data)` | Renders your own `{placeholder}` template |
| `contactLinks({ phone, email, message, subject })` | WhatsApp, SMS, tel and mailto links |
| `responseSla({ receivedAt, firstReplyAt, targetMinutes })` | First reply speed against a target |
| `isOptOut(message)` | Detects STOP, unsubscribe, remove me and similar |
| `shouldStopSequence({ status, lastMessage })` | One check before any follow up goes out |

## Rules this library follows

1. Message only people who contacted the business first.
2. One clear next step in every message.
3. Follow ups land inside business hours. The instant acknowledgement is the only exception.
4. STOP stops everything, immediately, no final message.
5. A human owns the conversation. Automation buys speed, not pressure.

## Contributing

Good first contributions:

- Message templates in another language. English, Roman Urdu and Turkish are done.
- A holiday calendar for another country, computed from its official rules.
- Urgency words for another language.
- A scoring signal with a test that shows why it helps.
- A worked example for your trade, or wiring this into a real form handler.

See [CONTRIBUTING.md](CONTRIBUTING.md). Every change needs a test. Run `npm test`.

## Roadmap

- More locale packs. Spanish, Arabic and Portuguese are next.
- More country holiday calendars.
- Adapters for common form tools, kept dependency free.
- A tiny hosted demo page.

## License

MIT. Use it in client work, fork it, sell the service around it. Credit is appreciated, not required.
