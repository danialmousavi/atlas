import { fetchBaseQuery, type BaseQueryApi } from "@reduxjs/toolkit/query";
import { atlasApiPath } from "@/config/api";
import { createSessionRefresh } from "./session-refresh";

const request = fetchBaseQuery({ baseUrl: atlasApiPath, credentials: "include" });

type OnSessionExpired = (api: BaseQueryApi) => void;

/** Only a completed sign-in or registration establishes a new session. */
function startsSession(path: string, data: unknown) {
  if (path === "accounts/signup") return true;
  return (
    path === "accounts/otp/verify" &&
    data !== null &&
    typeof data === "object" &&
    "status" in data &&
    data.status === "logged_in"
  );
}

/** Give each store its own refresh coordinator without sharing sessions across requests. */
export function createBaseQueryWithReauth(onSessionExpired: OnSessionExpired): typeof request {
  const sessions = new WeakMap<BaseQueryApi["getState"], ReturnType<typeof createSessionRefresh>>();

  /** Retry a protected call once, preserving the caller's arguments and cancellation signal. */
  return async function baseQueryWithReauth(args, api, options) {
    const key = api.getState;
    let session = sessions.get(key);
    if (!session) {
      session = createSessionRefresh(request);
      sessions.set(key, session);
    }

    const url = typeof args === "string" ? args : args.url;
    const path = url.split(/[?#]/, 1)[0]?.replace(/^\/+|\/+$/g, "") ?? "";
    if (/^accounts\/(otp\/|signup$|session\/)/.test(path)) {
      const result = await request(args, api, options);
      if (result.error) return result;

      if (startsSession(path, result.data)) {
        sessions.set(key, createSessionRefresh(request));
      } else if (path === "accounts/session/logout") {
        session.ended = true;
      }
      return result;
    }

    const batch = session.batch;
    const pending = batch.refresh;
    if (pending) {
      const refresh = await pending;
      if (refresh.error) return refresh;
    }
    if (api.signal.aborted || sessions.get(key) !== session || (pending && session.ended)) {
      return { error: { status: "CUSTOM_ERROR", error: "Request cancelled" } };
    }

    const result = await request(args, api, options);
    if (result.error?.status !== 401 || pending || session.ended || api.signal.aborted)
      return result;
    if (sessions.get(key) !== session) return result;

    batch.refresh ??= session.renew(api);
    const refresh = await batch.refresh;
    if (sessions.get(key) !== session || session.ended) return result;
    if (refresh.error) {
      if (refresh.error.status === 401) {
        session.ended = true;
        onSessionExpired(api);
      }
      return refresh;
    }
    if (api.signal.aborted) return result;
    return request(args, api, options);
  };
}
