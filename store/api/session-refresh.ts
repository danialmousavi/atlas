import type { BaseQueryApi, fetchBaseQuery } from "@reduxjs/toolkit/query";

type Request = ReturnType<typeof fetchBaseQuery>;
type RefreshResult = Awaited<ReturnType<Request>>;
interface RequestBatch {
  refresh?: Promise<RefreshResult>;
}

/** Share one refresh promise across calls made with the same session cookies. */
export function createSessionRefresh(request: Request) {
  const session = {
    ended: false,
    batch: {} as RequestBatch,
    renew,
  };

  /** Give the shared operation its own signal so a single unmount cannot abort it. */
  async function renew(api: BaseQueryApi): Promise<RefreshResult> {
    const controller = new AbortController();
    try {
      return await request(
        { url: "accounts/session/refresh", method: "POST", timeout: 15000 },
        { ...api, signal: controller.signal, abort: controller.abort.bind(controller) },
        {},
      );
    } finally {
      // Late 401s still hold the previous batch and reuse its completed promise.
      session.batch = {};
    }
  }

  return session;
}
