import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { demoAccount, type DemoAccount } from "@/config/auth-demo";

interface AuthState {
  isLoginOpen: boolean;
  demoAccounts: Record<string, DemoAccount>;
  demoSession: DemoAccount | null;
}

const initialState: AuthState = {
  isLoginOpen: false,
  demoAccounts: { [demoAccount.phone]: demoAccount },
  demoSession: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /** Show the shared login dialog from any client component. */
    openLogin(state) {
      state.isLoginOpen = true;
    },
    /** Hide the dialog so React unmounts the active form. */
    closeLogin(state) {
      state.isLoginOpen = false;
    },
    /** Keep the account available for another demo sign-in after logout. */
    startDemoSession(state, { payload }: PayloadAction<DemoAccount>) {
      state.demoAccounts[payload.phone] = payload;
      state.demoSession = payload;
      state.isLoginOpen = false;
    },
    /** End the current demo session while retaining the sample accounts. */
    endDemoSession(state) {
      state.demoSession = null;
    },
  },
  selectors: {
    /** Read dialog visibility independently of the user's session. */
    selectIsLoginOpen: (state) => state.isLoginOpen,
    selectDemoAccounts: (state) => state.demoAccounts,
    selectDemoSession: (state) => state.demoSession,
  },
});

export const { openLogin, closeLogin, startDemoSession, endDemoSession } = authSlice.actions;
export const { selectIsLoginOpen, selectDemoAccounts, selectDemoSession } = authSlice.selectors;
export const authReducer = authSlice.reducer;
