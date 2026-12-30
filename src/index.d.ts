export interface LeadInput {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  message?: string;
  source?: string;
  budget?: number | string | null;
  preferredTime?: string;
  receivedAt?: string | Date;
}

export interface Lead {
  name: string;
  firstName: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  source: string;
  budget: number | string | null;
  preferredTime: string;
  receivedAt: string | null;
}

export interface BusinessHours {
  timeZone?: string;
  hours?: Record<string, Array<[number | string, number | string]>>;
  holidays?: string[];
}

export interface FollowUpStep {
  step: number;
  purpose: string;
  channel: string;
  dueAt: string;
}

export function normalizePhone(phone: string): string;
export function normalizeLead(input?: LeadInput): Lead;
export function validateLead(input?: LeadInput, options?: { requireMessage?: boolean }):
  { valid: boolean; errors: string[]; warnings: string[]; lead: Lead };
export function leadKey(input?: LeadInput): string;
export function findDuplicate(existingLeads: LeadInput[], candidate: LeadInput, options?: { windowHours?: number }):
  { duplicate: boolean; match: LeadInput | null; reason: string | null };
export function scoreLead(input?: LeadInput, options?: { highValueServices?: string[]; locales?: string[] }):
  { score: number; band: "hot" | "warm" | "cold"; reasons: string[] };
export const LOCALE_TEMPLATES: Record<string, Record<string, string>>;
export const URGENCY_WORDS_BY_LOCALE: Record<string, string[]>;
export function urgencyWordsFor(locales?: string[]): string[];
export function messageForLocale(kind: string, locale?: string, data?: Record<string, unknown>): string;
export function holidayPack(country: string, year?: number): string[];
export function holidayPacksForYears(country: string, years: number[]): string[];
export function usFederalHolidays(year: number): string[];
export function englandWalesBankHolidays(year: number): string[];
export function easterSunday(year: number): Date;
export function isBusinessOpen(at?: string | Date, business?: BusinessHours): boolean;
export function nextBusinessOpening(at?: string | Date, business?: BusinessHours): Date;
export function clampToBusinessHours(at?: string | Date, business?: BusinessHours): Date;
export const DEFAULT_FOLLOW_UP_STEPS: Array<Record<string, unknown>>;
export function followUpPlan(options?: {
  receivedAt?: string | Date;
  business?: BusinessHours;
  steps?: Array<number | Record<string, unknown>>;
}): FollowUpStep[];
export function renderTemplate(template: string, data?: Record<string, unknown>, options?: { strict?: boolean }): string;
export const TEMPLATES: Record<string, string>;
export function messageFor(kind: string, data?: Record<string, unknown>): string;
export function contactLinks(options?: { phone?: string; email?: string; message?: string; subject?: string }):
  Record<string, string>;
export function responseSla(options: {
  receivedAt: string | Date;
  firstReplyAt?: string | Date | null;
  targetMinutes?: number;
  now?: string | Date;
}): { minutes: number; targetMinutes: number; status: string };
export function isOptOut(message?: string): boolean;
export function shouldStopSequence(options?: { status?: string; lastMessage?: string }):
  { stop: boolean; reason: string | null };
