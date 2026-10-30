export const TIME_ZONE = 'America/New_York'

// Mirrors the appointment types on lusciousbyyazmine.as.me (Acuity), in the same order.
export const BOOKABLE_SERVICES = [
  { id: 'retwist-style-shoulder', category: 'Loc Retwist + Styling', name: 'Up to Shoulder Length', durationMinutes: 210, priceCents: 17000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-style-past-shoulder', category: 'Loc Retwist + Styling', name: 'Past Shoulder Length', durationMinutes: 300, priceCents: 21000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-style-lower-back', category: 'Loc Retwist + Styling', name: 'Lower Back Length', durationMinutes: 300, priceCents: 25000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-style-hip', category: 'Loc Retwist + Styling', name: 'Hip Length & Lower', durationMinutes: 420, priceCents: 31000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-shoulder', category: 'Loc Retwists Only', name: 'Up to Shoulder Length', durationMinutes: 180, priceCents: 15000, note: 'Wash and comb retwist.' },
  { id: 'retwist-past-shoulder', category: 'Loc Retwists Only', name: 'Past Shoulder Length', durationMinutes: 240, priceCents: 18000, note: 'Wash and comb retwist.' },
  { id: 'retwist-lower-back', category: 'Loc Retwists Only', name: 'Lower Back Length', durationMinutes: 300, priceCents: 21500, note: 'Wash and comb retwist.' },
  { id: 'retwist-hip', category: 'Loc Retwists Only', name: 'Hip Length & Lower', durationMinutes: 360, priceCents: 26000, note: 'Wash and comb retwist.' },
  { id: 'consultation', category: 'Locs', name: 'Consultation (In Person)', durationMinutes: 45, priceCents: 7500, note: 'Meet at the salon to plan the best options for your hair.' },
  { id: 'freeform-to-parted', category: 'Locs', name: 'Freeform Locs to Individually Parted Locs', durationMinutes: 420, priceCents: 30000, note: 'For your first retwist from freeform. Wash included; styling extra.' },
  { id: 'interlocking-retwist', category: 'Locs', name: 'Interlocking Method: Loc Retwist Only', durationMinutes: 270, priceCents: 20000, note: 'Wash and steam treatment included.' },
  { id: 'interlocking-retwist-style', category: 'Locs', name: 'Interlocking Method: Loc Retwist & Style', durationMinutes: 300, priceCents: 25000, note: 'Wash included.' },
  { id: 'crochet-roots-retwist', category: 'Locs', name: 'Crochet Retwist, Roots Only: Loc Retwist Only', durationMinutes: 560, priceCents: 65000, note: 'Crochet maintenance for the roots only. Wash included.' },
  { id: 'crochet-roots-retwist-style', category: 'Locs', name: 'Crochet Retwist, Roots Only: Loc Retwist & Style', durationMinutes: 720, priceCents: 72500, note: 'Crochet maintenance for the roots only. Wash included.' },
  { id: 'crochet-whole-retwist', category: 'Locs', name: 'Crochet Retwist, Whole Loc: Loc Retwist Only', durationMinutes: 420, priceCents: 70000, note: 'Crochet maintenance for the whole loc. Wash included.' },
  { id: 'crochet-whole-retwist-style', category: 'Locs', name: 'Crochet Retwist, Whole Loc: Loc Retwist & Style', durationMinutes: 510, priceCents: 75000, note: 'Crochet maintenance for the whole loc. Wash included.' },
  { id: 'starter-locs', category: 'Locs', name: 'Starter Locs', durationMinutes: 480, priceCents: 45000, note: 'Wash, steam treatment, and styling included. Triangle parts +$85, XS/small parts +$200.' },
  { id: 'instant-locs', category: 'Locs', name: 'Instant Locs', durationMinutes: 500, priceCents: 75000, note: 'Wash, steam treatment, and styling included. Triangle parts +$60, XS/small parts +$100.' },
  { id: 'loc-extensions', category: 'Locs', name: 'Loc Extensions Installation', durationMinutes: 540, priceCents: 85000, note: 'Wash and styling included. You provide your own hair.' },
  { id: 'hot-oil', category: 'Locs', name: 'Hot Oil Treatment', durationMinutes: 30, priceCents: 3000, note: 'Castor oil infused with coconut oil, rosemary, and cloves, massaged in under the dryer.' },
  { id: 'loc-reattachment', category: 'Locs', name: 'Loc Reattachment', durationMinutes: 30, priceCents: 2500, note: '$25 for each loc reattached.' },
  { id: 'loc-repair', category: 'Locs', name: 'Loc Repair', durationMinutes: 300, priceCents: 20000, note: 'Starts at $200 and varies with what needs fixing.' },
  { id: 'loc-cut', category: 'Locs', name: 'Loc Cut', durationMinutes: 45, priceCents: 3000, note: 'Reduces loc length. Retwist not included.' },
  { id: 'loc-combination', category: 'Locs', name: 'Loc Combination', durationMinutes: 120, priceCents: 3000, note: 'Per 2 locs combined: $30 up to shoulder, $60 past shoulder, $90 lower back, $120 hip and lower.' },
  { id: 'acv-detox', category: 'Locs', name: 'Apple Cider Vinegar Detox', durationMinutes: 60, priceCents: 10000, note: 'ACV soak to remove buildup, then a wash, hydration steam treatment, and conditioner.' },
  { id: 'braids-over-locs-mid-back', category: 'Locs Protective Styling', name: 'Knotless Braids/Twists Over Locs: Mid Back', durationMinutes: 420, priceCents: 30000, note: 'Wash and retwist included. You provide the hair.' },
  { id: 'braids-over-locs-waist', category: 'Locs Protective Styling', name: 'Knotless Braids/Twists Over Locs: Waist Length', durationMinutes: 510, priceCents: 50000, note: 'Wash and retwist included. You provide the hair.' },
  { id: 'men-cornrows', category: 'Men', name: 'Cornrows', durationMinutes: 120, priceCents: 7500, note: '' },
  { id: 'men-wash', category: 'Men', name: 'Wash', durationMinutes: 15, priceCents: 3000, note: 'Blowdry included.' },
  { id: 'men-small-braids', category: 'Men', name: 'Small Box Braids/Twists', durationMinutes: 270, priceCents: 19000, note: 'Blowdry included.' },
  { id: 'men-medium-braids', category: 'Men', name: 'Medium Box Braids/Twists', durationMinutes: 180, priceCents: 16000, note: 'Blowdry included.' },
  { id: 'men-large-braids', category: 'Men', name: 'Large Box Braids/Twists', durationMinutes: 180, priceCents: 13000, note: 'Blowdry included.' },
] as const

