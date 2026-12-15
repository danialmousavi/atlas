"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { openLogin, selectDemoSession } from "@/store/features/auth/auth-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

/** Open the login dialog for guests and link signed-in users to their account. */
export function LoginButton({ icon }: { icon: ReactNode }) {
  const dispatch = useAppDispatch();
  const account = useAppSelector(selectDemoSession);

  if (account) {
    return (
      <Button href="/user-dashboard" variant="outline" size="sm" startIcon={icon}>
        حساب کاربری
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      startIcon={icon}
      aria-haspopup="dialog"
      aria-controls="login-dialog"
      onClick={() => dispatch(openLogin())}
    >
      ورود/ثبت نام
    </Button>
  );
}
