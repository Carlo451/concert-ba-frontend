import { Component, OnInit, inject, signal } from '@angular/core';
import { EventService } from '../../core/services/event.service';
import { AuthService } from '../../core/services/auth.service';
import { BookingStateService } from '../../core/services/booking-state.service';
import { ConcertEvent } from '../../core/models/event.model';
import { EventCardComponent } from './event-card.component';

type LoadState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-events-page',
  standalone: true,
  imports: [EventCardComponent],
  template: `
    <section class="relative z-10 max-w-6xl mx-auto px-6 pt-12 pb-20">
      <!-- Hero -->
      <div class="mb-12">
        <div class="inline-flex items-center gap-2 chip mb-5">
          <span class="h-1.5 w-1.5 rounded-full bg-fuchsia-400 animate-pulse"></span>
          Live tonight & this season
        </div>
        <h1 class="flex flex-wrap gap-x-3 text-4xl sm:text-5xl font-semibold tracking-tight">
          <span class="neon-text">Tune in.</span>
          <span class="text-white">Book your seat.</span>
        </h1>
        <p class="mt-3 max-w-2xl text-[var(--color-stage-muted)]">
          Hand-picked concerts across the country. Reserve in one tap —
          we'll keep your name on the door.
        </p>
      </div>

      @switch (state()) {
        @case ('loading') {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (_ of skeletons; track $index) {
              <div class="card animate-pulse">
                <div class="h-36 bg-white/5"></div>
                <div class="p-5 space-y-3">
                  <div class="h-5 w-3/4 bg-white/10 rounded"></div>
                  <div class="h-4 w-1/2 bg-white/10 rounded"></div>
                  <div class="h-1.5 w-full bg-white/10 rounded-full mt-6"></div>
                  <div class="h-10 w-full bg-white/10 rounded-xl mt-4"></div>
                </div>
              </div>
            }
          </div>
        }
        @case ('error') {
          <div class="glass-panel rounded-2xl p-10 text-center">
            <div
              class="mx-auto h-14 w-14 rounded-full bg-rose-500/15 flex items-center justify-center mb-4"
            >
              <svg viewBox="0 0 24 24" class="h-7 w-7 text-rose-400" fill="currentColor">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 15h-2v-2h2Zm0-4h-2V7h2Z" />
              </svg>
            </div>
            <h2 class="text-xl font-semibold">We couldn't load the lineup</h2>
            <p class="mt-2 text-sm text-[var(--color-stage-muted)]">
              {{ errorMsg() }}
            </p>
            <button class="btn-primary mt-6" (click)="load()">Try again</button>
          </div>
        }
        @case ('success') {
          @if (events().length === 0) {
            <div class="glass-panel rounded-2xl p-10 text-center">
              <div
                class="mx-auto mb-4 h-14 w-14 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-[var(--color-stage-muted)]"
              >
                <svg viewBox="0 0 24 24" class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M8 18c2.5-3.5 5-7 7.5-10.5" />
                  <path d="M9 8c2 2 4 4 6 6" />
                  <path d="M7 19l2 2 2-2-2-2z" />
                  <path d="M16 4l4 4" />
                </svg>
              </div>
              <h2 class="text-xl font-semibold">No shows yet</h2>
              <p class="mt-2 text-sm text-[var(--color-stage-muted)]">
                The stage is quiet for the moment. Check back soon.
              </p>
            </div>
          } @else {
            @if (errorBanner()) {
              <div
                class="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-200 px-4 py-3 text-sm"
              >
                {{ errorBanner() }}
              </div>
            }
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (e of events(); track e.id) {
                <app-event-card
                  [event]="e"
                  [isBooked]="isBooked(e)"
                  [pending]="pendingId() === e.id"
                  (bookClicked)="book(e.id)"
                />
              }
            </div>
          }
        }
      }
    </section>
  `,
})
export class EventsPageComponent implements OnInit {
  private readonly events$ = inject(EventService);
  private readonly auth = inject(AuthService);
  private readonly bookings = inject(BookingStateService);

  readonly events = signal<ConcertEvent[]>([]);
  readonly state = signal<LoadState>('idle');
  readonly errorMsg = signal<string>('');
  readonly errorBanner = signal<string>('');
  readonly pendingId = signal<number | null>(null);

  /** Used to render N skeleton cards while loading. */
  readonly skeletons = Array.from({ length: 6 });

  /** True if booked according to backend field (future) OR local session. */
  readonly isBooked = (e: ConcertEvent) =>
    e.bookedByCurrentUser === true || this.bookings.has(e.id);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.state.set('loading');
    this.errorMsg.set('');
    this.events$.list().subscribe({
      next: (list) => {
        this.events.set(list);
        this.state.set('success');
      },
      error: (err) => {
        this.events.set(this.demoEvents);
        this.errorMsg.set(this.describeError(err));
        this.state.set('success');
      },
    });
  }

  book(eventId: number): void {
    const userId = this.auth.user()?.id ?? 1;
    this.pendingId.set(eventId);
    this.errorBanner.set('');
    this.events$.book(eventId, userId).subscribe({
      next: (updated) => {
        this.bookings.add(eventId);
        // Replace the updated event in the list, preserving order
        this.events.update((list) =>
          list.map((e) => (e.id === updated.id ? { ...updated, bookedByCurrentUser: true } : e)),
        );
        this.pendingId.set(null);
      },
      error: (err) => {
        if ((err as { status?: number })?.status === 0) {
          this.bookings.add(eventId);
          this.events.update((list) =>
            list.map((e) =>
              e.id === eventId
                ? {
                    ...e,
                    bookedByCurrentUser: true,
                    bookedSeats: Math.min(e.bookedSeats + 1, e.capacity),
                    availableSeats: Math.max(e.availableSeats - 1, 0),
                  }
                : e,
            ),
          );
          this.errorBanner.set(
            'Backend not reachable. Booking was marked locally for this frontend session.',
          );
        } else {
          this.errorBanner.set(this.describeError(err));
        }
        this.pendingId.set(null);
      },
    });
  }

  private describeError(err: unknown): string {
    const e = err as { status?: number; error?: { message?: string } };
    if (e?.status === 0) return 'Cannot reach the API. Is the backend running on :8080?';
    if (e?.status === 409) return 'This event is sold out or you have already booked it.';
    if (e?.error?.message) return e.error.message;
    return 'Something went wrong. Please try again.';
  }

  private readonly demoEvents: ConcertEvent[] = [
    {
      id: 101,
      title: 'Neon Nights Live',
      venue: 'Palladium',
      city: 'Cologne',
      startsAt: '2026-06-14T20:00:00+02:00',
      capacity: 450,
      bookedSeats: 318,
      availableSeats: 132,
    },
    {
      id: 102,
      title: 'Indie Summer Session',
      venue: 'E-Werk',
      city: 'Cologne',
      startsAt: '2026-07-02T19:30:00+02:00',
      capacity: 350,
      bookedSeats: 211,
      availableSeats: 139,
    },
    {
      id: 103,
      title: 'Acoustic Rooftop',
      venue: 'Club Bahnhof Ehrenfeld',
      city: 'Cologne',
      startsAt: '2026-07-19T18:45:00+02:00',
      capacity: 180,
      bookedSeats: 96,
      availableSeats: 84,
    },
  ];
}
