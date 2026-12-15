"use client";

import { useId } from "react";
import { closeLogin, selectIsLoginOpen } from "@/store/features/auth/auth-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { Modal } from "@/components/ui/modal";
import { AuthFlow } from "./auth-flow";
import styles from "./auth-form.module.css";

/** Render the active login form in the application's shared modal. */
export function LoginDialog() {
  const open = useAppSelector(selectIsLoginOpen);
  const dispatch = useAppDispatch();
  const titleId = useId();
  const descriptionId = useId();

  /** Handle Back, Escape and backdrop clicks through the same action. */
  function close() {
    dispatch(closeLogin());
  }

  return (
    <Modal
      id="login-dialog"
      className={styles.dialog}
      open={open}
      onClose={close}
      labelledBy={titleId}
      describedBy={descriptionId}
    >
      <AuthFlow titleId={titleId} descriptionId={descriptionId} onClose={close} />
    </Modal>
  );
}
