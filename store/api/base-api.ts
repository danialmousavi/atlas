import {
  createApi,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryMeta,
} from "@reduxjs/toolkit/query/react";
import { normalizeApiError, type ApiError } from "./api-error";
import { openLogin } from "../features/auth/auth-slice";
import { createBaseQueryWithReauth } from "./base-query-with-reauth";

/** Clear expired session data and prompt the user to sign in again. */
function onSessionExpired(api: BaseQueryApi): void {
  api.dispatch(baseApi.util.resetApiState());
  api.dispatch(openLogin());
}

const request = createBaseQueryWithReauth(onSessionExpired);

/** Normalize only the final failure so refresh and retry can inspect the original response. */
const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  ApiError,
  object,
  FetchBaseQueryMeta
> = async (args, api, options) => {
  const result = await request(args, api, options);
  if (result.error) return { error: normalizeApiError(result.error), meta: result.meta };
  return result;
};

/** Shared cache and HTTP client for feature endpoints registered via injectEndpoints. */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery,
  // Feature modules register their own endpoints when they load.
  endpoints: () => ({}),
});
