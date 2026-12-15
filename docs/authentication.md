# Sign-in and registration in Vista

The dialog previews three forms in sequence. Use test data. The forms run local validation only. They do not send SMS messages, verify identity, create accounts or establish sessions.

## 1. Set up the project

Use Node.js 22 or later. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

The lockfile pins the installed dependencies. Redux Toolkit includes RTK Query, and React Redux connects components to the store.

## 2. Create the store

1. `makeStore` in `store/store.ts` creates a separate store for each provider instance. This isolates data across requests during server rendering.
2. `StoreProvider` in `store/provider.tsx` passes `makeStore` to `useState` as a lazy initializer and keeps the same store across renders.
3. `app/layout.tsx` wraps the pages and a single `LoginDialog` in the provider. All routes share this dialog.
4. Client components read state with `useAppSelector` and dispatch actions with `useAppDispatch`. Both hooks in `store/hooks.ts` derive their types from the store.

## 3. Open the dialog from another component

Dispatch `openLogin` from a client component when a user needs to sign in, for example during checkout.

```tsx
"use client";

import { openLogin } from "@/store/features/auth/auth-slice";
import { useAppDispatch } from "@/store/hooks";

/** Open the sign-in dialog on the current page. */
export function PurchaseLoginButton() {
  const dispatch = useAppDispatch();
  return (
    <button type="button" aria-haspopup="dialog" onClick={() => dispatch(openLogin())}>
      Sign in to continue checkout
    </button>
  );
}
```

The header uses the same action in `components/auth/login-button.tsx`. To reuse the header button's appearance, render `LoginButton` with its `icon` prop.

## 4. Form lifecycle

- The slice in `store/features/auth/auth-slice.ts` stores dialog visibility in `auth.isLoginOpen`. Its initial value is `false`.
- `LoginDialog` reads visibility through `selectIsLoginOpen`. The shared `Modal` handles display, focus and dismissal.
- Formik manages the input value and validation errors in `LoginPhoneForm`. The Zod schema in `config/zod/auth/login-phone.ts` converts Persian and Arabic digits to ASCII and accepts an 11-digit mobile number starting with `09`.
- Selecting Back on the first step, pressing Escape, clicking the backdrop or selecting Close dispatches `closeLogin`. Closing the dialog unmounts `AuthFlow` and clears its temporary state.

### Run the local auth demo

Use synthetic details on `feature/auth/local-demo`. The demo stores its accounts and current session in Redux memory. A full reload clears new accounts and the session. No Atlas connection is needed for these steps.

1. **Mobile number.** Enter `09120000000` to sign in to the sample account or use another valid test number to try signup.
2. **Verification code.** Use `12345` for both paths. An incorrect or expired code displays an error on the code field. Back restores the phone number. Resend is available after 15 seconds and the code expires after two minutes.
3. **Registration.** A verified number without a demo account opens the profile form. It collects first name, last name, a ten-digit test ID and a Jalali birth date. The age check requires at least 18 years. Submitting creates a demo account in memory.
4. **Account.** Successful sign-in or registration closes the dialog and changes the header action to My Account. Open the dashboard and select Sign out to return to the home page. A new demo account can sign in again before the page is reloaded.

Both name fields are required and accept compound names of up to 100 characters each. When connecting signup, map `firstName` to `first_name` and `lastName` to `last_name`.

Each step has its own Formik instance and Zod schema under `config/zod/auth`. The shared input, header, terms and action buttons live under `components/auth`. Only the mobile number and countdown persist between steps. The preview checks the format of a national ID, not its ownership.

## 5. Connect to Atlas

### Step 1. Configure the server origin

The browser uses the relative API path `/atlas/api/v1` defined in `config/api.ts`. For local development against the internal Atlas server, add the following setting to `.env.local` in the repository root.

```dotenv
ATLAS_ORIGIN=http://172.24.16.11
```

Next.js reads this variable on the server. Specify only the HTTP or HTTPS scheme, host and optional port. Restart the development server after changing the value. For production builds, set it before running `npm run build`. Git ignores `.env.local`.

If a gateway already serves Atlas routes on Vista's domain, leave `ATLAS_ORIGIN` unset. The gateway must forward requests to Atlas with the required trailing slash.

### Step 2. Send requests with cookies

`store/api/base-api.ts` configures RTK Query with `credentials: "include"`. Use relative endpoint paths such as `accounts/me`. With the local origin configured, Next.js forwards `/atlas/api/v1/accounts/me` to `/atlas/api/v1/accounts/me/` on Atlas. The `makeStore` function registers the API reducer and middleware.

With Vista running on port 3000, run this command in PowerShell to check connectivity without sending a text message.

```powershell
curl.exe -i -X OPTIONS http://localhost:3000/atlas/api/v1/accounts/otp/send
```

Expect HTTP 200 and JSON describing the OTP operation. Once the form calls Atlas, use the browser's network tools to confirm that the verification response sets cookies for an existing user and that the profile request sends them. Check the cookie domain, path and HTTPS requirements against the deployment environment.

### Step 3. Renew an expired session

`store/api/base-query-with-reauth.ts` wraps the shared RTK Query client. Each store has its own coordinator in `store/api/session-refresh.ts`. The coordinator lives outside Redux state so promises are never serialized.

