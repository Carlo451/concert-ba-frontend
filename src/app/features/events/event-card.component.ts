import { Component, input, output } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ConcertEvent } from '../../core/models/event.model';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  template: `
    @let e = event();
    @let booked = isBooked();
    @let soldOut = e.availableSeats <= 0;
    @let pct = e.capacity > 0 ? (e.bookedSeats / e.capacity) * 100 : 0;

    <article class="card flex flex-col h-full">
      <!-- Visual header (gradient + initials) -->
      <div class="relative h-36 overflow-hidden">
        <div
          class="absolute inset-0 opacity-90"
          [style.background]="gradientFor(e.id)"
        ></div>
        <div
          class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)]"
        ></div>
        <div class="absolute inset-0 flex items-end p-4">
          <div class="text-white/90">
            <div class="text-[11px] uppercase tracking-[0.25em] opacity-80">
              {{ e.startsAt | date: 'EEE, MMM d • HH:mm' }}
            </div>
          </div>
        </div>
        <div class="absolute top-3 right-3 flex gap-2">
          @if (booked) {
            <span class="chip chip-success">
              <svg viewBox="0 0 20 20" class="h-3 w-3" fill="currentColor">
                <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4L8.5 12l6.8-6.7a1 1 0 0 1 1.4 0Z" />
              </svg>
              Booked
            </span>
          } @else if (soldOut) {
            <span class="chip chip-danger">Sold out</span>
          } @else if (pct >= 80) {
            <span class="chip chip-warn">Selling fast</span>
          }
        </div>
      </div>

      <div class="p-5 flex flex-col flex-1">
        <h3 class="text-xl font-semibold leading-tight tracking-tight text-white">
          {{ e.title }}
        </h3>
        <p class="mt-1 text-sm text-[var(--color-stage-muted)]">
          {{ e.venue }} · {{ e.city }}
        </p>

        <!-- Seat meter -->
        <div class="mt-5">
          <div class="flex items-center justify-between text-xs text-[var(--color-stage-muted)] mb-1.5">
            <span>{{ e.availableSeats }} of {{ e.capacity }} seats left</span>
            <span>{{ pct | number: '1.0-0' }}% full</span>
          </div>
          <div class="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              [style.width.%]="pct"
              [style.background]="
                soldOut
                  ? 'linear-gradient(90deg,#ef4444,#f97316)'
                  : 'linear-gradient(90deg,#8b5cf6,#d946ef)'
              "
            ></div>
          </div>
        </div>

        <div class="mt-5 flex items-center gap-2 mt-auto pt-5">
          @if (booked) {
            <button class="btn-ghost flex-1" disabled>
              You're going
            </button>
          } @else {
            <button
              class="btn-primary flex-1 disabled:cursor-not-allowed"
              [disabled]="soldOut || pending()"
              (click)="bookClicked.emit(e.id)"
            >
              @if (pending()) {
                Booking…
              } @else if (soldOut) {
                Sold out
              } @else {
                Book seat
              }
            </button>
          }
        </div>
      </div>
    </article>
  `,
})
export class EventCardComponent {
  readonly event = input.required<ConcertEvent>();
  readonly isBooked = input<boolean>(false);
  readonly pending = input<boolean>(false);

  readonly bookClicked = output<number>();

  /** Deterministic gradient per event id so cards feel unique but stable. */
  gradientFor(id: number): string {
    const palettes = [
      'linear-gradient(135deg,#5b21b6,#db2777)',
      'linear-gradient(135deg,#1e3a8a,#0ea5e9)',
      'linear-gradient(135deg,#7c2d12,#f59e0b)',
      'linear-gradient(135deg,#064e3b,#22d3ee)',
      'linear-gradient(135deg,#831843,#f43f5e)',
      'linear-gradient(135deg,#312e81,#a855f7)',
    ];
    return palettes[id % palettes.length];
  }
}