export type BookableService = (typeof BOOKABLE_SERVICES)[number]
export type ServiceId = BookableService['id']

export type OpeningHours = { open: string; close: string }

/** Keyed by weekday, 0 = Sunday. Mirrors the hours in HoursAndPolicies. */
export const WEEKLY_HOURS: Readonly<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, OpeningHours | null>> = {
  0: null,
  1: null,
  2: { open: '07:00', close: '23:00' },
  3: { open: '07:00', close: '23:00' },
  4: { open: '07:00', close: '23:00' },
  5: { open: '07:00', close: '23:00' },
  6: { open: '07:00', close: '23:00' },
}

export const SLOT_STEP_MINUTES = 30
export const MIN_LEAD_HOURS = 24
export const BOOKING_HORIZON_DAYS = 60

export const SERVICE_CATEGORIES = [...new Set(BOOKABLE_SERVICES.map((service) => service.category))]

/** Category plus option, since options like "Past Shoulder Length" repeat across categories. */
export function serviceTitle(service: BookableService): string {
  return `${service.category}: ${service.name}`
}

const DEPOSIT_CENTS = 6000

/** Flat $60 deposit, paid at booking and taken off the total; services under $60 are paid in full. */
export function depositCents(service: BookableService): number {
  return Math.min(DEPOSIT_CENTS, service.priceCents)
}

export function findService(id: string): BookableService | undefined {
  return BOOKABLE_SERVICES.find((service) => service.id === id)
}