1. A protected request that receives HTTP 401 starts a cookie-based `POST accounts/session/refresh`. OTP, signup and session endpoints bypass automatic renewal to prevent recursion.
2. Concurrent requests share the same promise. Requests started during renewal wait before sending. A late 401 from the original batch reuses that batch's result.
3. After successful renewal, each failed request runs once more with the original arguments. A second 401 goes back to the caller. Preserve the same idempotency key across retries for payment and withdrawal operations.
4. If renewal returns 401, Vista clears the shared RTK Query cache and opens the login dialog. Further 401 responses skip renewal until successful signup or an OTP response with `logged_in`. Successful logout clears the cache without prompting for login.
5. Network failures, the 15-second refresh timeout and server errors leave the cache intact. A later request can attempt renewal again. Cancelling one caller leaves the shared refresh available to other callers.

To test concurrency, simulate multiple 401 responses for the same store and return 204 from the refresh endpoint. Verify one refresh and at most one retry per request. Repeat with a refresh response of 401 and then 503 in separate sessions. Only the 401 case should clear cached data and open the dialog.

### Step 4. Handle API errors

RTK Query runs session renewal before normalizing the final error. The shared client keeps response metadata available to endpoint transformations. A successful retry returns the original success payload.

Use the `ApiError` type from `store/api/api-error.ts` for failures returned by the shared base query.

| Field        | Meaning                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| `status`     | HTTP status, including the original status for a parsing failure, or a transport category such as `TIMEOUT_ERROR`. |
| `code`       | Atlas `code` or `error`, then a fallback such as `http_409` or `FETCH_ERROR`.                                      |
| `message`    | Persian text suitable for display. Known codes take priority over HTTP status messages.                            |
| `retryAfter` | Optional nonnegative integer from `retry_after`, in seconds. Zero is valid.                                        |
| `details`    | Optional JSON object for feature-specific fields such as `min_age`. Validate individual fields before use.         |

For example, a 429 response with `{"error":"otp_cooldown","retry_after":30}` gives the form a localized message and a 30-second retry delay. This differs from `resend_in` on a successful OTP request.

Add translations to `store/api/error-messages.ts`. Branch on stable codes and display the localized message. Avoid rendering raw server details or logging personal data. Errors thrown outside the base query, including an aborted thunk, can arrive as Redux serialized errors. Check the error shape before reading feature-specific fields.

## 6. Account endpoints and planned form integration

`store/features/auth/auth-api.ts` registers the following operations on the shared client. The request and response types in `auth-types.ts` follow Atlas schema version `c7863f60`. Import the generated hooks from the feature module. The forms still use local preview callbacks.

| Hook                     | Method and relative path       | Success                                                    |
| ------------------------ | ------------------------------ | ---------------------------------------------------------- |
| `useSendOtpMutation`     | `POST accounts/otp/send`       | `200` with independent expiry and resend delays in seconds |
| `useVerifyOtpMutation`   | `POST accounts/otp/verify`     | `200` with a discriminated `OtpVerified` result            |
| `useSignupMutation`      | `POST accounts/signup`         | `201` with the public user and session cookies             |
| `useGetCurrentUserQuery` | `GET accounts/me`              | `200` with the current profile                             |
| `useLogoutMutation`      | `POST accounts/session/logout` | `204` with no body                                         |

Use the send operation for both initial delivery and resend. Preserve leading zeros in codes. For `signup_required`, the token is valid for ten minutes. Submit the birth date as a Gregorian `YYYY-MM-DD` string. The shared client already handles session refresh.

Before enabling profile lookup on public pages, handle guest sessions silently. A failed refresh currently opens the login dialog. The server session determines whether the user is signed in. Dialog visibility controls only the UI.

| Step            | Expected behavior                                                                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Send a code     | After a successful request, keep the mobile number and resend deadline in the dialog flow and show the code form.                                                                |
| Verify the code | Display validation errors on the current step. On success, use the response status to choose the next step.                                                                      |
| Existing user   | For `logged_in`, refresh the current user, close the dialog and show a My Account link to the dashboard in the header.                                                           |
| New user        | For `signup_required`, show the registration form in the same dialog. After Atlas creates the account and establishes a session, refresh the current user and update the header. |
| Sign out        | After the session ends, clear cached user data and show the sign-in button.                                                                                                      |

Use the [Atlas API schema](http://172.24.16.11/atlas/api/schema/swagger-ui/#/) to check request paths and methods, code length and expiration, resend limits, response fields and session handling before implementing each step.

## 7. Verify changes

```sh
npm run check
npm run build
```

1. Open the home page and select Sign in / Register. Confirm that one dialog opens and the URL stays the same.
2. Enter an incomplete number and move focus out of the field. Confirm that a validation error appears and Continue remains disabled.
3. Enter a valid number using Persian digits. Continue to the code form, edit the number and verify that the original value is present.
4. Try an incorrect five-digit code, then resend and enter the demo code. Check that the sample account signs in and can sign out.
5. Try a different test number. Verify that registration shows field-level errors and blocks an underage birth date. Submit valid synthetic details, open My Account and check the profile values.
6. Try each dismissal method described in section 4. Reopen the dialog after each attempt and confirm that the phone field is empty. Reload and confirm that the demo session is cleared.
