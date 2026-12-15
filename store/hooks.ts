"use client";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

/** Dispatch actions with the application's middleware types. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/** Select a typed value from the current provider's store. */
export const useAppSelector = useSelector.withTypes<RootState>();
