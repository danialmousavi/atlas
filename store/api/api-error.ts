import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { getErrorMessage } from "./error-messages";

export interface ApiError {
  status: FetchBaseQueryError["status"];
  code: string;
  message: string;
  retryAfter?: number;
  details?: Record<string, unknown>;
}

/** Narrow untrusted response bodies before reading Atlas fields. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Normalize both Atlas error envelopes and RTK Query transport failures. */
export function normalizeApiError(error: FetchBaseQueryError): ApiError {
  const details = isRecord(error.data) ? error.data : undefined;
  const status = error.status === "PARSING_ERROR" ? error.originalStatus : error.status;
  const serverCode = [details?.code, details?.error].find(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
  const cancelled = error.status === "CUSTOM_ERROR" && error.error === "Request cancelled";
  const fallback = typeof error.status === "number" ? `http_${status}` : error.status;
  const code = serverCode ?? (cancelled ? "request_cancelled" : fallback);
  const retryAfter = details?.retry_after;
  const result: ApiError = { status, code, message: getErrorMessage(code, status) };

  if (details) result.details = details;
  if (typeof retryAfter === "number" && Number.isSafeInteger(retryAfter) && retryAfter >= 0) {
    result.retryAfter = retryAfter;
  }
  return result;
}
