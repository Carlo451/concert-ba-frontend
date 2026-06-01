import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

type Tab = 'login' | 'register';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="relative z-10 max-w-md mx-auto px-6 pt-16 pb-24">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-semibold tracking-tight">
          <span class="neon-text">Welcome to Resonance</span>
        </h1>
        <p class="mt-2 text-sm text-[var(--color-stage-muted)]">
          Sign in to book your seat — or create an account in seconds.
        </p>
      </div>

      <div class="glass-panel rounded-2xl p-1.5 neon-ring">
        <!-- Tabs -->
        <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/30">
          <button
            type="button"
            class="px-4 py-2 rounded-lg text-sm font-medium transition"
            [class.bg-gradient-to-r]="tab() === 'login'"
            [class.from-violet-500]="tab() === 'login'"
            [class.to-fuchsia-500]="tab() === 'login'"
            [class.text-white]="tab() === 'login'"
            [class.text-stone-400]="tab() !== 'login'"
            (click)="setTab('login')"
          >
            Login
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-lg text-sm font-medium transition"
            [class.bg-gradient-to-r]="tab() === 'register'"
            [class.from-violet-500]="tab() === 'register'"
            [class.to-fuchsia-500]="tab() === 'register'"
            [class.text-white]="tab() === 'register'"
            [class.text-stone-400]="tab() !== 'register'"
            (click)="setTab('register')"
          >
            Register
          </button>
        </div>

        <div class="p-6">
          @if (errorMsg()) {
            <div
              class="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-200 px-3 py-2 text-sm"
            >
              {{ errorMsg() }}
            </div>
          }

          @if (tab() === 'login') {
            <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" class="space-y-4">
              <div>
                <label class="label" for="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  formControlName="email"
                  class="field"
                  placeholder="you@example.com"
                  autocomplete="email"
                />
              </div>
              <div>
                <label class="label" for="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  formControlName="password"
                  class="field"
                  placeholder="••••••••"
                  autocomplete="current-password"
                />
              </div>
              <button type="submit" class="btn-primary w-full" [disabled]="loading()">
                {{ loading() ? 'Signing in…' : 'Sign in' }}
              </button>
            </form>
          } @else {
            <form
              [formGroup]="registerForm"
              (ngSubmit)="submitRegister()"
              class="space-y-4"
            >
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="label" for="reg-firstName">First name</label>
                  <input
                    id="reg-firstName"
                    type="text"
                    formControlName="firstName"
                    class="field"
                    autocomplete="given-name"
                  />
                </div>
                <div>
                  <label class="label" for="reg-lastName">Last name</label>
                  <input
                    id="reg-lastName"
                    type="text"
                    formControlName="lastName"
                    class="field"
                    autocomplete="family-name"
                  />
                </div>
              </div>
              <div>
                <label class="label" for="reg-email">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  formControlName="email"
                  class="field"
                  autocomplete="email"
                />
              </div>
              <div>
                <label class="label" for="reg-birthDate">Date of birth</label>
                <input
                  id="reg-birthDate"
                  type="date"
                  formControlName="birthDate"
                  class="field"
                  autocomplete="bday"
                />
              </div>
              <button type="submit" class="btn-primary w-full" [disabled]="loading()">
                {{ loading() ? 'Creating account…' : 'Create account' }}
              </button>
            </form>
          }

          <!-- Heidi Wallet divider + button -->
          <div class="flex items-center gap-3 my-6">
            <div class="flex-1 h-px bg-[var(--color-stage-border)]"></div>
            <span class="text-[11px] uppercase tracking-[0.25em] text-[var(--color-stage-muted)]">
              or
            </span>
            <div class="flex-1 h-px bg-[var(--color-stage-border)]"></div>
          </div>

          <button
            type="button"
            class="btn-heidi w-full inline-flex items-center justify-center gap-2"
            [disabled]="loading()"
            (click)="continueWithHeidi()"
          >
            <!-- wallet icon -->
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 7h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
              <path d="M16 12h2" />
              <path d="M3 7V5a2 2 0 0 1 2-2h11l2 4" />
            </svg>
            {{ tab() === 'login' ? 'Login with Heidi Wallet' : 'Register with Heidi Wallet' }}
          </button>

          <p class="mt-4 text-center text-xs text-[var(--color-stage-muted)]">
            By continuing you agree to our (placeholder) terms.
          </p>
        </div>
      </div>
    </section>
  `,
})
export class AuthPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly tab = signal<Tab>('login');
  readonly loading = signal(false);
  readonly errorMsg = signal<string>('');

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(1)]],
  });

  readonly registerForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    birthDate: ['', Validators.required],
  });

  setTab(tab: Tab): void {
    this.tab.set(tab);
    this.errorMsg.set('');
  }

  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMsg.set('Please fill in email and password.');
      return;
    }
    this.run(() => this.auth.login(this.loginForm.getRawValue()));
  }

  submitRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.errorMsg.set('Please complete all registration fields.');
      return;
    }
    this.run(() => this.auth.register(this.registerForm.getRawValue()));
  }

  continueWithHeidi(): void {
    this.tab() === 'login'
        ? this.auth.loginWithHeidi()
        : this.auth.registerWithHeidi()
    
  }

  private run(fn: () => import('rxjs').Observable<unknown>): void {
    this.loading.set(true);
    this.errorMsg.set('');
    fn().subscribe({
      next: () => {
        this.loading.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(returnUrl || '/events');
      },
      error: (err) => {
        this.loading.set(false);
        const e = err as { error?: { message?: string }; status?: number };
        this.errorMsg.set(
          e?.error?.message ?? (e?.status === 401 ? 'Invalid credentials.' : 'Something went wrong. Please try again.'),
        );
      },
    });
  }
}
