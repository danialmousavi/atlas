import { baseApi } from "@/store/api/base-api";
import type {
  AuthUser,
  CurrentUser,
  OtpSent,
  OtpVerified,
  SendOtpRequest,
  SignupRequest,
  VerifyOtpRequest,
} from "./auth-types";

/** Register account operations on the shared Atlas client and session middleware. */
export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Request the first code or resend after the server's cooldown. */
    sendOtp: build.mutation<OtpSent, SendOtpRequest>({
      query: (body) => ({ url: "accounts/otp/send", method: "POST", body }),
    }),

    /** Verify the five-digit string, preserving leading zeros. */
    verifyOtp: build.mutation<OtpVerified, VerifyOtpRequest>({
      query: (body) => ({ url: "accounts/otp/verify", method: "POST", body }),
    }),

    /** Exchange a signup token and validated identity fields for a session. */
    signup: build.mutation<AuthUser, SignupRequest>({
      query: (body) => ({ url: "accounts/signup", method: "POST", body }),
    }),

    /** Read the profile associated with the current session cookies. */
    getCurrentUser: build.query<CurrentUser, void>({
      query: () => "accounts/me",
    }),

    /** End the session and discard cached user data after the mutation succeeds. */
    logout: build.mutation<void, void>({
      query: () => ({ url: "accounts/session/logout", method: "POST" }),
      /** Resetting the cache before fulfillment would abort the logout request itself. */
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {
          // Keep the session intact and let the caller handle the mutation error.
          return;
        }
        dispatch(baseApi.util.resetApiState());
      },
    }),
  }),
});

export const {
  useSendOtpMutation,
  useVerifyOtpMutation,
  useSignupMutation,
  useGetCurrentUserQuery,
  useLogoutMutation,
} = authApi;
