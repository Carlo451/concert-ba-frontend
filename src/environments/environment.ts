/**
 * Default (development) environment configuration.
 *
 * `apiBaseUrl` is left empty so requests are made to the same origin
 * (e.g. `/api/events`). During `ng serve` this is proxied to the Spring
 * Boot backend at http://localhost:8080 via `proxy.conf.json`.
 *
 * For production builds, switch this file via the `fileReplacements`
 * configuration in `angular.json` or set `apiBaseUrl` directly.
 */
export const environment = {
  production: false,
  /** Base URL for API calls. Empty string => same origin (uses dev proxy). */
  apiBaseUrl: '',
  /** Cookie name used to detect an authenticated session on the frontend. */
  authCookieName: 'concert_auth',
};
