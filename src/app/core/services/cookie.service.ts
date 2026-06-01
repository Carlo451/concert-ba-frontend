import { Injectable } from '@angular/core';

/**
 * Minimal cookie helper. Avoids pulling in an extra dependency just to
 * read/write a single session cookie. SSR-safe via a `document` guard.
 */
@Injectable({ providedIn: 'root' })
export class CookieService {
  get(name: string): string | null {
    if (typeof document === 'undefined') {
      return null;
    }
    const prefix = `${encodeURIComponent(name)}=`;
    for (const part of document.cookie.split(';')) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.substring(prefix.length));
      }
    }
    return null;
  }

  set(name: string, value: string, options: { days?: number; path?: string } = {}): void {
    if (typeof document === 'undefined') return;
    const path = options.path ?? '/';
    let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=${path}; SameSite=Lax`;
    if (options.days != null) {
      const expires = new Date(Date.now() + options.days * 864e5).toUTCString();
      cookie += `; expires=${expires}`;
    }
    document.cookie = cookie;
  }

  delete(name: string, path = '/'): void {
    if (typeof document === 'undefined') return;
    document.cookie = `${encodeURIComponent(name)}=; path=${path}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }

  has(name: string): boolean {
    return this.get(name) !== null;
  }
}
