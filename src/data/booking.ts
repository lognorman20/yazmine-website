/** Booking happens on Acuity; the native flow in src/booking and api/ is not wired in. */
export const BOOKING_URL = 'https://lusciousbyyazmine.as.me/'

/** Opens Acuity straight on one appointment type. */
export function acuityServiceUrl(acuityId: number): string {
  return `${BOOKING_URL}?appointmentType=${acuityId}`
}
