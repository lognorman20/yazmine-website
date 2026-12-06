export const TIME_ZONE = 'America/New_York'

// Mirrors the appointment types on lusciousbyyazmine.as.me (Acuity), in the same order.
export const BOOKABLE_SERVICES = [
  { id: 'holiday-ear-neck-retwist', acuityId: 100686420, category: 'Holiday Sale', name: 'Ear/Neck Length Retwist Only', durationMinutes: 150, priceCents: 10000, note: 'Wash included.' },
  { id: 'holiday-ear-neck-retwist-style', acuityId: 100686466, category: 'Holiday Sale', name: 'Ear/Neck Length Retwist + Style', durationMinutes: 150, priceCents: 13000, note: 'Wash and styling included.' },
  { id: 'holiday-shoulder-retwist', acuityId: 100686526, category: 'Holiday Sale', name: 'Shoulder Length Retwist Only', durationMinutes: 150, priceCents: 12000, note: 'Locs that rest at or above the shoulders. Wash and comb retwist.' },
  { id: 'holiday-shoulder-retwist-style', acuityId: 100686704, category: 'Holiday Sale', name: 'Shoulder Length Retwist + Style', durationMinutes: 180, priceCents: 15000, note: 'Locs that rest at or above the shoulders. Wash, comb retwist, and styling.' },
  { id: 'holiday-past-shoulder-retwist', acuityId: 100686819, category: 'Holiday Sale', name: 'Past Shoulder Length Retwist', durationMinutes: 180, priceCents: 15000, note: 'Locs below the shoulders, up to mid-back/bra strap. Wash and comb retwist.' },
  { id: 'holiday-past-shoulder-retwist-style', acuityId: 100686891, category: 'Holiday Sale', name: 'Past Shoulder Length Retwist + Style', durationMinutes: 210, priceCents: 18000, note: 'Locs below the shoulders, up to mid-back/bra strap. Wash, comb retwist, and styling.' },
  { id: 'holiday-lower-back-retwist', acuityId: 100687168, category: 'Holiday Sale', name: 'Lower Back/Waist Length Retwist', durationMinutes: 210, priceCents: 18000, note: 'Locs below the bra strap, to the lower back or waist. Wash and comb retwist.' },
  { id: 'holiday-lower-back-retwist-style', acuityId: 100687225, category: 'Holiday Sale', name: 'Lower Back/Waist Length Retwist + Style', durationMinutes: 210, priceCents: 21000, note: 'Locs below the bra strap, to the lower back or waist. Wash, comb retwist, and styling.' },
  { id: 'retwist-style-shoulder', acuityId: 62562592, category: 'Loc Retwist + Styling', name: 'Up to Shoulder Length', durationMinutes: 210, priceCents: 17000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-style-past-shoulder', acuityId: 62562842, category: 'Loc Retwist + Styling', name: 'Past Shoulder Length', durationMinutes: 300, priceCents: 21000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-style-lower-back', acuityId: 97475532, category: 'Loc Retwist + Styling', name: 'Lower Back Length', durationMinutes: 300, priceCents: 25000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-style-hip', acuityId: 62703197, category: 'Loc Retwist + Styling', name: 'Hip Length & Lower', durationMinutes: 420, priceCents: 31000, note: 'Wash, comb retwist, and styling on your natural locs. No added hair.' },
  { id: 'retwist-shoulder', acuityId: 97351554, category: 'Loc Retwists Only', name: 'Up to Shoulder Length', durationMinutes: 180, priceCents: 15000, note: 'Wash and comb retwist.' },
  { id: 'retwist-past-shoulder', acuityId: 97352484, category: 'Loc Retwists Only', name: 'Past Shoulder Length', durationMinutes: 240, priceCents: 18000, note: 'Wash and comb retwist.' },
  { id: 'retwist-lower-back', acuityId: 62702966, category: 'Loc Retwists Only', name: 'Lower Back Length', durationMinutes: 300, priceCents: 21500, note: 'Wash and comb retwist.' },
  { id: 'retwist-hip', acuityId: 62703131, category: 'Loc Retwists Only', name: 'Hip Length & Lower', durationMinutes: 360, priceCents: 26000, note: 'Wash and comb retwist.' },
  { id: 'consultation', acuityId: 76925650, category: 'Locs', name: 'Consultation (In Person)', durationMinutes: 45, priceCents: 7500, note: 'Meet at the salon to plan the best options for your hair.' },
  { id: 'freeform-to-parted', acuityId: 75455376, category: 'Locs', name: 'Freeform Locs to Individually Parted Locs', durationMinutes: 420, priceCents: 30000, note: 'For your first retwist from freeform. Wash included; styling extra.' },
  { id: 'interlocking-retwist', acuityId: 62699409, category: 'Locs', name: 'Interlocking Method: Loc Retwist Only', durationMinutes: 270, priceCents: 20000, note: 'Wash and steam treatment included.' },
  { id: 'interlocking-retwist-style', acuityId: 62699453, category: 'Locs', name: 'Interlocking Method: Loc Retwist & Style', durationMinutes: 300, priceCents: 25000, note: 'Wash included.' },
  { id: 'crochet-roots-retwist', acuityId: 91889254, category: 'Locs', name: 'Crochet Retwist, Roots Only: Loc Retwist Only', durationMinutes: 560, priceCents: 65000, note: 'Crochet maintenance for the roots only. Wash included.' },
  { id: 'crochet-roots-retwist-style', acuityId: 62699624, category: 'Locs', name: 'Crochet Retwist, Roots Only: Loc Retwist & Style', durationMinutes: 720, priceCents: 72500, note: 'Crochet maintenance for the roots only. Wash included.' },
  { id: 'crochet-whole-retwist', acuityId: 62699589, category: 'Locs', name: 'Crochet Retwist, Whole Loc: Loc Retwist Only', durationMinutes: 420, priceCents: 70000, note: 'Crochet maintenance for the whole loc. Wash included.' },
  { id: 'crochet-whole-retwist-style', acuityId: 91889359, category: 'Locs', name: 'Crochet Retwist, Whole Loc: Loc Retwist & Style', durationMinutes: 510, priceCents: 75000, note: 'Crochet maintenance for the whole loc. Wash included.' },
  { id: 'starter-locs', acuityId: 62700336, category: 'Locs', name: 'Starter Locs', durationMinutes: 480, priceCents: 45000, note: 'Wash, steam treatment, and styling included. Triangle parts +$85, XS/small parts +$200.' },
  { id: 'instant-locs', acuityId: 62700498, category: 'Locs', name: 'Instant Locs', durationMinutes: 500, priceCents: 75000, note: 'Wash, steam treatment, and styling included. Triangle parts +$60, XS/small parts +$100.' },
  { id: 'loc-extensions', acuityId: 62700554, category: 'Locs', name: 'Loc Extensions Installation', durationMinutes: 540, priceCents: 85000, note: 'Wash and styling included. You provide your own hair.' },
  { id: 'hot-oil', acuityId: 62700000, category: 'Locs', name: 'Hot Oil Treatment', durationMinutes: 30, priceCents: 3000, note: 'Castor oil infused with coconut oil, rosemary, and cloves, massaged in under the dryer.' },
  { id: 'loc-reattachment', acuityId: 62700035, category: 'Locs', name: 'Loc Reattachment', durationMinutes: 30, priceCents: 2500, note: '$25 for each loc reattached.' },
  { id: 'loc-repair', acuityId: 62700132, category: 'Locs', name: 'Loc Repair', durationMinutes: 300, priceCents: 20000, note: 'Starts at $200 and varies with what needs fixing.' },
  { id: 'loc-cut', acuityId: 89966330, category: 'Locs', name: 'Loc Cut', durationMinutes: 45, priceCents: 3000, note: 'Reduces loc length. Retwist not included.' },
  { id: 'loc-combination', acuityId: 82090989, category: 'Locs', name: 'Loc Combination', durationMinutes: 120, priceCents: 3000, note: 'Per 2 locs combined: $30 up to shoulder, $60 past shoulder, $90 lower back, $120 hip and lower.' },
  { id: 'acv-detox', acuityId: 62700219, category: 'Locs', name: 'Apple Cider Vinegar Detox', durationMinutes: 60, priceCents: 10000, note: 'ACV soak to remove buildup, then a wash, hydration steam treatment, and conditioner.' },
  { id: 'braids-over-locs-mid-back', acuityId: 62701115, category: 'Locs Protective Styling', name: 'Knotless Braids/Twists Over Locs: Mid Back', durationMinutes: 420, priceCents: 30000, note: 'Wash and retwist included. You provide the hair.' },
  { id: 'braids-over-locs-waist', acuityId: 62701249, category: 'Locs Protective Styling', name: 'Knotless Braids/Twists Over Locs: Waist Length', durationMinutes: 510, priceCents: 50000, note: 'Wash and retwist included. You provide the hair.' },
  { id: 'men-cornrows', acuityId: 74325605, category: 'Men', name: 'Cornrows', durationMinutes: 120, priceCents: 7500, note: '' },
  { id: 'men-wash', acuityId: 62700773, category: 'Men', name: 'Wash', durationMinutes: 15, priceCents: 3000, note: 'Blowdry included.' },
  { id: 'men-small-braids', acuityId: 62700831, category: 'Men', name: 'Small Box Braids/Twists', durationMinutes: 270, priceCents: 19000, note: 'Blowdry included.' },
  { id: 'men-medium-braids', acuityId: 62700889, category: 'Men', name: 'Medium Box Braids/Twists', durationMinutes: 180, priceCents: 16000, note: 'Blowdry included.' },
  { id: 'men-large-braids', acuityId: 62700979, category: 'Men', name: 'Large Box Braids/Twists', durationMinutes: 180, priceCents: 13000, note: 'Blowdry included.' },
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
