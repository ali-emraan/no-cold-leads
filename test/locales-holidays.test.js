import test from "node:test";
import assert from "node:assert/strict";
import {
  messageForLocale, scoreLead, holidayPack, usFederalHolidays,
  englandWalesBankHolidays, easterSunday, isBusinessOpen,
} from "../src/index.js";

test("Urdu and Turkish templates render with placeholders filled", () => {
  const ur = messageForLocale("acknowledgement", "ur", {
    firstName: "Ahmed", businessName: "North Roofing", service: "roof repair",
    replyBy: "aaj 5 bajay tak", businessPhone: "+92 300 0000000",
  });
  assert.match(ur, /Ahmed/);
  assert.match(ur, /North Roofing/);
  const tr = messageForLocale("followUp", "tr", { firstName: "Zeynep", service: "saç boyama" });
  assert.match(tr, /Merhaba Zeynep/);
  assert.throws(() => messageForLocale("followUp", "fr", {}), /unknown locale/);
});

test("urgency scoring understands Turkish and Roman Urdu", () => {
  const tr = scoreLead({ name: "Zeynep", phone: "+905320000000", service: "tesisat", message: "Acil, su sızıntısı var, bugün gelmeniz lazım." });
  assert.ok(tr.reasons.some((r) => r.includes("urgency")));
  const ur = scoreLead({ name: "Ahmed", phone: "+923000000000", service: "plumbing", message: "Jaldi hai, pipe leak ho raha hai, aaj hi ana pare ga." });
  assert.ok(ur.reasons.some((r) => r.includes("urgency")));
  const enOnly = scoreLead(
    { name: "Zeynep", phone: "+905320000000", message: "Acil, bugün." },
    { locales: ["en"] },
  );
  assert.ok(!enOnly.reasons.some((r) => r.includes("urgency")));
});

test("US federal holidays follow the observed date rules", () => {
  const holidays = usFederalHolidays(2027);
  assert.equal(holidays.length, 11);
  assert.ok(holidays.includes("2027-01-01")); // New Year, Friday
  assert.ok(holidays.includes("2027-01-18")); // MLK Day, third Monday
  assert.ok(holidays.includes("2027-06-18")); // Juneteenth Saturday, observed Friday
  assert.ok(holidays.includes("2027-07-05")); // July 4 Sunday, observed Monday
  assert.ok(holidays.includes("2027-11-25")); // Thanksgiving, fourth Thursday
  assert.ok(holidays.includes("2027-12-24")); // Christmas Saturday, observed Friday
});

test("England and Wales bank holidays include Easter and substitute days", () => {
  assert.equal(easterSunday(2027).toISOString().slice(0, 10), "2027-03-28");
  const holidays = englandWalesBankHolidays(2027);
  assert.equal(holidays.length, 8);
  assert.ok(holidays.includes("2027-03-26")); // Good Friday
  assert.ok(holidays.includes("2027-03-29")); // Easter Monday
  assert.ok(holidays.includes("2027-12-27")); // Christmas Saturday, substitute Monday
  assert.ok(holidays.includes("2027-12-28")); // Boxing Day Sunday, substitute Tuesday
});

test("holidayPack plugs straight into business hours", () => {
  const business = {
    timeZone: "Europe/London",
    hours: { mon: [[9, 17]], tue: [[9, 17]], wed: [[9, 17]], thu: [[9, 17]], fri: [[9, 17]], sat: [], sun: [] },
    holidays: holidayPack("GB-ENG", 2027),
  };
  // Monday 27 Dec 2027 is the Christmas substitute day.
  assert.equal(isBusinessOpen("2027-12-27T10:00:00Z", business), false);
  // Wednesday 29 Dec 2027 is a normal working day.
  assert.equal(isBusinessOpen("2027-12-29T10:00:00Z", business), true);
  assert.throws(() => holidayPack("XX", 2027), /unknown holiday pack/);
});
