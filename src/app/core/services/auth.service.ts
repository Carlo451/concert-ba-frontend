import { Injectable, inject, signal, computed, Inject, DOCUMENT } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CookieService } from './cookie.service';
import {
  AuthSession,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '../models/user.model';
import { Router } from '@angular/router';

/**
 * Frontend auth orchestration.
 *
 * Authentication endpoints are intentionally *placeholders* — the backend
 * does not implement `/api/auth/*` yet. Wire your real implementation by
 * either:
 *   1. Implementing those endpoints on the Spring Boot side, **or**
 *   2. Replacing the `http.post(...)` calls below with your own logic.
 *
 * The service exposes both a signal-based reactive API (`session()`,
 * `isAuthenticated()`) and works alongside a simple cookie marker
 * (`environment.authCookieName`) so a route guard can do synchronous
 * checks without waiting for an HTTP probe.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly cookies = inject(CookieService);
  private readonly router = inject(Router)
  private document: Document = inject(DOCUMENT)

  private readonly _session = signal<AuthSession | null>(null);//this.restore()

  readonly session = this._session.asReadonly();
  readonly user = computed<AuthUser | null>(() => this._session()?.user ?? null);
  readonly isAuthenticated = computed<boolean>(() => this._session() !== null);

  /** Synchronous check used by the route guard. */
  hasAuthCookie(): boolean {
    return this.cookies.has(environment.authCookieName);
  }

  // ----- Classic email/password (placeholders) ----------------------------

  login(payload: LoginRequest): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${environment.apiBaseUrl}/api/auth/login`, payload)
      .pipe(
        tap((s) => this.persist(s)),
        //catchError((err) => this.fallbackOrError(err, payload.email)),
      );
  }

  register(payload: RegisterRequest): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${environment.apiBaseUrl}/api/auth/register`, payload)
      .pipe(
        tap((s) => this.persist(s)),
        //catchError((err) => this.fallbackOrError(err, payload.email, payload)),
      );
  }

  // ----- Heidi Wallet (placeholders) --------------------------------------

  loginWithHeidi():void{
    this.document.location.href ='https://camo-framework.gentoo-fiordland.ts.net:8443/wallet/page/auth?clientId=concert-serv&flowType=LOGIN'
  }

  registerWithHeidi():void {
    this.document.location.href ='https://camo-framework.gentoo-fiordland.ts.net:8443/wallet/page/auth?clientId=concert-serv&flowType=REGISTRATION'
  }

  // ----- Logout -----------------------------------------------------------

  logout(): void {
    this._session.set(null);
    this.cookies.delete(environment.authCookieName);
  }

  // ----- Internals --------------------------------------------------------

  private persist(session: AuthSession): void {
    this._session.set(session);
    // Marker cookie used by the route guard; not a real auth token.
    this.cookies.set(environment.authCookieName, String(session.user.id), { days: 7 });
  }

  private restore(): AuthSession | null {
    const userId = Number(this.cookies.get(environment.authCookieName));
    if (!Number.isFinite(userId)) return null;

    return {
      user: {
        id: userId,
        email: 'cookie-session@example.local',
        firstName: 'Cookie',
        lastName: 'Session',
      },
    };
  }

  /**
   * While the backend `/api/auth/*` endpoints don't exist, accept the form
   * input optimistically so the prototype is demoable. The fallback creates
   * a synthetic session — replace this once real auth lands.
   */
  private fallbackOrError(
    err: unknown,
    email: string,
    register?: RegisterRequest,
  ): Observable<AuthSession> {
    // Network 404 / 401 / 0 (CORS) – fall back to a demo session.
    const status = (err as { status?: number })?.status;
    if (status === 0 || status === 404 || status === 405) {
      const session: AuthSession = {
        user: {
          id: 1, // matches the DemoDataInitializer user on the backend
          email,
          firstName: register?.firstName ?? 'Demo',
          lastName: register?.lastName ?? 'User',
        },
      };
      //this.persist(session);
      return of(session);
    }
    return throwError(() => err);
  }
}
