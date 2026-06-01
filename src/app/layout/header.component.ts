import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { BookingStateService } from '../core/services/booking-state.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header
      class="sticky top-0 z-20 backdrop-blur-md bg-[rgba(8,7,13,0.7)] border-b border-[var(--color-stage-border)]"
    >
      <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <a routerLink="/events" class="flex items-center gap-3 group">
          <span
            class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-fuchsia-500/30"
          >
            <!-- music note -->
            <svg viewBox="0 0 24 24" class="h-5 w-5 text-white" fill="currentColor">
              <path
                d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z"
              />
            </svg>
          </span>
          <div class="leading-tight">
            <div class="text-lg font-semibold tracking-tight neon-text">Resonance</div>
            <div class="text-[11px] uppercase tracking-[0.2em] text-[var(--color-stage-muted)]">
              Concert Booking
            </div>
          </div>
        </a>

        <nav class="flex items-center gap-2">
          @if (auth.hasAuthCookie()) {
            <a
              routerLink="/events"
              routerLinkActive="text-white"
              class="hidden sm:inline-block px-3 py-1.5 text-sm text-[var(--color-stage-muted)] hover:text-white transition"
            >
              Events
            </a>
            <div class="hidden md:flex items-center gap-2 chip">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              {{ auth.user()?.firstName }} {{ auth.user()?.lastName }}
            </div>
            <button class="btn-ghost text-sm" (click)="logout()">
              Logout
            </button>
          } @else {
            <a routerLink="/auth" class="btn-primary text-sm">Sign in</a>
          }
        </nav>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  private readonly bookings = inject(BookingStateService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    this.bookings.clear();
    this.router.navigate(['/auth']);
  }
}
