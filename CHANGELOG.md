# Changelog

## 0.2.0

- Urdu (Roman Urdu) and Turkish message templates via `messageForLocale`.
- Urgency scoring now understands English, Roman Urdu, Urdu script and Turkish signals. Limit it with `scoreLead(lead, { locales: ["en"] })`.
- Holiday calendars computed from the official rules: `holidayPack("US", year)` for US federal holidays with observed dates, `holidayPack("GB-ENG", year)` for England and Wales bank holidays with Easter and substitute days. They plug straight into business hours.
- Worked examples for a dentist, a salon and a plumber in `examples/trades.mjs`.
- Repository links updated for the new GitHub username, ali-emraan.

## 0.1.0

First release.

- Lead cleaning, validation, duplicate detection and scoring with reasons.
- Timezone and holiday aware business hours.
- Follow up planning clamped to business hours.
- Acknowledgement, missed call, follow up, quote reminder and review request templates.
- WhatsApp, SMS, tel and mailto link builders.
- First reply SLA measurement.
- Opt out detection and sequence stop check.
