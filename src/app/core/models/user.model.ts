/** Fields used to register a new user. Matches `AppUser` on the backend. */
export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  /** ISO date (YYYY-MM-DD). */
  birthDate: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

/** Shape the AuthService stores after a successful login/register. */
export interface AuthSession {
  user: AuthUser;
  /** Optional JWT/bearer token if the backend later issues one. */
  token?: string;
}
