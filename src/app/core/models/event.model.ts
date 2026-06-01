/** Mirrors `ConcertEventResponse` from the Spring Boot backend. */
export interface ConcertEvent {
  id: number;
  title: string;
  venue: string;
  city: string;
  /** ISO-8601 with offset, e.g. "2025-09-12T20:00:00+02:00". */
  startsAt: string;
  capacity: number;
  bookedSeats: number;
  availableSeats: number;
  /**
   * Frontend-only flag. The backend does not yet expose per-user booking
   * status; when it does, populate this field from the API response and
   * drop the session-state fallback in {@link BookingService}.
   */
  bookedByCurrentUser?: boolean;
}
