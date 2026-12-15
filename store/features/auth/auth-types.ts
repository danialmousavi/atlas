/** Public identity returned by OTP verification and signup. */
export interface AuthUser {
  uuid: string;
  mobile: string;
  first_name?: string;
  last_name?: string;
}

export interface CurrentUser extends AuthUser {
  national_id?: string | null;
  birth_date?: string | null;
}

export interface SendOtpRequest {
  mobile: string;
}

/** Both durations are in seconds. Atlas only exposes debug_code in development. */
export interface OtpSent {
  expires_in: number;
  resend_in: number;
  debug_code?: string;
}

export interface VerifyOtpRequest extends SendOtpRequest {
  code: string;
}

/** Narrow by status before reading the identity or the temporary signup token. */
export type OtpVerified =
  | { status: "logged_in"; user: AuthUser; signup_token: null }
  | { status: "signup_required"; user: null; signup_token: string };

export interface SignupRequest {
  signup_token: string;
  first_name: string;
  last_name: string;
  national_id: string;
  /** Gregorian calendar date in YYYY-MM-DD format. */
  birth_date: string;
}
