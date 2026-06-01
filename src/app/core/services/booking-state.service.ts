import { Injectable, signal } from '@angular/core';

/**
 * Tracks which event IDs the current user has booked **in memory**.
 *
 * The backend `ConcertEventResponse` does not yet expose per-user booking
 * status. Once it does (e.g. add a `bookedByCurrentUser` field), populate
 * `ConcertEvent.bookedByCurrentUser` from the API response and remove
 * usages of this service — the component templates already prefer the
 * model field when present.
 */
@Injectable({ providedIn: 'root' })
export class BookingStateService {
  private readonly _bookedIds = signal<Set<number>>(new Set());
  readonly bookedIds = this._bookedIds.asReadonly();

  has(eventId: number): boolean {
    return this._bookedIds().has(eventId);
  }

  add(eventId: number): void {
    const next = new Set(this._bookedIds());
    next.add(eventId);
    this._bookedIds.set(next);
  }

  clear(): void {
    this._bookedIds.set(new Set());
  }
}
