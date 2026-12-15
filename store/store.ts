import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api/base-api";
import { authReducer } from "./features/auth/auth-slice";
import { bodyQuoteReducer } from "./features/body-insurance/body-quote-slice";

/** Create an isolated store for each provider, including during server rendering. */
export function makeStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      bodyQuote: bodyQuoteReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    // Keep the toolkit defaults and enable RTK Query cache management.
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
